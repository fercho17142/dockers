const pool = require('../config/db');
const { v4: uuidv4 } = require('uuid');

exports.create = async (req, res) => {
  const { items, nombre_cliente, email } = req.body;

  if (!items || !items.length || !nombre_cliente || !email) {
    return res.status(400).json({ error: 'Datos incompletos' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let total = 0;
    for (const item of items) {
      const { rows } = await client.query(
        'SELECT precio, stock FROM productos WHERE id = $1',
        [item.id]
      );
      if (!rows.length) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Producto ${item.id} no existe` });
      }
      if (rows[0].stock < item.cantidad) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: `Stock insuficiente para producto ${item.id}` });
      }
      total += Number(rows[0].precio) * item.cantidad;
      item.precio_unitario = rows[0].precio;
    }

    const referencia = `PED-${uuidv4().split('-')[0].toUpperCase()}-${Date.now()}`;
    const orderResult = await client.query(
      'INSERT INTO pedidos (referencia, nombre_cliente, email, total) VALUES ($1, $2, $3, $4) RETURNING id',
      [referencia, nombre_cliente, email, total]
    );

    const pedidoId = orderResult.rows[0].id;
    for (const item of items) {
      await client.query(
        'INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario) VALUES ($1, $2, $3, $4)',
        [pedidoId, item.id, item.cantidad, item.precio_unitario]
      );
      await client.query(
        'UPDATE productos SET stock = stock - $1 WHERE id = $2',
        [item.cantidad, item.id]
      );
    }

    await client.query('COMMIT');
    res.json({ referencia, total, pedido_id: pedidoId });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
};

exports.getByReference = async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT p.id, p.referencia, p.nombre_cliente, p.email, p.total,
              p.estado, p.wompi_transaction_id, p.created_at,
              json_agg(json_build_object(
                'producto', pr.nombre,
                'cantidad', dp.cantidad,
                'precio_unitario', dp.precio_unitario
              )) AS items
       FROM pedidos p
       LEFT JOIN detalle_pedido dp ON dp.pedido_id = p.id
       LEFT JOIN productos pr ON pr.id = dp.producto_id
       WHERE p.referencia = $1
       GROUP BY p.id`,
      [req.params.ref]
    );
    if (!rows.length) return res.status(404).json({ error: 'Pedido no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

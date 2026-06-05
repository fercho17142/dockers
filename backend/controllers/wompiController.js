const crypto = require('crypto');
const pool   = require('../config/db');

/**
 * Genera la firma de integridad para el widget de Wompi.
 * Fórmula: SHA256(referencia + monto_en_centavos + moneda + WOMPI_INTEGRITY_SECRET)
 */
exports.getSignature = (req, res) => {
  const { referencia, monto_en_centavos, moneda = 'COP' } = req.body;

  if (!referencia || !monto_en_centavos) {
    return res.status(400).json({ error: 'Faltan parámetros: referencia y monto_en_centavos' });
  }

  const integritySecret = process.env.WOMPI_INTEGRITY_SECRET;
  if (!integritySecret) {
    return res.status(500).json({ error: 'WOMPI_INTEGRITY_SECRET no configurado' });
  }

  const cadena    = `${referencia}${monto_en_centavos}${moneda}${integritySecret}`;
  const signature = crypto.createHash('sha256').update(cadena).digest('hex');

  res.json({
    signature,
    public_key:        process.env.WOMPI_PUBLIC_KEY,
    referencia,
    monto_en_centavos: Number(monto_en_centavos),
    moneda,
  });
};

/**
 * Sincroniza el estado de una transacción consultando la API de Wompi.
 * GET /api/wompi/sync/:transactionId
 */
exports.syncTransaction = async (req, res) => {
  const { transactionId } = req.params;
  const privateKey = process.env.WOMPI_PRIVATE_KEY;

  if (!privateKey) {
    return res.status(500).json({ error: 'WOMPI_PRIVATE_KEY no configurado' });
  }

  try {
    const response = await fetch(
      `https://sandbox.wompi.co/v1/transactions/${transactionId}`,
      { headers: { Authorization: `Bearer ${privateKey}` } }
    );

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Error consultando Wompi' });
    }

    const { data: transaction } = await response.json();
    const { status, reference } = transaction;

    await pool.query(
      'UPDATE pedidos SET estado = $1, wompi_transaction_id = $2 WHERE referencia = $3',
      [status, transactionId, reference]
    );

    res.json({ status, reference, wompi_transaction_id: transactionId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Webhook de Wompi - recibe notificaciones de cambios en transacciones.
 */
exports.webhook = async (req, res) => {
  const { event, data, signature: eventSig, timestamp } = req.body;

  if (!event || !data || !eventSig || !timestamp) {
    return res.status(400).end();
  }

  const eventsSecret = process.env.WOMPI_EVENTS_SECRET;
  const transaction  = data.transaction;

  if (transaction && eventsSecret) {
    const checksum = `${transaction.id}${transaction.status}${transaction.amount_in_cents}${timestamp}${eventsSecret}`;
    const hash     = crypto.createHash('sha256').update(checksum).digest('hex');

    if (eventSig.checksum !== hash) {
      return res.status(401).json({ error: 'Firma de evento inválida' });
    }

    if (event === 'transaction.updated') {
      const { status, reference, id: wompi_id } = transaction;
      try {
        await pool.query(
          'UPDATE pedidos SET estado = $1, wompi_transaction_id = $2 WHERE referencia = $3',
          [status, wompi_id, reference]
        );
      } catch (err) {
        console.error('Error actualizando pedido desde webhook:', err.message);
      }
    }
  }

  res.status(200).end();
};

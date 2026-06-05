import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { getOrder, syncTransaction } from '../services/api';

const ESTADO_CONFIG = {
  APPROVED: { emoji: '🎉', label: '¡Pago exitoso!',     color: 'text-green-600'  },
  DECLINED: { emoji: '❌', label: 'Pago rechazado',      color: 'text-red-600'    },
  VOIDED:   { emoji: '↩️', label: 'Pago anulado',        color: 'text-orange-500' },
  ERROR:    { emoji: '⚠️', label: 'Error en el pago',    color: 'text-red-600'    },
  PENDIENTE:{ emoji: '⏳', label: 'Verificando pago...', color: 'text-yellow-600' },
};

export default function OrderSuccess() {
  const { ref } = useParams();
  const [searchParams] = useSearchParams();
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);

  const transactionId = searchParams.get('id');

  useEffect(() => {
    const load = async () => {
      if (transactionId) {
        try { await syncTransaction(transactionId); } catch (_) { /* ignorar */ }
      }
      try {
        const res = await getOrder(ref);
        setOrder(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [ref, transactionId]);

  const cfg = order ? (ESTADO_CONFIG[order.estado] || ESTADO_CONFIG.PENDIENTE) : ESTADO_CONFIG.PENDIENTE;

  if (loading) return (
    <div className="text-center py-20 text-gray-400">
      <p className="text-4xl mb-3">⏳</p>
      Verificando el estado del pago...
    </div>
  );

  return (
    <div className="max-w-md mx-auto py-12 text-center">
      <p className="text-6xl mb-4">{cfg.emoji}</p>
      <h1 className={`text-2xl font-bold mb-6 ${cfg.color}`}>{cfg.label}</h1>

      {order && (
        <div className="bg-white rounded-xl shadow p-6 text-left space-y-3">
          <Row label="Referencia" value={<span className="font-mono text-sm">{order.referencia}</span>} />
          <Row label="Estado"     value={<span className={`font-semibold ${cfg.color}`}>{order.estado}</span>} />
          <Row label="Cliente"    value={order.nombre_cliente} />
          <Row label="Email"      value={order.email} />
          <Row
            label="Total"
            value={
              <span className="font-bold text-blue-600">
                ${Number(order.total).toLocaleString('es-CO')} COP
              </span>
            }
          />
          {order.wompi_transaction_id && (
            <Row label="ID Wompi" value={<span className="font-mono text-xs">{order.wompi_transaction_id}</span>} />
          )}
          <Row label="Fecha" value={new Date(order.created_at).toLocaleString('es-CO')} />
        </div>
      )}

      <Link to="/" className="mt-6 inline-block text-blue-600 hover:underline">
        ← Seguir comprando
      </Link>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-start gap-2">
      <span className="text-gray-500 text-sm flex-shrink-0">{label}</span>
      <span className="text-gray-800 text-sm text-right">{value}</span>
    </div>
  );
}

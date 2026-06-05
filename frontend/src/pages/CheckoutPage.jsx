import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { createOrder, getWompiSignature } from '../services/api';

export default function CheckoutPage() {
  const { cart, total, dispatch } = useCart();
  const navigate = useNavigate();

  const [form,      setForm]      = useState({ nombre: '', email: '' });
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [wompiData, setWompiData] = useState(null);

  const wompiContainerRef = useRef(null);

  useEffect(() => {
    if (!cart.length && !wompiData) navigate('/');
  }, [cart, wompiData, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const orderRes = await createOrder({
        items:          cart.map(i => ({ id: i.id, cantidad: i.cantidad })),
        nombre_cliente: form.nombre,
        email:          form.email,
      });

      const { referencia, total: totalPedido } = orderRes.data;
      const monto_en_centavos = Math.round(totalPedido * 100);

      const sigRes = await getWompiSignature({ referencia, monto_en_centavos, moneda: 'COP' });

      dispatch({ type: 'CLEAR' });
      const origin = window.location.origin.replace('http://', 'https://');
      setWompiData({
        ...sigRes.data,
        redirect_url: `${origin}/pedido/${referencia}`,
        customer_email: form.email,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar el pedido. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!wompiData || !wompiContainerRef.current) return;

    wompiContainerRef.current.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://checkout.wompi.co/widget.js';
    script.setAttribute('data-render',             'button');
    script.setAttribute('data-public-key',          wompiData.public_key);
    script.setAttribute('data-currency',            wompiData.moneda);
    script.setAttribute('data-amount-in-cents',     String(wompiData.monto_en_centavos));
    script.setAttribute('data-reference',           wompiData.referencia);
    script.setAttribute('data-signature:integrity', wompiData.signature);
    script.setAttribute('data-redirect-url',        wompiData.redirect_url);
    script.setAttribute('data-customer-data:email', wompiData.customer_email);

    wompiContainerRef.current.appendChild(script);
  }, [wompiData]);

  if (wompiData) {
    return (
      <div className="max-w-md mx-auto text-center py-12">
        <p className="text-5xl mb-4">✅</p>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">¡Pedido creado!</h2>
        <p className="text-gray-500 mb-1">
          Referencia:{' '}
          <span className="font-mono font-semibold text-gray-700">{wompiData.referencia}</span>
        </p>
        <p className="text-gray-500 mb-6">
          Total:{' '}
          <span className="font-semibold text-blue-600">
            ${(wompiData.monto_en_centavos / 100).toLocaleString('es-CO')} COP
          </span>
        </p>
        <p className="text-gray-400 text-sm mb-4">
          Haz clic en el botón para completar el pago con Wompi:
        </p>
        <div ref={wompiContainerRef} className="flex justify-center" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Datos del Comprador</h1>
      <div className="bg-white rounded-xl shadow p-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre completo
            </label>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={e => setForm(f => ({ ...f, nombre: e.target.value }))}
              placeholder="Juan Pérez"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="juan@ejemplo.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="border-t pt-4">
            <h3 className="font-medium text-gray-700 mb-2">Resumen del pedido</h3>
            {cart.map(item => (
              <div key={item.id} className="flex justify-between text-sm text-gray-600 mb-1">
                <span>{item.nombre} × {item.cantidad}</span>
                <span>${(Number(item.precio) * item.cantidad).toLocaleString('es-CO')}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold text-gray-800 mt-2 border-t pt-2">
              <span>Total</span>
              <span className="text-blue-600">${total.toLocaleString('es-CO')} COP</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition font-semibold disabled:opacity-60"
          >
            {loading ? 'Procesando...' : 'Continuar al pago →'}
          </button>
        </form>
      </div>
    </div>
  );
}

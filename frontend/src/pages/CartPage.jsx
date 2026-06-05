import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import CartItem from '../components/CartItem';

export default function CartPage() {
  const { cart, dispatch, total } = useCart();

  if (!cart.length) {
    return (
      <div className="text-center py-20">
        <p className="text-6xl mb-4">🛒</p>
        <p className="text-gray-500 text-lg mb-4">Tu carrito está vacío</p>
        <Link to="/" className="text-blue-600 hover:underline">
          Ver productos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Tu Carrito</h1>
      <div className="bg-white rounded-xl shadow p-6">
        {cart.map(item => <CartItem key={item.id} item={item} />)}

        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => dispatch({ type: 'CLEAR' })}
            className="text-red-400 hover:text-red-600 text-sm transition"
          >
            Vaciar carrito
          </button>
          <div className="text-right">
            <p className="text-gray-500 text-sm">Total</p>
            <p className="text-2xl font-bold text-blue-600">
              ${total.toLocaleString('es-CO')}
            </p>
          </div>
        </div>

        <Link
          to="/checkout"
          className="mt-5 w-full block text-center bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition font-semibold"
        >
          Proceder al pago →
        </Link>
      </div>
    </div>
  );
}

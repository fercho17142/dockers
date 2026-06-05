import { useCart } from '../context/CartContext';

export default function CartItem({ item }) {
  const { dispatch } = useCart();

  const decrement = () => {
    if (item.cantidad <= 1) dispatch({ type: 'REMOVE', id: item.id });
    else dispatch({ type: 'UPDATE', id: item.id, cantidad: item.cantidad - 1 });
  };

  return (
    <div className="flex items-center gap-4 py-4 border-b last:border-0">
      <img
        src={item.imagen || 'https://picsum.photos/seed/prod/80/80'}
        alt={item.nombre}
        className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-gray-800 truncate">{item.nombre}</h4>
        <p className="text-blue-600 font-semibold text-sm">
          ${Number(item.precio).toLocaleString('es-CO')}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={decrement}
          className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold transition"
        >
          −
        </button>
        <span className="w-8 text-center font-medium">{item.cantidad}</span>
        <button
          onClick={() => dispatch({ type: 'UPDATE', id: item.id, cantidad: item.cantidad + 1 })}
          className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center font-bold transition"
        >
          +
        </button>
      </div>
      <p className="font-semibold text-gray-700 w-24 text-right">
        ${(Number(item.precio) * item.cantidad).toLocaleString('es-CO')}
      </p>
      <button
        onClick={() => dispatch({ type: 'REMOVE', id: item.id })}
        className="text-red-400 hover:text-red-600 transition ml-1 text-lg"
        title="Eliminar"
      >
        ✕
      </button>
    </div>
  );
}

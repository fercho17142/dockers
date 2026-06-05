import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { dispatch } = useCart();

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-md transition overflow-hidden flex flex-col">
      <img
        src={product.imagen || 'https://picsum.photos/400/300'}
        alt={product.nombre}
        className="w-full h-48 object-cover"
      />
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-gray-800 text-lg">{product.nombre}</h3>
        <p className="text-gray-500 text-sm mt-1 line-clamp-2 flex-1">{product.descripcion}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-blue-600 font-bold text-xl">
            ${Number(product.precio).toLocaleString('es-CO')}
          </span>
          <button
            onClick={() => dispatch({ type: 'ADD', product })}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 active:scale-95 transition text-sm font-medium"
          >
            Agregar
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1">Stock: {product.stock}</p>
      </div>
    </div>
  );
}

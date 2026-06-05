import { createContext, useContext, useReducer, useEffect } from 'react';

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find(i => i.id === action.product.id);
      if (existing) {
        return state.map(i =>
          i.id === action.product.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [...state, { ...action.product, cantidad: 1 }];
    }
    case 'REMOVE':
      return state.filter(i => i.id !== action.id);
    case 'UPDATE':
      return state.map(i =>
        i.id === action.id ? { ...i, cantidad: action.cantidad } : i
      );
    case 'CLEAR':
      return [];
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, [], () => {
    try {
      return JSON.parse(localStorage.getItem('carrito') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('carrito', JSON.stringify(cart));
  }, [cart]);

  const total      = cart.reduce((sum, i) => sum + Number(i.precio) * i.cantidad, 0);
  const totalItems = cart.reduce((sum, i) => sum + i.cantidad, 0);

  return (
    <CartContext.Provider value={{ cart, dispatch, total, totalItems }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

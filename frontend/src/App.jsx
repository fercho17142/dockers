import { Routes, Route } from 'react-router-dom';
import Navbar       from './components/Navbar';
import Home         from './pages/Home';
import CartPage     from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccess from './pages/OrderSuccess';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/carrito"     element={<CartPage />} />
          <Route path="/checkout"    element={<CheckoutPage />} />
          <Route path="/pedido/:ref" element={<OrderSuccess />} />
        </Routes>
      </main>
    </div>
  );
}

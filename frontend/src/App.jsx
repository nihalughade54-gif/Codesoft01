import { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import Orders from './pages/Orders.jsx';

const CATEGORIES = ['All', 'Audio', 'Wearables', 'Laptops', 'Phones', 'Footwear', 'Home'];

export default function App() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  return (
    <>
      <Navbar
        search={search}
        onSearchChange={setSearch}
        categories={CATEGORIES}
        category={category}
        onCategoryChange={setCategory}
      />
      <CartDrawer />
      <Routes>
        <Route
          path="/"
          element={
            <Home
              search={search}
              onSearchChange={setSearch}
              categories={CATEGORIES}
              category={category}
              setCategory={setCategory}
            />
          }
        />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <Orders />
            </ProtectedRoute>
          }
        />
        <Route path="/order-success" element={<OrderSuccess />} />
      </Routes>
    </>
  );
}

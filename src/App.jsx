import Profile from './pages/Profile';
import BestSelling from './pages/BestSelling';
import AllDesigns from './pages/AllDesigns';
import Checkout from './pages/Checkout';
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';

function App() {
  return (
    <Router>
      <div className="bg-gray-50 min-h-screen flex flex-col justify-between">
        <div>
          <Header />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/checkout/:id" element={<Checkout />} />
            <Route path="/designs" element={<AllDesigns />} />
            <Route path="/best-selling" element={<BestSelling />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </div>
        
        {/* ফুটার */}
        <footer className="bg-gray-900 text-gray-400 text-center py-8 mt-10">
          <p>&copy; 2026 JerseyTrip BD. All Rights Reserved.</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
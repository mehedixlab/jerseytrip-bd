import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom'; 
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  
  // বর্তমান একটিভ পেজ ট্র্যাক করার জন্য
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        if (userDoc.exists() && userDoc.data().role === 'Admin') {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4 flex justify-between items-center">
        
        {/* লোগো সেকশন */}
        <Link to="/" onClick={scrollToTop} className="flex items-center gap-2.5 group shrink-0 cursor-pointer">
          <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-xl shadow-lg shadow-slate-900/20 transform transition-all duration-500 group-hover:scale-105 group-hover:rotate-3 group-hover:shadow-blue-500/25">
            <span className="font-black text-xl tracking-tighter">J</span>
            <span className="font-bold text-xl text-blue-400">T</span>
          </div>
          
          <div className="flex flex-col justify-center leading-none">
            <div className="flex items-baseline">
              <span className="text-[22px] font-black text-slate-900 tracking-tight">Jersey</span>
              <span className="text-[22px] font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">Trip BD</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="w-4 h-[2px] bg-slate-300 rounded-full transition-all duration-300 group-hover:w-6 group-hover:bg-blue-500"></span>
              <span className="text-[9px] font-black text-slate-400 tracking-[0.25em] uppercase">Premium & Unique Design</span>
            </div>
          </div>
        </Link>

        {/* ডেসকটপ ন্যাভিগেশন লিংকসমূহ (একটিভ রুট হাইলাইটিং সহ) */}
        <nav className="hidden md:flex items-center space-x-8 font-semibold text-[15px]">
          <Link 
            to="/" 
            onClick={scrollToTop} 
            className={`transition-colors duration-200 ${location.pathname === '/' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600'}`}
          >
            হোম
          </Link>
          <Link 
            to="/designs" 
            className={`transition-colors duration-200 ${location.pathname === '/designs' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600'}`}
          >
            সব ডিজাইন
          </Link>
          <Link 
            to="/best-selling" 
            className={`transition-colors duration-200 ${location.pathname === '/best-selling' ? 'text-blue-600 font-bold' : 'text-slate-600 hover:text-blue-600'}`}
          >
            বেস্ট সেলিং
          </Link>
          
          {isAdmin && (
            <Link to="/admin" className="text-rose-600 font-bold bg-rose-50 px-3 py-1 rounded-full text-xs tracking-wide transition hover:bg-rose-100">
              এডমিন মোড
            </Link>
          )}
        </nav>

        {/* কন্টাক্ট ও অথেনটিকেশন */}
        <div className="hidden md:flex items-center space-x-6">
          <div className="text-right text-xs text-slate-400 font-medium border-r pr-6 border-slate-200">
            <p className="hover:text-slate-600 transition cursor-pointer">support@jerseytripbd.com</p>
            <p className="text-slate-700 font-bold mt-0.5">+8801893144100 (WhatsApp)</p>
          </div>

          {user ? (
            <div className="flex items-center space-x-4">
              <Link to="/profile" className="flex items-center space-x-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition duration-300 shadow-sm text-sm font-medium">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>আমার প্রোফাইল</span>
              </Link>
              <button onClick={handleLogout} className="text-sm font-bold text-slate-500 hover:text-rose-600 transition px-2 py-1">
                লগআউট
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link to="/login" className="text-sm font-bold text-slate-700 hover:text-blue-600 transition px-4 py-2">
                লগইন
              </Link>
              <Link to="/signup" className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-blue-600/10 transition duration-300 transform active:scale-95">
                অ্যাকাউন্ট তৈরি করুন
              </Link>
            </div>
          )}
        </div>

        {/* মোবাইল হ্যামবার্গার */}
        <div className="md:hidden">
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-700 focus:outline-none">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* মোবাইল মেনু লিংকসমূহ */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-6 space-y-4 shadow-xl">
          <Link 
            to="/" 
            onClick={() => { scrollToTop(); setIsMenuOpen(false); }} 
            className={`block font-semibold ${location.pathname === '/' ? 'text-blue-600' : 'text-slate-700'}`}
          >
            হোম
          </Link>
          <Link 
            to="/designs" 
            onClick={() => setIsMenuOpen(false)} 
            className={`block font-semibold ${location.pathname === '/designs' ? 'text-blue-600' : 'text-slate-700'}`}
          >
            সব ডিজাইন
          </Link>
          <Link 
            to="/best-selling" 
            onClick={() => setIsMenuOpen(false)} 
            className={`block font-semibold ${location.pathname === '/best-selling' ? 'text-blue-600' : 'text-slate-700'}`}
          >
            বেস্ট সেলিং
          </Link>
          
          {isAdmin && <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="block text-rose-600 font-bold">এডমিন প্যানেল</Link>}

          <div className="pt-4 border-t border-slate-100">
            {user ? (
              <div className="space-y-3">
                <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="block text-center bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm">আমার প্রোফাইল</Link>
                <button onClick={() => { handleLogout(); setIsMenuOpen(false); }} className="w-full text-center text-slate-500 font-bold text-sm py-2">লগআউট</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="border text-center py-2.5 rounded-xl text-slate-700 font-bold text-sm">লগইন</Link>
                <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="bg-blue-600 text-white text-center py-2.5 rounded-xl font-bold text-sm">সাইন আপ</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
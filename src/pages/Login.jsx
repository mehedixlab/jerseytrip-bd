import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth'; 

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false); 
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/'); // লগইন সফল হলে সরাসরি হোম পেজে নিয়ে যাবে
    } catch (err) {
      setError('ইমেইল অথবা পাসওয়ার্ড ভুল হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
    setLoading(false);
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!email) {
      setError('অনুগ্রহ করে আপনার ইমেইল ঠিকানাটি লিখুন।');
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage('আপনার ইমেইলে পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! দয়া করে আপনার জিমেইলের ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।');
    } catch (err) {
      setError('এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি। সঠিক ইমেইল দিন।');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]"></div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-slate-100 p-8 relative z-10">
        
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
              JerseyTrip BD
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {isForgotPassword ? 'পাসওয়ার্ড রিসেট করুন' : 'স্বাগতম'}
          </h2>
          <p className="text-slate-500 text-sm mt-2 font-medium">
            {isForgotPassword 
              ? 'আপনার অ্যাকাউন্টের ইমেইল দিন, আমরা একটি সিকিউর রিসেট লিংক পাঠাবো।' 
              : 'আপনার অ্যাকাউন্টে প্রবেশ করতে ইমেইল ও পাসওয়ার্ড দিন'}
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold rounded-xl text-center">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-5 p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm font-bold rounded-xl text-center">
            {message}
          </div>
        )}

        {isForgotPassword ? (
          <form onSubmit={handleResetPassword} className="space-y-5">
            <div>
              <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider mb-2">ইমেইল ঠিকানা</label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
                placeholder="name@example.com"
              />
            </div>
            
            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-blue-600 hover:bg-slate-900 text-white p-3.5 rounded-xl font-bold transition duration-300 shadow-lg shadow-blue-600/20 mt-2 text-sm tracking-wide"
            >
              {loading ? "লিংক পাঠানো হচ্ছে..." : "রিসেট লিংক পাঠান"}
            </button>
            
            <div className="text-center mt-4">
              <button 
                type="button" 
                onClick={() => { setIsForgotPassword(false); setError(''); setMessage(''); }}
                className="text-sm font-bold text-slate-500 hover:text-slate-900 transition"
              >
                ← লগইন পেজে ফিরে যান
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider mb-2">ইমেইল ঠিকানা</label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
                placeholder="name@example.com"
              />
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider">পাসওয়ার্ড</label>
                <button 
                  type="button"
                  onClick={() => { setIsForgotPassword(true); setError(''); setMessage(''); }}
                  className="text-xs font-bold text-blue-600 hover:text-indigo-600 transition"
                >
                  পাসওয়ার্ড ভুলে গেছেন?
                </button>
              </div>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              disabled={loading} 
              className="w-full bg-slate-900 hover:bg-blue-600 text-white p-3.5 rounded-xl font-bold transition duration-300 shadow-lg shadow-slate-900/10 mt-2 text-sm tracking-wide"
            >
              {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
            </button>
          </form>
        )}

        <div className="mt-8 text-center pt-6 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500">
            অ্যাকাউন্ট তৈরি করা নেই?{' '}
            <Link to="/signup" className="text-blue-600 font-bold hover:text-indigo-600 hover:underline transition ml-1">
              নতুন অ্যাকাউন্ট তৈরি করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
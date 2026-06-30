import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না!');
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        role: "User", 
        createdAt: new Date()
      });

      navigate('/'); // সাইনআপ সফল হলে সরাসরি হোম পেজে নিয়ে যাবে
    } catch (err) {
      setError('অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে: ' + err.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 relative overflow-hidden py-12">
      
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px]"></div>

      <div className="max-w-md w-full bg-white rounded-3xl shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-slate-100 p-8 relative z-10">
        
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-4">
            <span className="text-2xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tracking-tight">
              JerseyTrip BD
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">নতুন অ্যাকাউন্ট তৈরি করুন</h2>
          <p className="text-slate-500 text-sm mt-2 font-medium">আমাদের প্রিমিয়াম জার্সি কালেকশন উপভোগ করতে যুক্ত হোন</p>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-rose-50 border border-rose-100 text-rose-600 text-sm font-bold rounded-xl text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider mb-2">আপনার পুরো নাম</label>
            <input 
              type="text" 
              required 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
              placeholder="যেমন: মেহেদী হাসান"
            />
          </div>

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
            <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider mb-2">নতুন পাসওয়ার্ড</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
              placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড"
              minLength="6"
            />
          </div>

          <div>
            <label className="block text-slate-600 text-xs font-bold uppercase tracking-wider mb-2">পাসওয়ার্ড কনফার্ম করুন</label>
            <input 
              type="password" 
              required 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
              placeholder="পাসওয়ার্ডটি পুনরায় লিখুন"
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-blue-600 hover:bg-slate-900 text-white p-3.5 rounded-xl font-bold transition duration-300 shadow-lg shadow-blue-600/20 mt-2 text-sm tracking-wide"
          >
            {loading ? "প্রসেস হচ্ছে..." : "অ্যাকাউন্ট তৈরি করুন"}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-slate-100">
          <p className="text-sm font-medium text-slate-500">
            আগেই অ্যাকাউন্ট তৈরি করেছেন?{' '}
            <Link to="/login" className="text-blue-600 font-bold hover:text-indigo-600 hover:underline transition ml-1">
              লগইন করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
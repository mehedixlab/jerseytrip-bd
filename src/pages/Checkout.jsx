import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, doc, getDoc } from 'firebase/firestore';

const Checkout = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  // ফর্ম স্টেটস
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [jerseyCode, setJerseyCode] = useState(''); 
  const [trxId, setTrxId] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      setJerseyCode(id);
    }

    // লগইন থাকা ইউজারের নাম ও ইমেইল অটোমেটিক ফর্মে বসানোর মেইন লজিক
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setEmail(user.email);
        
        // Firestore এর 'users' কালেকশন থেকে ঐ ইউজারের রেজিষ্ট্রেশনকৃত নাম আনা
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setName(userDocSnap.data().name);
        }
      }
    });
    return () => unsubscribe();
  }, [id]);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 'orders' কালেকশনে নিখুঁতভাবে ডেটা সেভ করা
      await addDoc(collection(db, "orders"), {
        designId: jerseyCode.trim(), 
        customerName: name.trim(),
        email: email.toLowerCase().trim(), // ইমেইল সম্পূর্ণ লোয়ারকেস ও স্পেস-মুক্ত করা হলো
        whatsapp: whatsapp.trim(),
        transactionId: trxId.trim(),
        orderDate: new Date(),
        status: "Pending"
      });

      // অর্ডার সফল হলে সরাসরি প্রোফাইল পেজে নিয়ে যাওয়া হবে
      navigate('/profile'); 
    } catch (error) {
      alert("অর্ডার সাবমিট করতে সমস্যা হয়েছে: " + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16 px-4 md:px-8 font-sans">
      <div className="max-w-5xl mx-auto">
        
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">অর্ডার কনফার্ম করুন</h2>
          <p className="text-slate-500 text-sm mt-1">নিচের পেমেন্ট নির্দেশনা মেনে ফর্মটি সঠিকভাবে পূরণ করুন।</p>
        </div>

        <div className="grid md:grid-cols-5 gap-8 items-start">
          
          {/* বাম পাশ: প্রিমিয়াম পেমেন্ট গাইডলাইন (২ কলাম) */}
          <div className="md:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <h3 className="font-bold text-lg text-slate-900 mb-4 pb-2 border-b">পেমেন্ট নির্দেশনা</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              আপনার নির্বাচিত ডিজাইনের জন্য নির্ধারিত মূল্য নিচের যেকোনো পার্সোনাল নাম্বারে **Send Money** করুন এবং ট্রানজেকশন আইডিটি ফর্মে উল্লেখ করুন।
            </p>
            
            <div className="space-y-3.5 mb-6">
              <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-2xl border border-pink-100/50 flex justify-between items-center">
                <div>
                  <span className="text-[11px] font-bold text-pink-600 uppercase tracking-wider block">বিকাশ (Personal)</span>
                  <span className="text-lg font-black text-slate-800">01893144100</span>
                </div>
                <span className="text-xs bg-pink-500 text-white font-bold px-2.5 py-1 rounded-lg shadow-sm">bKash</span>
              </div>
              
              <div className="bg-gradient-to-r from-orange-50 to-amber-50 p-4 rounded-2xl border border-orange-100/50 flex justify-between items-center">
                <div>
                  <span className="text-[11px] font-bold text-orange-600 uppercase tracking-wider block">নগদ (Personal)</span>
                  <span className="text-lg font-black text-slate-800">01893144100</span>
                </div>
                <span className="text-xs bg-orange-500 text-white font-bold px-2.5 py-1 rounded-lg shadow-sm">Nagad</span>
              </div>
            </div>
            
            <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100/50 text-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide block">নির্বাচিত জার্সি কোড</span>
              <span className="text-xl font-black text-blue-600 font-mono">#{jerseyCode}</span>
            </div>
          </div>

          {/* ডান পাশ: আল্ট্রা-মডার্ন অর্ডার ফর্ম (৩ কলাম) */}
          <div className="md:col-span-3 bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
            <form onSubmit={handleOrderSubmit} className="space-y-5">
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">আপনার নাম</label>
                <input 
                  type="text" 
                  required 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
                  placeholder="আপনার নাম লিখুন"
                />
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">ইমেইল ঠিকানা</label>
                  <input 
                    type="email" 
                    required 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition text-slate-500" 
                    placeholder="name@example.com"
                    readOnly // লগইন ইমেইল যেন ভুল করে পরিবর্তন করতে না পারে
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">হোয়াটসঅ্যাপ নাম্বার</label>
                  <input 
                    type="text" 
                    required 
                    value={whatsapp} 
                    onChange={(e) => setWhatsapp(e.target.value)} 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" 
                    placeholder="যেমন: 017XXXXXXXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">জার্সির ইউনিক কোড</label>
                <input 
                  type="text" 
                  required 
                  value={jerseyCode} 
                  onChange={(e) => setJerseyCode(e.target.value)} 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-mono font-black text-blue-600 transition" 
                />
              </div>

              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">Transaction ID / পেমেন্ট নাম্বার</label>
                <input 
                  type="text" 
                  required 
                  value={trxId} 
                  onChange={(e) => setTrxId(e.target.value)} 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-mono font-medium text-sm transition" 
                  placeholder="যেমন: Trx98765432" 
                />
              </div>

              <button 
                type="submit" 
                disabled={loading} 
                className="w-full bg-blue-600 hover:bg-slate-900 text-white p-3.5 rounded-xl font-bold transition duration-300 shadow-lg shadow-blue-600/10 mt-2 text-sm tracking-wide"
              >
                {loading ? "প্রসেস হচ্ছে..." : "অর্ডার কনফার্ম করুন"}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Checkout;
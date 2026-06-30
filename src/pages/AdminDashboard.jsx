import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; 
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';

const AdminDashboard = () => {
  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY; 

  // আপলোড ও এডিট ফর্মের স্টেট
  const [designId, setDesignId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('ফুটবল');
  
  // ৫টি আলাদা ছবির জন্য ৫টি স্লট তৈরি করা হলো
  const [imageFiles, setImageFiles] = useState([null, null, null, null, null]); 
  const [message, setMessage] = useState('');

  // এডিট মুড ট্র্যাক করার জন্য স্টেট
  const [isEditing, setIsEditing] = useState(false);
  const [editDocId, setEditDocId] = useState(''); 
  const [existingImageUrls, setExistingImageUrls] = useState([]); 

  // অর্ডার এবং ডিজাইন হিস্টোরি দেখার স্টেট
  const [orders, setOrders] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingDesigns, setLoadingDesigns] = useState(true);
  const [fileLinks, setFileLinks] = useState({});

  // বাংলা সংখ্যাকে ইংরেজি সংখ্যায় রূপান্তর করার হেল্পার ফাংশন
  const convertBanglaToEnglishNumbers = (str) => {
    const banglaNumbers = {'০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9'};
    return str.replace(/[০-৯]/g, (w) => banglaNumbers[w]);
  };

  const fetchData = async () => {
    try {
      const ordersSnapshot = await getDocs(collection(db, "orders"));
      const ordersArray = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(ordersArray);
      setLoadingOrders(false);

      const designsSnapshot = await getDocs(collection(db, "designs"));
      const designsArray = designsSnapshot.docs.map(doc => ({ dbId: doc.id, ...doc.data() }));
      setDesigns(designsArray);
      setLoadingDesigns(false);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // নির্দিষ্ট স্লটে (index) ছবি সেভ করার ফাংশন
  const handleFileChange = (index, e) => {
    const file = e.target.files[0];
    const newImageFiles = [...imageFiles];
    newImageFiles[index] = file || null;
    setImageFiles(newImageFiles);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    
    // নতুন আপলোডের ক্ষেত্রে অন্তত প্রথম ছবিটি দেওয়া বাধ্যতামূলক
    if (!isEditing && !imageFiles[0]) {
      setMessage('❌ এরর: অন্তত "ছবি ১ (প্রধান ছবি)" সিলেক্ট করুন!');
      return;
    }

    setMessage(isEditing ? '🔄 ডিজাইন আপডেট হচ্ছে...' : '⏳ নতুন ডিজাইন আপলোড হচ্ছে...');

    try {
      const cleanedPrice = convertBanglaToEnglishNumbers(price.toString().trim());
      const finalPrice = Number(cleanedPrice);

      if (isNaN(finalPrice)) {
        setMessage('❌ এরর: মূল্য ঘরে শুধুমাত্র সঠিক সংখ্যা লিখুন (যেমন: 850 বা ৮৫০)');
        return;
      }

      const finalUrls = [];

      // ১ থেকে ৫ নম্বর স্লটের ছবিগুলো লুপ করে আপলোড করা হচ্ছে (এতে সিরিয়াল ১০০% ঠিক থাকবে)
      for (let i = 0; i < 5; i++) {
        if (imageFiles[i]) {
          const formData = new FormData();
          formData.append('image', imageFiles[i]);

          const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
            method: 'POST',
            body: formData
          });
          const data = await response.json();

          if (data.success) {
            finalUrls[i] = data.data.url;
          } else {
            throw new Error(`ছবি ${i + 1} আপলোড ব্যর্থ হয়েছে।`);
          }
        } else if (isEditing && existingImageUrls[i]) {
          // এডিট করার সময় যদি কোনো স্লটে নতুন ছবি না দেয়, তবে আগের ছবিটাই রেখে দেবে
          finalUrls[i] = existingImageUrls[i];
        }
      }

      // মাঝখানে কোনো স্লট ফাঁকা থাকলে সেটি বাদ দিয়ে ফ্রেশ একটি অ্যারে তৈরি করা
      const cleanUrlsArray = finalUrls.filter(url => url !== undefined && url !== null);

      if (cleanUrlsArray.length === 0) {
        setMessage('❌ এরর: কোনো ছবির লিংক পাওয়া যায়নি!');
        return;
      }

      const designData = {
        designId: designId,
        title: title,
        description: description,
        price: finalPrice, 
        category: category,
        imageUrls: cleanUrlsArray,
        updatedAt: new Date()
      };

      if (isEditing) {
        await updateDoc(doc(db, "designs", editDocId), designData);
        setMessage('🎉 জার্সির ডিজাইন সফলভাবে আপডেট করা হয়েছে!');
      } else {
        designData.createdAt = new Date();
        await addDoc(collection(db, "designs"), designData);
        setMessage('🎉 নতুন জার্সির ডিজাইন সফলভাবে আপলোড হয়েছে!');
      }

      resetForm();
      fetchData(); 
    } catch (error) {
      setMessage('❌ এরর: ' + error.message);
    }
  };

  const handleEditClick = (design) => {
    setIsEditing(true);
    setEditDocId(design.dbId);
    setDesignId(design.designId);
    setTitle(design.title);
    setDescription(design.description);
    setPrice(design.price); 
    setCategory(design.category);
    setExistingImageUrls(design.imageUrls || []);
    
    // ফাইল ইনপুটগুলো রিসেট করে দেওয়া
    setImageFiles([null, null, null, null, null]);
    for(let i=0; i<5; i++){
      if(document.getElementById(`file-input-${i}`)) document.getElementById(`file-input-${i}`).value = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = async (dbId) => {
    if (!window.confirm("আপনি কি নিশ্চিত যে এই ডিজাইনটি ডিলিট করতে চান?")) return;
    try {
      await deleteDoc(doc(db, "designs", dbId));
      fetchData(); 
    } catch (error) {
      alert(error.message);
    }
  };

  const resetForm = () => {
    setIsEditing(false); setEditDocId(''); setDesignId(''); setTitle('');
    setDescription(''); setPrice(''); setCategory('ফুটবল'); 
    setImageFiles([null, null, null, null, null]); 
    setExistingImageUrls([]);
    for(let i=0; i<5; i++){
      if(document.getElementById(`file-input-${i}`)) document.getElementById(`file-input-${i}`).value = '';
    }
  };

  const handleDeliverConfirm = async (orderId) => {
    const link = fileLinks[orderId];
    if (!link) { alert("অনুগ্রহ করে প্রথমে ডিজাইন ফাইলের লিংকটি দিন।"); return; }
    try {
      await updateDoc(doc(db, "orders", orderId), { status: "Delivered", fileUrl: link });
      alert("অর্ডারটি সফলভাবে ডেলিভারি কনফার্ম করা হয়েছে! 🎉");
      fetchData();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-12 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* হেডার মেট্রিক্স */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 pb-6 border-b border-slate-200">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">এডমিন কন্ট্রোল সেন্টার</h2>
            <p className="text-slate-500 text-sm mt-1">আপনার ডিজাইন কালেকশন এবং ইনকামিং কাস্টমার অর্ডার ম্যানেজ করুন।</p>
          </div>
          
          <div className="flex gap-4 mt-4 md:mt-0">
            <div className="bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm text-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">মোট ডিজাইন</span>
              <p className="text-2xl font-black text-blue-600 mt-0.5">{designs.length}</p>
            </div>
            <div className="bg-white px-5 py-3 rounded-2xl border border-slate-100 shadow-sm text-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">মোট অর্ডার</span>
              <p className="text-2xl font-black text-indigo-600 mt-0.5">{orders.length}</p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          
          {/* বাম কলাম: ইনপুট ফর্ম */}
          <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.02)] h-fit sticky top-24">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-3">
              <h3 className="font-bold text-lg text-slate-900">
                {isEditing ? 'ডিজাইন পরিবর্তন করুন' : 'নতুন ডিজাইন আপলোড'}
              </h3>
              {isEditing && (
                <button onClick={resetForm} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1.5 rounded-lg hover:bg-slate-200 font-bold transition">
                  বাতিল
                </button>
              )}
            </div>
            
            {message && <p className="text-xs font-bold text-blue-600 mb-5 bg-blue-50/70 p-3 rounded-xl border border-blue-100/30">{message}</p>}
            
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">ইউনিক কোড</label>
                <input type="text" required value={designId} onChange={(e) => setDesignId(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" placeholder="যেমন: JT-101" />
              </div>
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">ডিজাইনের নাম</label>
                <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" placeholder="যেমন: বাংলাদেশ ট্রাভেল এডিশন" />
              </div>
              <div>
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">ডেসক্রিপশন</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-medium text-sm transition" rows="2" placeholder="ডিজাইনের ছোট বিবরণ লিখুন..."></textarea>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">মূল্য (৳)</label>
                  <input 
                    type="text" 
                    required 
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)} 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-bold text-sm transition" 
                    placeholder="যেমন: ১০০" 
                  />
                </div>
                <div>
                  <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-1.5">ক্যাটাগরি</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 font-semibold text-sm transition">
                    <option value="ফুটবল">ফুটবল</option>
                    <option value="ক্রিকেট">ক্রিকেট</option>
                    <option value="ট্রাভেল">ট্রাভেল</option>
                    <option value="বেস্ট সেলিং">বেস্ট সেলিং</option>
                  </select>
                </div>
              </div>
              
              {/* ৫টি আলাদা ছবি আপলোডের সেকশন */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <label className="block text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">জার্সির ছবিসমূহ (সিরিয়াল অনুযায়ী)</label>
                
                {[0, 1, 2, 3, 4].map((index) => (
                  <div key={index} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">
                        ছবি {index + 1} {index === 0 && <span className="text-rose-500">* (প্রধান)</span>}
                      </span>
                      {isEditing && existingImageUrls[index] && !imageFiles[index] && (
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded-md">✅ আপলোড করা আছে</span>
                      )}
                    </div>
                    <input 
                      id={`file-input-${index}`}
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileChange(index, e)}
                      // নতুন আপলোডের সময় শুধুমাত্র প্রথম ছবিটি রিকোয়ার্ড থাকবে
                      required={!isEditing && index === 0} 
                      className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-slate-100 file:text-slate-800 hover:file:bg-slate-200 file:transition cursor-pointer border border-dashed border-slate-200 p-2 rounded-xl bg-slate-50/50" 
                    />
                  </div>
                ))}
              </div>
              
              <button type="submit" className="w-full bg-blue-600 hover:bg-slate-900 text-white p-3 rounded-xl font-bold transition duration-300 shadow-md shadow-blue-600/10 mt-4 text-sm">
                {isEditing ? 'আপডেট নিশ্চিত করুন' : 'ওয়েবসাইটে পাবলিশ করুন'}
              </button>
            </form>
          </div>

          {/* ডান কলাম: কাস্টমার অর্ডার টেবিল */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.02)] h-fit">
            <h3 className="font-bold text-lg text-slate-900 mb-6 border-b border-slate-100 pb-3">সাম্প্রতিক কাস্টমার অর্ডারসমূহ</h3>
            
            {loadingOrders ? (
              <p className="text-slate-400 text-center py-8 text-sm">অর্ডার লোড হচ্ছে...</p>
            ) : orders.length === 0 ? (
              <p className="text-slate-400 text-center py-8 text-sm">এখনো কোনো অর্ডার আসেনি।</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-sm text-left text-slate-600">
                  <thead className="text-xs text-gray-400 font-bold uppercase bg-slate-50/80 border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-4">কাস্টমার নাম</th>
                      <th className="px-4 py-4">ইউনিক কোড</th>
                      <th className="px-4 py-4">হোয়াটসঅ্যাপ</th>
                      <th className="px-4 py-4">Trx ID</th>
                      <th className="px-4 py-4">ডেলিভারি স্টাটাস</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50/40 transition">
                        <td className="px-4 py-4">
                          <p className="font-bold text-slate-900 text-sm">{order.customerName}</p>
                          <span className="text-xs text-slate-400 font-mono">{order.email}</span>
                        </td>
                        <td className="px-4 py-4 font-bold text-blue-600">#{order.designId}</td>
                        <td className="px-4 py-4 font-bold text-slate-800 text-xs">{order.whatsapp}</td>
                        <td className="px-4 py-4 font-mono text-xs text-slate-500">{order.transactionId}</td>
                        <td className="px-4 py-4">
                          {order.status === "Pending" ? (
                            <div className="flex flex-col space-y-1.5 max-w-[170px]">
                              <input type="url" placeholder="ফাইল ড্রাইভ লিংক দিন" className="p-1.5 border border-slate-200 text-xs rounded-lg bg-slate-50 focus:outline-none focus:border-blue-500" value={fileLinks[order.id] || ''} onChange={(e) => setFileLinks({...fileLinks, [order.id]: e.target.value})} />
                              <button onClick={() => handleDeliverConfirm(order.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] py-1 rounded-md font-bold transition">কনফার্ম ডেলিভারি</button>
                            </div>
                          ) : (
                            <span className="inline-flex bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full">✓ ডেলিভারড</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* ইনভেন্টরি ইতিহাস */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_25px_rgba(0,0,0,0.02)]">
          <h3 className="font-bold text-lg text-slate-900 mb-6 border-b border-slate-100 pb-3">আপলোড করা ডিজাইনের হিস্টোরি ও কালেকশন ম্যানেজার</h3>
          
          {loadingDesigns ? (
            <p className="text-slate-400 text-center py-8 text-sm">কালেকশন লোড হচ্ছে...</p>
          ) : designs.length === 0 ? (
            <p className="text-slate-400 text-center py-8 text-sm">কোনো ডিজাইন পাওয়া যায়নি।</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {designs.map((design) => (
                <div key={design.dbId} className="border border-slate-100 rounded-2xl p-3 bg-slate-50/50 flex flex-col justify-between group">
                  <div>
                    <div className="relative aspect-square w-full bg-white rounded-xl overflow-hidden mb-3 border border-slate-100">
                      <img src={design.imageUrls && design.imageUrls[0] ? design.imageUrls[0] : 'https://placehold.co/150'} alt={design.title} className="w-full h-full object-contain p-2" />
                      <span className="absolute bottom-2 right-2 bg-slate-900/80 text-white text-[9px] px-2 py-0.5 rounded font-mono font-bold">#{design.designId}</span>
                    </div>
                    <h4 className="font-bold text-slate-800 truncate text-sm mb-0.5">{design.title}</h4>
                    <p className="text-[11px] text-slate-400 font-semibold mb-1">{design.category}</p>
                    <p className="text-sm font-black text-slate-900">৳{design.price}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 mt-4">
                    <button onClick={() => handleEditClick(design)} className="bg-amber-500 hover:bg-amber-600 text-white text-xs py-1.5 rounded-lg font-bold transition">✏️ এডিট</button>
                    <button onClick={() => handleDeleteClick(design.dbId)} className="bg-rose-500 hover:bg-rose-600 text-white text-xs py-1.5 rounded-lg font-bold transition">🗑️ ডিলিট</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
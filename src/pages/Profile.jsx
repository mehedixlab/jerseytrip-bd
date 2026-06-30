import React, { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore'; // doc, getDoc যুক্ত করা হয়েছে

const Profile = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [userData, setUserData] = useState(null); // ইউজারের ডাটা সেভ রাখার জন্য স্টেট

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);

        // Firestore এর 'users' কালেকশন থেকে ঐ ইউজারের অরিজিনাল নাম নিয়ে আসা
        const userDocRef = doc(db, "users", user.uid);
        const userDocSnap = await getDoc(userDocRef);
        if (userDocSnap.exists()) {
          setUserData(userDocSnap.data()); // নাম সহ বাকি ডাটা স্টেটে রাখা হলো
        }

        // ইউজারের ইমেইল অনুযায়ী অর্ডার ফিল্টার করা হচ্ছে
        const q = query(collection(db, "orders"), where("email", "==", user.email));
        const querySnapshot = await getDocs(q);
        const userOrders = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setOrders(userOrders);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="text-center mt-20 font-bold text-blue-600">লোড হচ্ছে...</div>;
  if (!currentUser) return <div className="text-center mt-20 text-red-500 font-bold">অনুগ্রহ করে আগে লগইন করুন।</div>;

  return (
    <main className="container mx-auto px-4 py-10 min-h-[70vh]">
      <div className="bg-white rounded-xl shadow-md p-6 max-w-4xl mx-auto border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-2 border-b pb-3">আমার প্রোফাইল</h2>
        <div className="mb-6 bg-blue-50 p-4 rounded-lg text-sm text-gray-700">
          {/* এখানে রেজিষ্ট্রেশনের অরিজিনাল নাম শো করবে */}
          <p><strong>নাম:</strong> {userData?.name || 'কাস্টমার'}</p>
          <p><strong>ইমেইল:</strong> {currentUser.email}</p>
        </div>

        <h3 className="text-xl font-bold text-gray-800 mb-4">আমার অর্ডার হিস্টোরি</h3>
        {orders.length === 0 ? (
          <p className="text-gray-500 text-center py-6">আপনি এখনো কোনো জার্সি অর্ডার করেননি।</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 border">
              <thead className="bg-gray-50 text-gray-700 uppercase text-xs border-b">
                <tr>
                  <th className="px-4 py-3">জার্সি কোড</th>
                  <th className="px-4 py-3">হোয়াটসঅ্যাপ</th>
                  <th className="px-4 py-3">স্ট্যাটাস</th>
                  <th className="px-4 py-3">ডিজাইন ফাইল</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-bold text-blue-600">#{order.designId}</td>
                    <td className="px-4 py-3">{order.whatsapp}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded text-xs font-medium ${
                        order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {order.status === 'Pending' ? 'Pending' : 'ডেলিভারি দেওয়া হয়েছে'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {order.fileUrl ? (
                        <a href={order.fileUrl} target="_blank" rel="noreferrer" className="text-blue-500 underline font-bold hover:text-blue-700">
                          ফাইল ডাউনলোড করুন 📥
                        </a>
                      ) : (
                        <span className="text-gray-400 text-xs">ফাইল রেডি হচ্ছে</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
};

export default Profile;
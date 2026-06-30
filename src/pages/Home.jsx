import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import Hero from '../components/Hero';
import DesignCard from '../components/DesignCard';

const Home = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);

  // পেজ লোড হওয়ার সাথে সাথে ফায়ারবেস থেকে ডেটা আনার জন্য useEffect ব্যবহার করছি
  useEffect(() => {
    const fetchDesigns = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "designs"));
        const designsArray = querySnapshot.docs.map(doc => ({
          dbId: doc.id, // ফায়ারবেসের অরিজিনাল ডকুমেন্ট আইডি
          ...doc.data() // আপনার দেওয়া ডেটা (designId, title ইত্যাদি)
        }));
        setDesigns(designsArray);
        setLoading(false);
      } catch (error) {
        console.error("ডেটা আনতে সমস্যা হয়েছে:", error);
        setLoading(false);
      }
    };

    fetchDesigns();
  }, []);

  return (
    <>
      <Hero />
      <main className="container mx-auto px-4 py-16">
<div className="text-center mb-12">
  <h2 className="text-3xl font-black text-slate-900 tracking-tight">
    Best Selling Designs
  </h2>
  <p className="text-slate-500 text-base mt-2 font-medium">
    আমাদের সবচেয়ে জনপ্রিয় ডিজাইন গুলো দেখে নিন
  </p>
</div>

        {/* লোডিং স্টেট এবং ডেটা শো করানো */}
        {loading ? (
          <div className="text-center py-10 text-xl font-bold text-blue-600">ডেটা লোড হচ্ছে...</div>
        ) : designs.length === 0 ? (
          <div className="text-center py-10 text-gray-500">এখনো কোনো ডিজাইন আপলোড করা হয়নি।</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-6 md:gap-8">
            {designs.map((design) => (
              <DesignCard 
                key={design.dbId} 
                id={design.designId} // ইউনিক নাম্বার 
                title={design.title} 
                description={design.description} 
                price={design.price} 
                imageUrl={design.imageUrl}
                imageUrls={design.imageUrls} 
              />
            ))}
          </div>
        )}
      </main>
    </>
  );
};

export default Home;
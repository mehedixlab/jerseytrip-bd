import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import DesignCard from '../components/DesignCard';

const BestSelling = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBestSelling = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "designs"));
        // সব ডিজাইনের মধ্য থেকে শুধু 'বেস্ট সেলিং' ক্যাটাগরি ফিল্টার করা হচ্ছে
        const bestSellingArray = querySnapshot.docs
          .map(doc => ({ dbId: doc.id, ...doc.data() }))
          .filter(design => design.category === 'বেস্ট সেলিং');
          
        setDesigns(bestSellingArray);
        setLoading(false);
      } catch (error) {
        console.error("ডেটা আনতে সমস্যা হয়েছে:", error);
        setLoading(false);
      }
    };

    fetchBestSelling();
  }, []);

  return (
    <main className="container mx-auto px-4 py-16 min-h-[60vh]">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-800">Best Selling Designs</h2>
        <p className="text-gray-500 mt-2">আমাদের সবচেয়ে বেশি বিক্রি হওয়া জনপ্রিয় ডিজাইন গুলো</p>
      </div>

      {loading ? (
        <div className="text-center py-10 text-xl font-bold text-blue-600">ডেটা লোড হচ্ছে...</div>
      ) : designs.length === 0 ? (
        <div className="text-center py-10 text-gray-500">এখনো কোনো বেস্ট সেলিং ডিজাইন আপলোড করা হয়নি।</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-6 md:gap-8">
          {designs.map((design) => (
            <DesignCard 
              key={design.dbId} 
              id={design.designId} 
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
  );
};

export default BestSelling;
import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import DesignCard from '../components/DesignCard';

const AllDesigns = () => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ক্যাটাগরি ফিল্টার করার জন্য নতুন স্টেট
  const [selectedCategory, setSelectedCategory] = useState('All');

  // আমাদের সব ক্যাটাগরির লিস্ট
  const categories = ['All', 'ফুটবল', 'ক্রিকেট', 'ট্রাভেল', 'বেস্ট সেলিং'];

  useEffect(() => {
    const fetchDesigns = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "designs"));
        const designsArray = querySnapshot.docs.map(doc => ({
          dbId: doc.id,
          ...doc.data()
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

  // ইউজার যে ক্যাটাগরি সিলেক্ট করবে, শুধু সেই ডিজাইগুলো ফিল্টার করে আলাদা করা
  const filteredDesigns = selectedCategory === 'All' 
    ? designs 
    : designs.filter(design => design.category === selectedCategory);

  return (
    <main className="container mx-auto px-4 py-16 min-h-[70vh]">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-gray-800">All Designs</h2>
        <p className="text-gray-500 mt-2">আমাদের কালেকশনের সব ডিজাইন একসাথে দেখে নিন</p>
      </div>

      {/* ক্যাটাগরি ফিল্টার বাটনগুলো */}
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {categories.map((category, index) => (
          <button
            key={index}
            onClick={() => setSelectedCategory(category)}
            className={`px-5 py-2 rounded-full font-medium text-sm transition ${
              selectedCategory === category 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-10 text-xl font-bold text-blue-600">ডেটা লোড হচ্ছে...</div>
      ) : filteredDesigns.length === 0 ? (
        <div className="text-center py-10 text-gray-500 bg-white rounded-xl shadow-sm border p-8 max-w-md mx-auto">
          এই ক্যাটাগরিতে এখনো কোনো ডিজাইন আপলোড করা হয়নি।
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-6 md:gap-8">
          {filteredDesigns.map((design) => (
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

export default AllDesigns;
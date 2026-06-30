import React from 'react';
import { Link } from 'react-router-dom';

const Hero = () => {
  return (
    <section className="relative bg-gradient-to-b from-slate-200 via-slate-100 to-slate-200/60 pt-32 pb-36 overflow-hidden border-b border-slate-200/60">
      
      {/* ডটেড প্যাটার্ন ব্যাকগ্রাউন্ড (সিম্পল ও ক্লিন লুকের জন্য রাখা হয়েছে) */}
      <div 
        className="absolute inset-0 z-0 opacity-50" 
        style={{ 
          backgroundImage: 'radial-gradient(#cbd5e1 1.5px, transparent 1.5px)', 
          backgroundSize: '28px 28px' 
        }}
      ></div>

      {/* মূল কন্টেন্ট এরিয়া */}
      <div className="container mx-auto px-6 text-center relative z-10">
        
        {/* মেইন হেডিং */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight max-w-5xl mx-auto leading-[1.2] mb-8 text-slate-950 drop-shadow-[0_4px_10px_rgba(0,0,0,0.04)]">
          প্রিমিয়াম জার্সি ডিজাইন মার্কেটপ্লেস <br className="hidden sm:block" />
          <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent inline-block sm:inline mt-2 sm:mt-0 drop-shadow-[0_12px_30px_rgba(37,99,235,0.18)]">
            JerseyTrip BD
          </span>
        </h1>
        
        {/* সাব-টাইটেল */}
        <p className="text-slate-600 text-base sm:text-lg md:text-xl max-w-3xl mx-auto font-medium leading-relaxed mb-12">
          প্রিমিয়াম জার্সি ডিজাইনের জগতে আপনাকে স্বাগতম। ভ্রমণপ্রেমী, ট্যুর গ্রুপ, ক্লাব, ব্র্যান্ড, কর্পোরেট, ইভেন্ট, ই-স্পোর্টস, শিক্ষা প্রতিষ্ঠানের জন্য এক্সক্লুসিভ এবং সম্পূর্ণ কাস্টমাইজযোগ্য জার্সি ডিজাইন—এখন এক প্লাটফর্মেই। আপনার আইডিয়া অনুযায়ী সম্পূর্ণ নতুন জার্সি ডিজাইন করাতে চাইলে হোয়াটসঅ্যাপে যোগাযোগ করুন।
        </p>
        
        {/* কল টু একশন বাটন - হেভি ডার্ক শ্যাডো ইফেক্ট সহ */}
        <Link 
          to="/designs" 
          className="inline-flex items-center gap-2.5 bg-slate-900 hover:bg-blue-600 text-white px-9 py-4 rounded-2xl font-bold text-base sm:text-lg shadow-[0_25px_50px_rgba(15,23,42,0.25)] hover:shadow-[0_25px_50px_rgba(37,99,235,0.35)] transition-all duration-300 transform hover:-translate-y-1 group"
        >
          <span>ডিজাইনগুলো দেখুন</span>
          <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </Link>
      </div>
    </section>
  );
};

export default Hero;
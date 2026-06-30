import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const DesignCard = ({ id, title, description, price, imageUrls, imageUrl }) => {
  const images = imageUrls && imageUrls.length > 0 ? imageUrls : [imageUrl];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalIdx, setModalIdx] = useState(0);

  const nextImage = (e) => {
    e.preventDefault();
    setCurrentIdx((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const prevImage = (e) => {
    e.preventDefault();
    setCurrentIdx((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const openModal = () => {
    setModalIdx(currentIdx);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(8,112,244,0.07)] transition-all duration-500 border border-slate-100 flex flex-col group transform sm:hover:-translate-y-1">
        
        {/* স্কয়ার ইমেজ ফ্রেম */}
        <div 
          onClick={openModal}
          className="relative w-full aspect-square bg-slate-50 rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer border border-slate-100/50"
        >
          <img 
            src={images[currentIdx] || 'https://placehold.co/1080x1080?text=No+Image'} 
            alt={title} 
            className="w-full h-full object-contain p-2 sm:p-4 group-hover:scale-105 transition-transform duration-500" 
          />

          {/* ইউনিক ব্যাজ */}
          <span className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-slate-900/90 text-white font-mono font-bold text-[9px] sm:text-[11px] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded sm:rounded-lg backdrop-blur-sm z-10">
            #{id}
          </span>

          {/* স্লাইডার কন্ট্রোল বাটন */}
          {images.length > 1 && (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); prevImage(e); }}
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 w-8 h-8 items-center justify-center rounded-xl shadow-md opacity-0 group-hover:opacity-100 transition duration-300 text-xs font-bold"
              >
                ❮
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); nextImage(e); }}
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 w-8 h-8 items-center justify-center rounded-xl shadow-md opacity-0 group-hover:opacity-100 transition duration-300 text-xs font-bold"
              >
                ❯
              </button>
            </>
          )}
        </div>
        
        {/* মেটা কন্টেন্ট */}
        <div className="pt-3 sm:pt-5 pb-1 sm:pb-2 px-0 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-[19px] font-bold text-slate-900 tracking-tight mb-1 group-hover:text-blue-600 transition leading-snug line-clamp-2">
              {title}
            </h3>
            {/* ডেসক্রিপশন এখন মোবাইলেও শো করবে, তবে সাইজ ছোট থাকবে */}
            <p className="text-slate-500 text-[11px] sm:text-[14px] leading-snug sm:leading-relaxed mb-3 sm:mb-6 h-8 sm:h-10 overflow-hidden line-clamp-2">
              {description}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2.5 sm:pt-4 border-t border-slate-100 mt-auto gap-2 sm:gap-0">
            <div className="flex flex-col">
              <span className="hidden sm:block text-[11px] font-bold text-slate-400 uppercase tracking-wider">মূল্য</span>
              <span className="text-base sm:text-[22px] font-black text-slate-900 leading-none">BDT {price}</span>
            </div>
            
            <Link 
              to={`/checkout/${id}`} 
              className="w-full sm:w-auto text-center bg-blue-600 hover:bg-slate-900 text-white font-bold px-3 py-2 sm:px-6 sm:py-3 rounded-xl transition duration-300 shadow-sm sm:shadow-md shadow-blue-600/5 text-xs sm:text-sm"
            >
              কিনুন
            </Link>
          </div>
        </div>
      </div>

      {/* প্রিমিয়াম ব্লার জুম মোডাল (Swap ফিক্স করা হয়েছে) */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center p-4 backdrop-blur-md"
          onClick={() => setIsModalOpen(false)}
        >
          <button onClick={() => setIsModalOpen(false)} className="absolute top-4 sm:top-6 right-4 sm:right-6 text-white/70 hover:text-white bg-white/5 p-2 sm:p-3 rounded-full text-lg sm:text-xl z-[110] transition">✕</button>

          <div className="relative max-w-3xl w-full h-[70vh] sm:h-[75vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img src={images[modalIdx]} alt={title} className="max-w-full max-h-full object-contain rounded-xl sm:rounded-2xl select-none" />

            {images.length > 1 && (
              <>
                <button onClick={() => setModalIdx(prev => prev === 0 ? images.length - 1 : prev - 1)} className="absolute left-0 sm:left-2 bg-white/10 hover:bg-white/20 text-white w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full sm:rounded-2xl text-lg sm:text-xl transition">❮</button>
                <button onClick={() => setModalIdx(prev => prev === images.length - 1 ? 0 : prev + 1)} className="absolute right-0 sm:right-2 bg-white/10 hover:bg-white/20 text-white w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-full sm:rounded-2xl text-lg sm:text-xl transition">❯</button>
                <div className="absolute bottom-[-30px] sm:bottom-[-40px] left-1/2 -translate-x-1/2 text-white/60 text-[10px] sm:text-xs font-bold font-mono bg-white/5 px-3 py-1 rounded-full">{modalIdx + 1} / {images.length}</div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default DesignCard;
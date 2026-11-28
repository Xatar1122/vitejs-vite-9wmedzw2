import React from 'react';

export default function ImageModal({ imageModal, setImageModal }) {
    return (
        <>
            {imageModal.isOpen && (
                <div className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[110] flex items-center justify-center p-4 transition-opacity" onClick={() => setImageModal({ isOpen: false, images: [], currentIndex: 0, productName: '' })}>
                    <div className="w-full max-w-4xl relative flex flex-col items-center" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setImageModal({ isOpen: false, images: [], currentIndex: 0, productName: '' })} className="absolute -top-12 right-0 text-white/70 hover:text-white hover:bg-white/10 transition rounded-full w-10 h-10 flex items-center justify-center z-50">
                            <i className="fa-solid fa-xmark text-2xl"></i>
                        </button>
                        
                        <h3 className="font-bold text-white text-lg mb-4 drop-shadow-md text-center bg-black/50 px-4 py-1.5 rounded-full backdrop-blur-md">{imageModal.productName}</h3>
                        
                        <div className="relative w-full flex items-center justify-center h-[60vh] sm:h-[70vh]">
                            {imageModal.images.length > 1 && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setImageModal({...imageModal, currentIndex: (imageModal.currentIndex - 1 + imageModal.images.length) % imageModal.images.length}) }} 
                                    className="absolute left-2 md:-left-12 bg-white/10 text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/30 backdrop-blur-md transition z-10 border border-white/20"
                                >
                                    <i className="fa-solid fa-chevron-left text-xl"></i>
                                </button>
                            )}
                            
                            <img src={imageModal.images[imageModal.currentIndex]} alt={imageModal.productName} className="max-h-full max-w-full object-contain mx-auto rounded-xl drop-shadow-2xl transition-all duration-300" />
                            
                            {imageModal.images.length > 1 && (
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setImageModal({...imageModal, currentIndex: (imageModal.currentIndex + 1) % imageModal.images.length}) }} 
                                    className="absolute right-2 md:-right-12 bg-white/10 text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-white/30 backdrop-blur-md transition z-10 border border-white/20"
                                >
                                    <i className="fa-solid fa-chevron-right text-xl"></i>
                                </button>
                            )}
                        </div>

                        {imageModal.images.length > 1 && (
                            <div className="flex gap-3 mt-6 overflow-x-auto max-w-full pb-2 no-scrollbar px-4 justify-center">
                                {imageModal.images.map((img, idx) => (
                                    <img 
                                        key={idx} 
                                        src={img} 
                                        onClick={() => setImageModal({...imageModal, currentIndex: idx})}
                                        className={`w-16 h-16 md:w-20 md:h-20 object-cover rounded-xl cursor-pointer border-2 transition-all duration-300 ${idx === imageModal.currentIndex ? 'border-blue-500 scale-110 shadow-[0_0_15px_rgba(59,130,246,0.5)] opacity-100' : 'border-transparent opacity-40 hover:opacity-100'}`} 
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}

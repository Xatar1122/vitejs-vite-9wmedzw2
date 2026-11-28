import React from 'react';

export default function SizeModal({ sizeModal, setSizeModal, addToCart }) {
    return (
        <>
            {sizeModal.isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center transform transition-all relative animate-toast-center">
                        <button onClick={() => setSizeModal({isOpen: false, product: null, selectedSize: ''})} className="absolute top-4 right-4 text-gray-400 hover:text-red-500 hover:bg-red-50 w-8 h-8 rounded-full flex justify-center items-center transition">
                            <i className="fa-solid fa-xmark text-lg"></i>
                        </button>
                        
                        <div className="mb-5 mt-2">
                            <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
                                <i className="fa-solid fa-ruler-combined text-2xl text-blue-600"></i>
                            </div>
                            <h2 className="text-xl font-bold text-gray-800 mb-1.5">سایز هەڵبژێرە</h2>
                            <p className="text-xs text-gray-500 font-medium truncate px-4">{sizeModal.product?.name}</p>
                        </div>
                        
                        <div className="flex flex-wrap justify-center gap-3 mb-6 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                            {sizeModal.product?.sizes.split(/[,،.\-]+/).map(s => s.trim()).filter(s => s).map(size => (
                                <button 
                                    key={size}
                                    onClick={() => setSizeModal({...sizeModal, selectedSize: size})}
                                    className={`min-w-[50px] h-12 px-4 rounded-xl font-bold border-2 transition-all flex items-center justify-center ${sizeModal.selectedSize === size ? 'border-blue-600 bg-blue-600 text-white shadow-md scale-105' : 'border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-white bg-white shadow-sm'}`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>

                        <button 
                            onClick={() => addToCart(sizeModal.product, sizeModal.selectedSize)}
                            disabled={!sizeModal.selectedSize}
                            className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-bold hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg flex justify-center items-center gap-2"
                        >
                            <i className="fa-solid fa-cart-plus"></i>
                            خستنە سەبەتە
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

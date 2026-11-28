import React from 'react';

export default function CartModal({
    isCartOpen,
    setIsCartOpen,
    cart,
    removeFromCart,
    getFinalPrice,
    cartTotal,
    deliveryFee,
    grandTotal,
    openCheckout,
    uniqueVendorsCount = 1,
    baseDeliveryFee = 0,
    cartByVendor = []
}) {
    const groups = cartByVendor.length > 0
        ? cartByVendor
        : (cart.length > 0 ? [{ vendorId: 'default', vendorName: 'دوکان', vendorLogo: '', items: cart, delivery: deliveryFee }] : []);

    return (
        <>
            {isCartOpen && (
                <>
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 transition-opacity" onClick={() => setIsCartOpen(false)}></div>

                    <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-gray-50 shadow-2xl z-50 flex flex-col animate-slide-right overflow-hidden border-l border-gray-200">
                        <div className="p-4 sm:p-5 border-b border-gray-200 flex justify-between items-center bg-white shadow-sm relative z-10">
                            <h2 className="font-bold text-lg flex items-center gap-2 text-gray-800">
                                <div className="bg-blue-100 text-blue-600 w-8 h-8 rounded-lg flex justify-center items-center">
                                    <i className="fa-solid fa-cart-shopping"></i>
                                </div>
                                سەبەتەی کڕین
                                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full font-bold">
                                    {cart.reduce((t, i) => t + i.quantity, 0)}
                                </span>
                            </h2>
                            <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-red-500 hover:bg-red-50 w-8 h-8 flex justify-center items-center rounded-full transition">
                                <i className="fa-solid fa-xmark text-xl"></i>
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                            {cart.length === 0 ? (
                                <div className="text-center flex flex-col items-center justify-center h-full text-gray-400">
                                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-gray-100">
                                        <i className="fa-solid fa-cart-arrow-down text-5xl text-gray-200"></i>
                                    </div>
                                    <p className="font-bold text-gray-500">سەبەتەکەت بەتاڵە</p>
                                    <button onClick={() => setIsCartOpen(false)} className="mt-4 text-blue-600 font-bold bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition">
                                        گەڕانەوە بۆ فرۆشگا
                                    </button>
                                </div>
                            ) : (
                                <>
                                    {/* ئاگادارکردنەوەی کڕین لە چەند دوکانێکی جیاواز */}
                                    {uniqueVendorsCount > 1 && (
                                        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3.5 text-xs leading-relaxed shadow-sm">
                                            <div className="flex items-start gap-2.5">
                                                <i className="fa-solid fa-truck-fast text-amber-600 text-base mt-0.5 shrink-0"></i>
                                                <div>
                                                    <p className="font-extrabold text-amber-950 mb-1">
                                                        ئاگاداری! لە {uniqueVendorsCount} دوکانی جیاواز کاڵات هەڵبژاردووە
                                                    </p>
                                                    <p className="font-medium">
                                                        چونکە کاڵاکانت هی <strong>{uniqueVendorsCount} دوکانی جیاوازن</strong> و هەر دوکانێک بە جیا بۆت دەنێرێت، پێویستە{' '}
                                                        <strong>{uniqueVendorsCount} جار</strong> کرێی گەیاندن بدەیت (
                                                        <span dir="ltr" className="font-bold">
                                                            {uniqueVendorsCount} × {Number(baseDeliveryFee).toLocaleString()} = {Number(deliveryFee).toLocaleString()}
                                                        </span>{' '}
                                                        دینار).
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* ڕیزکردنی کاڵاکان بە جیاکراوەیی بۆ هەر دوکانێک */}
                                    {groups.map(group => (
                                        <div key={group.vendorId} className="space-y-2.5">
                                            <div className="flex items-center justify-between px-2">
                                                <div className="flex items-center gap-2 overflow-hidden">
                                                    {group.vendorLogo ? (
                                                        <img src={group.vendorLogo} alt="" className="w-6 h-6 rounded-lg object-cover border border-gray-200 bg-white shrink-0" />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-[11px] shrink-0">
                                                            <i className="fa-solid fa-store"></i>
                                                        </div>
                                                    )}
                                                    <span className="text-xs font-extrabold text-gray-700 truncate">{group.vendorName}</span>
                                                </div>
                                                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-lg whitespace-nowrap">
                                                    گەیاندن: {Number(group.delivery).toLocaleString()} د.ع
                                                </span>
                                            </div>

                                            {group.items.map(item => (
                                                <div key={item.cartItemId || item.id} className="flex items-center gap-3 sm:gap-4 bg-white p-3 sm:p-4 border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition group">
                                                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-50 rounded-xl shrink-0 overflow-hidden border border-gray-100 flex items-center justify-center">
                                                        {item.image_url ? (
                                                            <img src={item.image_url.split(',')[0]} className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
                                                        ) : (
                                                            <i className="fa-solid fa-image text-gray-300 text-2xl"></i>
                                                        )}
                                                    </div>

                                                    <div className="flex-1 overflow-hidden">
                                                        <p className="font-bold text-sm text-gray-800 truncate mb-1">{item.name || 'بێ ناو'}</p>

                                                        {item.selectedSize && (
                                                            <p className="text-xs bg-gray-100 text-gray-600 inline-block px-2 py-0.5 rounded-md font-bold mb-1 border border-gray-200">
                                                                سایز: {item.selectedSize}
                                                            </p>
                                                        )}

                                                        <div className="flex items-center justify-between mt-1">
                                                            <p className="text-blue-600 text-sm font-bold">
                                                                {Number(getFinalPrice(item.price, item.discount)).toLocaleString()} <span className="text-[10px]">د.ع</span>
                                                                <span className="text-gray-400 text-xs mx-1.5 font-normal px-1.5 py-0.5 bg-gray-50 rounded-md">x {item.quantity}</span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <button onClick={() => removeFromCart(item.cartItemId || item.id)} className="text-red-400 w-10 h-10 flex items-center justify-center bg-red-50/50 hover:bg-red-100 hover:text-red-600 rounded-xl transition shrink-0 border border-transparent hover:border-red-200">
                                                        <i className="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </>
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="border-t border-gray-200 p-4 sm:p-5 bg-white shadow-[0_-10px_20px_rgba(0,0,0,0.03)] relative z-10">
                                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 mb-4 space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 font-bold">نرخی کاڵاکان:</span>
                                        <span className="text-gray-700 font-bold">{Number(cartTotal).toLocaleString()} دینار</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm border-b border-gray-200 pb-2">
                                        <span className="text-gray-500 font-bold">
                                            کرێی گەیاندن {uniqueVendorsCount > 1 ? `(${uniqueVendorsCount} دوکان)` : ''}:
                                        </span>
                                        <span className="text-red-500 font-bold">+ {Number(deliveryFee).toLocaleString()} دینار</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-1">
                                        <span className="font-bold text-gray-800 text-sm">کۆی گشتی:</span>
                                        <span className="text-blue-600 font-bold text-xl">{Number(grandTotal).toLocaleString()} <span className="text-xs text-gray-500">دینار</span></span>
                                    </div>
                                </div>
                                <button onClick={openCheckout} className="w-full bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-200 flex items-center justify-center gap-2">
                                    <i className="fa-solid fa-credit-card"></i> پارەدان و تەواوکردن
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </>
    );
}
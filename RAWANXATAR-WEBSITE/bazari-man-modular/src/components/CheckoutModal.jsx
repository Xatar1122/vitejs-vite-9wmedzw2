import React from 'react';

export default function CheckoutModal({
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    cartTotal = 0,
    deliveryFee = 0,
    grandTotal,
    uniqueVendorsCount = 1,
    baseDeliveryFee = 0,
    cartByVendor = [],
    checkoutForm,
    setCheckoutForm,
    handleCheckout
}) {
    return (
        <>
            {isCheckoutOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 sm:p-8 animate-toast-center relative">
                        <div className="absolute top-0 right-0 w-full h-2 bg-gradient-to-r from-blue-500 to-green-500"></div>
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-5 text-center mt-2">زانیاری گەیاندن</h2>

                        <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-4 mb-4 space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-blue-800">
                                    کڕینی {cart.reduce((t, i) => t + i.quantity, 0)} کاڵا {uniqueVendorsCount > 1 ? `(لە ${uniqueVendorsCount} دوکان)` : ''}
                                </span>
                                <span className="text-lg font-bold text-blue-600">
                                    {Number(grandTotal).toLocaleString()} <span className="text-xs">د.ع</span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-xs text-blue-700/80 pt-1.5 border-t border-blue-200/60 font-medium">
                                <span>کاڵاکان: {Number(cartTotal).toLocaleString()} د.ع</span>
                                <span>
                                    گەیاندن: {Number(deliveryFee).toLocaleString()} د.ع
                                    {uniqueVendorsCount > 1 ? ` (${uniqueVendorsCount} × ${Number(baseDeliveryFee).toLocaleString()})` : ''}
                                </span>
                            </div>
                        </div>

                        {uniqueVendorsCount > 1 && (
                            <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3.5 mb-5 text-xs leading-relaxed">
                                <div className="flex items-start gap-2.5">
                                    <i className="fa-solid fa-triangle-exclamation text-amber-600 text-base mt-0.5 shrink-0"></i>
                                    <div>
                                        <p className="font-extrabold text-amber-950 mb-1">
                                            ئاگاداری کرێی گەیاندن ({uniqueVendorsCount} دوکانی جیاواز)
                                        </p>
                                        <p className="font-medium">
                                            پێویستە <strong>{uniqueVendorsCount} جار</strong> کرێی گەیاندن بدەیت، چونکە هەر دوکانێک داواکارییەکەی بە جیا دەنێرێت:
                                        </p>
                                    </div>
                                </div>

                                {cartByVendor.length > 0 && (
                                    <div className="mt-2.5 pt-2 border-t border-amber-200/80 space-y-1.5">
                                        {cartByVendor.map(group => (
                                            <div key={group.vendorId} className="flex items-center justify-between text-[11px] bg-white/80 px-2.5 py-1.5 rounded-xl border border-amber-200/60">
                                                <span className="font-bold text-gray-800 truncate">
                                                    <i className="fa-solid fa-store text-amber-600 ml-1.5"></i>
                                                    {group.vendorName} ({group.items.reduce((s, i) => s + i.quantity, 0)} دانە)
                                                </span>
                                                <span className="font-bold text-amber-800 whitespace-nowrap">
                                                    + {Number(group.delivery).toLocaleString()} د.ع گەیاندن
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        <form onSubmit={handleCheckout} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">ناوی سیانی</label>
                                <div className="relative">
                                    <i className="fa-solid fa-user absolute right-4 top-4 text-gray-400"></i>
                                    <input required type="text" value={checkoutForm.name} onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })} className="w-full p-3.5 pr-11 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="ناوی خۆت بنووسە" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">ناونیشانی تەواو</label>
                                <div className="relative">
                                    <i className="fa-solid fa-location-dot absolute right-4 top-4 text-gray-400"></i>
                                    <input required type="text" value={checkoutForm.address} onChange={e => setCheckoutForm({ ...checkoutForm, address: e.target.value })} className="w-full p-3.5 pr-11 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="شار، گەڕەک، کۆڵان" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">ژمارەی تەلەفۆن</label>
                                <div className="relative">
                                    <i className="fa-solid fa-phone absolute right-4 top-4 text-gray-400"></i>
                                    <input required type="tel" value={checkoutForm.phone} onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })} className="w-full p-3.5 pr-11 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="0750 XXX XXXX" />
                                </div>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button type="submit" className="flex-1 bg-green-600 text-white py-3.5 rounded-xl font-bold hover:bg-green-700 transition shadow-lg shadow-green-200">
                                    جێبەجێکردن
                                </button>
                                <button type="button" onClick={() => setIsCheckoutOpen(false)} className="px-6 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition">
                                    پاشگەزبوونەوە
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
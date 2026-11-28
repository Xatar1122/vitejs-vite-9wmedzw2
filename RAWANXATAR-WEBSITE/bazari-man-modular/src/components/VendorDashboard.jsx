import React from 'react';
import ChatView from './ChatView';
import VendorStoryManager from './VendorStoryManager';

export default function VendorDashboard({ app }) {
  const { supabaseDb, categories, getVendorSubscriptionInfo, isVendorActive, getVendorRentFee, role, setRole, currentUser, setCurrentUser, cart, setCart, wishlist, setWishlist, adminSettings, setAdminSettings, reviews, setReviews, messages, setMessages, activeChat, setActiveChat, newMessage, setNewMessage, chatEndRef, products, setProducts, vendorProfiles, setVendorProfiles, customerProfiles, setCustomerProfiles, notifications, setNotifications, allOrders, setAllOrders, loading, setLoading, uploadingImage, setUploadingImage, authMode, setAuthMode, authType, setAuthType, authForm, setAuthForm, activeTab, setActiveTab, activeVendorFilter, setActiveVendorFilter, searchQuery, setSearchQuery, adminVendorSearch, setAdminVendorSearch, adminCustomerSearch, setAdminCustomerSearch, isCartOpen, setIsCartOpen, isCheckoutOpen, setIsCheckoutOpen, sizeModal, setSizeModal, imageModal, setImageModal, reviewModal, setReviewModal, newReview, setNewReview, vendorTab, setVendorTab, customerTab, setCustomerTab, adminTab, setAdminTab, newProduct, setNewProduct, editingProduct, setEditingProduct, checkoutForm, setCheckoutForm, customerProfileForm, setCustomerProfileForm, showToast, setShowToast, toastMessage, setToastMessage, isInitialNotifLoad, prevNotifCountRef, lastViewedNotifCount, setLastViewedNotifCount, hasProcessedSharedLink, setHasProcessedSharedLink, getFinalPrice, fetchMessages, fetchData, getVendorRating, getProductRating, handleRegister, handleLogin, logout, handleBuyClick, toggleWishlist, handleShare, addToCart, removeFromCart, cartTotal, deliveryFee, grandTotal, openCheckout, handleCheckout, uploadImageToStorage, handleProductImageUpload, removeProductImage, handleLogoUpload, handleAddProduct, handleUpdateProduct, handleDeleteProduct, handleProfileUpdate, handleCustomerProfileUpdate, updateStoreName, handleUpdateOrderStatus, submitReview, toggleVendorApproval, startChatWithVendor, sendMessage, totalRevenue, totalItemsSold, productSales, myNotifs, myProducts, topSelling, categoryProducts, searchedProducts, displayedProducts, vendorsInCurrentCategory, chatContacts, myTotalOrdersCount, unreadOrdersCount, unreadMessagesCount } = app;

  const handleWhatsAppConfirm = (customer, notif, totalPrice, qty, phoneOverride = '') => {
    const rawPhone = phoneOverride || customer?.phone;
    if (!rawPhone) return;
    let digits = String(rawPhone).replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('9640')) digits = '964' + digits.slice(4); // 👈 ئەم دێڕە زیاد بکە
    if (digits.startsWith('0')) digits = '964' + digits.slice(1);
    else if (digits.length === 10 && digits.startsWith('7')) digits = '964' + digits;

    const storeName = vendorProfiles[currentUser.id]?.name || 'بازاڕی من';
    const delivery = adminSettings.deliveryFee || 0;
    const grand = totalPrice > 0 ? totalPrice + delivery : 0;

    const msg = [
        `سڵاو بەڕێز ${customer.name || ''} 🌹`,
        `ئێمە لە دوکانی *${storeName}* پەیوەندیت پێوە دەکەین بۆ دڵنیابوونەوە لە داواکارییەکەت:`,
        ``,
        `📦 کاڵا: ${notif.product_name || 'کاڵا'} (${qty} دانە)`,
        grand > 0 ? `💰 کۆی گشتی بە گەیاندنەوە: ${grand.toLocaleString()} دینار` : '',
        `📍 ناونیشان: ${customer.address || 'دیاری نەکراوە'}`,
        ``,
        `تکایە پشتڕاستی بکەرەوە تا بە زووترین کات کاڵاکەت بۆ بنێرین.`
    ].filter(Boolean).join('\n');

    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(msg)}`, '_blank');
};

const handlePrintInvoice = (customer, notif, product, qty, totalPrice) => {
    const store = vendorProfiles[currentUser.id] || {};
    const storeName = store.name || 'بازاڕی من';
    const delivery = adminSettings.deliveryFee || 0;
    const unitPrice = product ? getFinalPrice(product.price, product.discount) : 0;
    const grand = totalPrice > 0 ? totalPrice + delivery : 0;
    const invoiceNo = notif.id ? String(notif.id).slice(0, 8).toUpperCase() : String(Date.now()).slice(-6);
    const orderDate = new Date(notif.created_at).toLocaleString('ku-IQ');

    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) {
        alert('تکایە ڕێگە بە کردنەوەی پەنجەرەی نوێ (Pop-up) بدە لە وێبگەڕەکەت.');
        return;
    }

    printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="ku" dir="rtl">
        <head>
            <meta charset="UTF-8" />
            <title>پسووڵەی کڕین #${invoiceNo}</title>
            <style>
                * { box-sizing: border-box; font-family: Tahoma, Arial, sans-serif; }
                body { margin: 0; padding: 24px; background: #f3f4f6; color: #111827; }
                .invoice { max-width: 700px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 32px; border: 1px solid #e5e7eb; }
                .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f3f4f6; padding-bottom: 20px; margin-bottom: 24px; }
                .store { display: flex; align-items: center; gap: 14px; }
                .store img { width: 58px; height: 58px; border-radius: 12px; object-fit: cover; border: 1px solid #e5e7eb; }
                .store h1 { margin: 0; font-size: 22px; color: #1d4ed8; }
                .store p { margin: 4px 0 0; font-size: 12px; color: #6b7280; }
                .meta { text-align: left; font-size: 12px; color: #4b5563; line-height: 1.8; }
                .meta strong { color: #111827; font-size: 14px; }
                .box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 12px; padding: 16px; margin-bottom: 24px; }
                .box h3 { margin: 0 0 10px; font-size: 14px; color: #1d4ed8; }
                .box p { margin: 6px 0; font-size: 13px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
                th { background: #1f2937; color: #fff; padding: 12px; text-align: right; font-size: 13px; }
                td { padding: 12px; border-bottom: 1px solid #e5e7eb; font-size: 13px; }
                .totals { width: 280px; margin-right: auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; }
                .totals-row { display: flex; justify-content: space-between; padding: 10px 14px; font-size: 13px; border-bottom: 1px solid #e5e7eb; }
                .totals-row.grand { background: #eff6ff; color: #1d4ed8; font-weight: bold; font-size: 15px; border-bottom: none; }
                .note { margin-top: 24px; padding-top: 16px; border-top: 1px dashed #d1d5db; text-align: center; font-size: 12px; color: #6b7280; }
                .print-btn { display: block; margin: 20px auto 0; background: #2563eb; color: #fff; border: none; padding: 12px 28px; border-radius: 10px; font-size: 14px; font-weight: bold; cursor: pointer; }
                @media print {
                    body { background: #fff; padding: 0; }
                    .invoice { border: none; padding: 0; }
                    .print-btn { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="invoice">
                <div class="header">
                    <div class="store">
                        ${store.logo_url ? `<img src="${store.logo_url}" alt="logo" />` : ''}
                        <div>
                            <h1>${storeName}</h1>
                            <p>پسووڵەی فەرمی کڕین و گەیاندن</p>
                        </div>
                    </div>
                    <div class="meta">
                        <div><strong>ژمارەی پسووڵە: #${invoiceNo}</strong></div>
                        <div>بەروار: ${orderDate}</div>
                    </div>
                </div>

                <div class="box">
                    <h3>زانیاری کڕیار و ناونیشانی گەیاندن</h3>
                    <p><strong>ناوی کڕیار:</strong> ${customer?.name || 'نەناسراو'}</p>
                    <p><strong>ژمارەی مۆبایل:</strong> <span dir="ltr">${customer?.phone || 'نییە'}</span></p>
                    <p><strong>ناونیشان:</strong> ${customer?.address || 'دیاری نەکراوە'}</p>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>ناوی کاڵا</th>
                            <th>ژمارە</th>
                            <th>نرخی تاک</th>
                            <th>کۆی نرخ</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><strong>${notif.product_name || 'کاڵا'}</strong><br/><small style="color:#6b7280">${notif.message || ''}</small></td>
                            <td>${qty}</td>
                            <td>${unitPrice > 0 ? Number(unitPrice).toLocaleString() + ' د.ع' : '-'}</td>
                            <td><strong>${totalPrice > 0 ? Number(totalPrice).toLocaleString() + ' د.ع' : '-'}</strong></td>
                        </tr>
                    </tbody>
                </table>

                <div class="totals">
                    <div class="totals-row">
                        <span>نرخی کاڵا:</span>
                        <span>${totalPrice > 0 ? Number(totalPrice).toLocaleString() + ' د.ع' : 'بەردەست نییە'}</span>
                    </div>
                    <div class="totals-row">
                        <span>کرێی گەیاندن:</span>
                        <span>${Number(delivery).toLocaleString()} د.ع</span>
                    </div>
                    <div class="totals-row grand">
                        <span>بڕی پارەی داواکراو:</span>
                        <span>${grand > 0 ? Number(grand).toLocaleString() + ' د.ع' : 'دیاری نەکراوە'}</span>
                    </div>
                </div>

                <div class="note">
                    سوپاس بۆ کڕینەکەت لە ${storeName} — تکایە لە کاتی وەرگرتنی کاڵادا دڵنیابە لە سەلامەتی کاڵاکە.
                </div>

                <button class="print-btn" onclick="window.print()">چاپکردن / پاشەکەوتکردن وەک PDF</button>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 400);
}; 

const myVendorProfile = vendorProfiles[currentUser?.id];
const subInfo = typeof getVendorSubscriptionInfo === 'function'
    ? getVendorSubscriptionInfo(myVendorProfile)
    : { isActive: !!myVendorProfile?.is_approved, status: myVendorProfile?.is_approved ? 'active' : 'suspended', daysLeft: 0, expiresAt: null };

const formatAdminWhatsApp = (phone) => {
    let digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.startsWith('9640')) digits = '964' + digits.slice(4);
    if (digits.startsWith('0')) digits = '964' + digits.slice(1);
    else if (digits.length === 10 && digits.startsWith('7')) digits = '964' + digits;
    return digits;
};

const adminWaNumber = formatAdminWhatsApp(adminSettings?.adminWhatsapp);
const defaultRentFee = Number(adminSettings?.monthlyRentFee || 0);
  const myRentFee = typeof getVendorRentFee === 'function' ? getVendorRentFee(myVendorProfile) : defaultRentFee;
  const hasRentDiscount = myVendorProfile?.custom_rent_fee !== null && myVendorProfile?.custom_rent_fee !== undefined && myRentFee < defaultRentFee;
const renewWaText = encodeURIComponent(
    `سڵاو خاوەنی ماڵپەڕ، من خاوەنی دوکانی «${myVendorProfile?.name || 'دوکان'}»م لە بازاڕی من. دەمەوێت بەشداریکردنی مانگانەی دوکانەکەم نوێ بکەمەوە (کرێی مانگانە: ${Number(myRentFee).toLocaleString()} دینار).`
);

  return (

                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="w-full lg:w-72 bg-white rounded-3xl shadow-sm border border-gray-100 p-5 h-fit lg:sticky lg:top-24">
                            <div className="flex items-center gap-4 mb-6 pb-5 border-b border-gray-100">
                                <div className="relative">
                                    <div className="w-14 h-14 rounded-2xl overflow-hidden border border-gray-200 shadow-sm flex items-center justify-center bg-gray-50">
                                        {vendorProfiles[currentUser.id]?.logo_url ? (
                                            <img src={vendorProfiles[currentUser.id].logo_url} alt="logo" className="w-full h-full object-cover" />
                                        ) : (
                                            <i className="fa-solid fa-store text-2xl text-blue-500"></i>
                                        )}
                                    </div>
                                    {getVendorRating(currentUser.id) && (
                                        <span className="absolute -bottom-2 -left-2 bg-white text-yellow-500 border border-gray-100 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-0.5 z-10">
                                            {getVendorRating(currentUser.id)}<i className="fa-solid fa-star text-[8px]"></i>
                                        </span>
                                    )}
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="font-bold text-gray-800 text-lg truncate">{vendorProfiles[currentUser.id]?.name || 'دوکانی من'}</p>
                                    
                                    {subInfo.status === 'active' ? (
                                        <p className="text-xs text-green-600 font-bold flex items-center gap-1 mt-0.5">
                                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                                            چالاک ({subInfo.daysLeft} ڕۆژ ماوە)
                                        </p>
                                    ) : subInfo.status === 'expiring_soon' ? (
                                        <p className="text-xs text-amber-600 font-bold flex items-center gap-1 mt-0.5">
                                            <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-ping"></span>
                                            {subInfo.daysLeft} ڕۆژ ماوە (نزیکە!)
                                        </p>
                                    ) : (
                                        <p className="text-xs text-red-500 font-bold flex items-center gap-1 mt-0.5">
                                            <i className="fa-solid fa-lock text-[10px]"></i>
                                            {subInfo.status === 'expired' ? 'بەشداریکردن بەسەرچووە' : 'ڕاگیراوە'}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-2 pb-2 lg:pb-0 no-scrollbar">
                                {[
                                    { id: 'analytics', name: 'ئامارەکان', icon: 'fa-chart-pie' },
                                    { id: 'dashboard', name: 'کاڵاکانم', icon: 'fa-box' },
                                    { id: 'addProduct', name: 'زیادکردنی کاڵا', icon: 'fa-plus' },
                                    { id: 'stories', name: 'ستۆرییەکان', icon: 'fa-circle-play' },
                                    { id: 'orders', name: 'داواکارییەکان', icon: 'fa-bell', badge: unreadOrdersCount },
                                    { id: 'chats', name: 'نامەکان', icon: 'fa-comments', badge: unreadMessagesCount },
                                    { id: 'settings', name: 'ڕێکخستن', icon: 'fa-gear' }
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => {
                                            setVendorTab(tab.id);
                                            setEditingProduct(null); 
                                            if (tab.id === 'orders' && currentUser?.id && !loading) {
                                                const currentNotifs = notifications.filter(n => n.vendor_id === currentUser.id).length;
                                                setLastViewedNotifCount(currentNotifs);
                                                localStorage.setItem(`lastViewedNotifCount_${currentUser.id}`, currentNotifs);
                                            }
                                            
                                            if (tab.id === 'chats') {
                                                if (currentUser) {
                                                    setMessages(prev => prev.map(m => m.receiver_id === currentUser.id ? { ...m, is_read: true } : m));
                                                    supabaseDb.from('messages').update({ is_read: true }).eq('receiver_id', currentUser.id).eq('is_read', false).then(()=>{});
                                                }
                                            }
                                        }}
                                        className={`relative flex-shrink-0 lg:w-full flex items-center justify-between px-5 py-3 rounded-2xl transition font-bold text-sm border border-transparent ${vendorTab === tab.id ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-gray-600 hover:bg-gray-50 border-gray-50'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <i className={`fa-solid ${tab.icon} w-5 text-lg text-center ${vendorTab === tab.id ? 'text-white' : 'text-gray-400'}`}></i>
                                            {tab.name}
                                        </div>
                                        {tab.badge > 0 && (
                                            <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                                                {tab.badge}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-4 sm:p-6 min-h-[500px]">
                            
                            {/* شریتی دۆخی بەشداریکردنی مانگانە و نوێکردنەوە */}
                            <div className={`p-4 sm:p-5 rounded-2xl mb-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm animate-toast-center ${
                                subInfo.status === 'active'
                                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                                    : subInfo.status === 'expiring_soon'
                                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                                        : 'bg-red-50 border-red-200 text-red-700'
                            }`}>
                                <div className="flex items-start sm:items-center gap-3.5">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-xl ${
                                        subInfo.status === 'active'
                                            ? 'bg-emerald-100 text-emerald-600'
                                            : subInfo.status === 'expiring_soon'
                                                ? 'bg-amber-100 text-amber-600'
                                                : 'bg-red-100 text-red-600'
                                    }`}>
                                        <i className={`fa-solid ${
                                            subInfo.status === 'active'
                                                ? 'fa-circle-check'
                                                : subInfo.status === 'expiring_soon'
                                                    ? 'fa-clock'
                                                    : 'fa-triangle-exclamation'
                                        }`}></i>
                                    </div>

                                    <div>
                                        <p className="font-bold text-sm sm:text-base">
                                            {subInfo.status === 'active'
                                                ? `بەشداریکردنی دوکانەکەت چالاکە (${subInfo.daysLeft} ڕۆژ ماوە)`
                                                : subInfo.status === 'expiring_soon'
                                                    ? `ئاگاداری! تەنها ${subInfo.daysLeft} ڕۆژت ماوە تا کرێی مانگانە تەواو بێت`
                                                    : subInfo.status === 'expired'
                                                        ? 'ماوەی بەشداریکردنی مانگانەی دوکانەکەت بەسەرچووە!'
                                                        : 'دوکانەکەت هێشتا چالاک نەکراوە یان ڕاگیراوە!'}
                                        </p>
                                        <p className="text-xs mt-1 opacity-85 font-medium leading-relaxed">
                                            {subInfo.isActive ? (
                                                <>
                                                    بەرواری کۆتاییهاتن: <strong>{subInfo.expiresAt ? new Date(subInfo.expiresAt).toLocaleDateString('ku-IQ') : '-'}</strong>
                                                    {' • '}
                                                </>
                                            ) : (
                                                <>
                                                    لەم ماوەیەدا دوکان و کاڵاکانت لای کڕیاران شاردراونەتەوە و ناتوانیت کاڵای نوێ زیاد بکەیت.{' '}
                                                </>
                                            )}
                                            کرێی مانگانە:{' '}
                                            {hasRentDiscount ? (
                                                <>
                                                    <span className="line-through opacity-60 ml-1">{defaultRentFee.toLocaleString()}</span>
                                                    <strong>{myRentFee === 0 ? 'بێبەرامبەر' : `${myRentFee.toLocaleString()} د.ع`}</strong>
                                                    <span className="mr-1.5 bg-purple-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">داشکاندنی تایبەت بۆ تۆ</span>
                                                </>
                                            ) : (
                                                <strong>{myRentFee === 0 ? 'بێبەرامبەر' : `${myRentFee.toLocaleString()} د.ع`}</strong>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {adminWaNumber && (
                                    <a
                                        href={`https://wa.me/${adminWaNumber}?text=${renewWaText}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition shadow-sm whitespace-nowrap shrink-0 ${
                                            subInfo.isActive
                                                ? 'bg-white text-emerald-700 border border-emerald-300 hover:bg-emerald-600 hover:text-white'
                                                : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-200'
                                        }`}
                                    >
                                        <i className="fa-brands fa-whatsapp text-base"></i>
                                        {subInfo.isActive ? 'درێژکردنەوە / پەیوەندی' : 'نوێکردنەوە بە واتسئەپ'}
                                    </a>
                                )}
                            </div>

                            {vendorTab === 'stories' && (
                                <VendorStoryManager
                                    supabaseDb={supabaseDb}
                                    currentUser={currentUser}
                                    vendorProducts={myProducts}
                                />
                            )}            

                            {vendorTab === 'analytics' && (
                                <div className="animate-toast-center">
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-chart-line text-blue-600"></i></div>
                                        ئامارەکانی دوکان
                                    </h2>
                                    
  
                                        
{/* بازنە گەورە نوێیەکە لێرە دادەنێین لە شوێنی هەر چوار خانە کۆنەکە */}
<div className="flex justify-center items-center py-8 mb-12 group/main cursor-pointer">
<div className="w-80 h-80 sm:w-96 sm:h-96 lg:w-[400px] lg:h-[400px] relative rounded-full overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.08)] hover:shadow-[0_15px_50px_rgba(59,130,246,0.25)] border-[5px] border-white grid grid-cols-2 grid-rows-2 transform hover:scale-[1.02] transition-all duration-500 ease-out">
        
        {/* بەشی سەرەوە ڕاست - کۆی قازانج */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 flex flex-col items-center justify-center p-4 text-white hover:opacity-90 transition">
            <i className="fa-solid fa-sack-dollar text-2xl mb-2 opacity-80"></i>
            <h3 className="text-xl sm:text-2xl font-bold truncate max-w-full px-2">{totalRevenue.toLocaleString()}</h3>
            <p className="text-xs font-bold text-blue-100 mt-1">قازانج (د.ع)</p>
        </div>

        {/* بەشی سەرەوە چەپ - فرۆشراوەکان */}
        <div className="bg-gradient-to-bl from-green-500 to-green-600 flex flex-col items-center justify-center p-4 text-white hover:opacity-90 transition">
            <i className="fa-solid fa-box-open text-2xl mb-2 opacity-80"></i>
            <h3 className="text-xl sm:text-2xl font-bold">{totalItemsSold}</h3>
            <p className="text-xs font-bold text-green-100 mt-1">فرۆشراوەکان</p>
        </div>

        {/* بەشی خوارەوە ڕاست - داواکارییەکان */}
        <div className="bg-gradient-to-tr from-purple-500 to-purple-600 flex flex-col items-center justify-center p-4 text-white hover:opacity-90 transition">
            <i className="fa-solid fa-cart-shopping text-2xl mb-2 opacity-80"></i>
            <h3 className="text-xl sm:text-2xl font-bold">{myNotifs.length}</h3>
            <p className="text-xs font-bold text-purple-100 mt-1">داواکارییەکان</p>
        </div>

        {/* بەشی خوارەوە چەپ - کاڵاکانم */}
        <div className="bg-gradient-to-tl from-orange-500 to-orange-600 flex flex-col items-center justify-center p-4 text-white hover:opacity-90 transition">
            <i className="fa-solid fa-tags text-2xl mb-2 opacity-80"></i>
            <h3 className="text-xl sm:text-2xl font-bold">{myProducts.length}</h3>
            <p className="text-xs font-bold text-orange-100 mt-1">کاڵاکانم</p>
        </div>

        {/* بازنەی ناوەڕاست لەگەڵ ئێفێکتی شەپۆل (Ping) */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-28 h-28 sm:w-32 sm:h-32 lg:w-36 lg:h-36 bg-white rounded-full shadow-[0_0_20px_rgba(0,0,0,0.1)] flex flex-col items-center justify-center z-10 border-[5px] border-white group-hover/main:shadow-[0_0_25px_rgba(59,130,246,0.25)] transition-shadow duration-500">
            {/* بازنەی جوڵاو بۆ دروستکردنی هەستی لێدانی دڵ */}
            <div className="absolute inset-0 rounded-full border-2 border-blue-400 opacity-20 animate-ping"></div>

       
            <i className="fa-solid fa-chart-pie text-3xl text-blue-500 mb-1"></i>
            <span className="text-[11px] font-bold text-gray-500">گشتی</span>
        </div>
    </div>
</div>

                                    <div className="bg-white border border-gray-100 rounded-3xl p-5 sm:p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                                        <h3 className="font-bold text-gray-800 mb-5 pb-3 border-b border-gray-100 flex items-center gap-2">
                                            <div className="w-8 h-8 bg-red-50 text-red-500 rounded-lg flex items-center justify-center"><i className="fa-solid fa-fire"></i></div> 
                                            پڕفرۆشترین کاڵاکان
                                        </h3>
                                        {topSelling.length > 0 ? (
                                            <div className="space-y-3">
                                                {topSelling.map(([name, data], idx) => (
                                                    <div key={idx} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-2xl transition border border-transparent hover:border-gray-200 group">
                                                        <div className="flex items-center gap-3">
                                                            <div className={`font-bold w-6 h-6 flex items-center justify-center rounded-full text-xs ${idx === 0 ? 'bg-yellow-100 text-yellow-600' : idx === 1 ? 'bg-gray-200 text-gray-600' : idx === 2 ? 'bg-orange-100 text-orange-600' : 'text-gray-400'}`}>
                                                                {idx + 1}
                                                            </div>
                                                            <div className="w-12 h-12 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center shrink-0 border border-gray-200 group-hover:shadow-sm transition">
                                                                {data.image ? <img src={data.image} alt={name} className="w-full h-full object-cover" /> : <i className="fa-solid fa-image text-gray-300"></i>}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-sm text-gray-800 truncate max-w-[150px] sm:max-w-[300px]">{name}</p>
                                                                <p className="text-xs text-blue-600 font-bold mt-0.5">{Number(data.price).toLocaleString()} د.ع</p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-xs font-bold border border-green-100 flex items-center gap-1.5">
                                                            <i className="fa-solid fa-arrow-trend-up"></i> {data.qty}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-center py-12 text-gray-400">
                                                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <i className="fa-solid fa-box-open text-4xl text-gray-300"></i>
                                                </div>
                                                <p className="text-sm font-medium">هێشتا هیچ کاڵایەک نەفرۆشراوە.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {vendorTab === 'dashboard' && (
                                <div className="animate-toast-center">
                                    {editingProduct ? (
                                        <div className="bg-gray-50/50 p-4 sm:p-6 rounded-3xl border border-gray-100">
                                            <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
                                                <h2 className="text-xl font-bold flex items-center gap-2"><i className="fa-solid fa-pen-to-square text-blue-500"></i> دەستکاریکردنی کاڵا</h2>
                                                <button onClick={() => setEditingProduct(null)} className="text-gray-400 hover:text-red-500 hover:bg-red-50 w-10 h-10 flex items-center justify-center rounded-xl transition">
                                                    <i className="fa-solid fa-xmark text-xl"></i>
                                                </button>
                                            </div>
                                            <form onSubmit={handleUpdateProduct} className="max-w-xl space-y-5">
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">ناوی کاڵا</label>
                                                    <input required type="text" value={editingProduct.name || ''} onChange={e => setEditingProduct({...editingProduct, name: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" />
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-2">وێنەکانی کاڵا (دەتوانیت زیاتر لە دانەیەک هەڵبژێریت)</label>
                                                    <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-gray-200">
                                                        {(editingProduct.image_url ? editingProduct.image_url.split(',').filter(u=>u) : []).map((url, idx) => (
                                                            <div key={idx} className="relative w-20 h-20 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shadow-sm group">
                                                                <img src={url} className="w-full h-full object-cover" />
                                                                <button type="button" onClick={() => removeProductImage(idx, true)} className="absolute top-1 right-1 bg-red-500/90 backdrop-blur-sm hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs transition opacity-0 group-hover:opacity-100">
                                                                    <i className="fa-solid fa-xmark"></i>
                                                                </button>
                                                            </div>
                                                        ))}
                                                        
                                                        <div className="relative w-20 h-20 bg-blue-50 border-2 border-dashed border-blue-300 rounded-xl flex flex-col items-center justify-center hover:bg-blue-100 transition cursor-pointer">
                                                            {uploadingImage ? <i className="fa-solid fa-spinner fa-spin text-blue-500"></i> : (
                                                                <>
                                                                    <i className="fa-solid fa-plus text-blue-500 text-xl mb-1"></i>
                                                                    <span className="text-[10px] text-blue-500 font-bold">وێنە</span>
                                                                </>
                                                            )}
                                                            <input 
                                                                type="file" 
                                                                multiple 
                                                                accept="image/*"
                                                                onChange={(e) => handleProductImageUpload(e, true)}
                                                                disabled={uploadingImage}
                                                                title="وێنەی نوێ زیاد بکە"
                                                                className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">نرخ (دینار)</label>
                                                        <div className="relative">
                                                            <i className="fa-solid fa-money-bill absolute right-3 top-4 text-gray-400"></i>
                                                            <input required type="number" min="0" value={editingProduct.price ?? ''} onChange={e => setEditingProduct({...editingProduct, price: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">داشکاندن (٪)</label>
                                                        <div className="relative">
                                                            <i className="fa-solid fa-percent absolute right-3 top-4 text-gray-400"></i>
                                                            <input type="number" min="0" max="100" value={editingProduct.discount || ''} onChange={e => setEditingProduct({...editingProduct, discount: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="بۆ نموونە 20" />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">بڕی بەردەست لە کۆگا</label>
                                                        <div className="relative">
                                                            <i className="fa-solid fa-boxes-stacked absolute right-3 top-4 text-gray-400"></i>
                                                            <input required type="number" min="0" value={editingProduct.stock ?? ''} onChange={e => setEditingProduct({...editingProduct, stock: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">بەش</label>
                                                        <div className="relative">
                                                            <i className="fa-solid fa-list absolute right-3 top-4 text-gray-400"></i>
                                                            
                                                            <select
                                                                value={editingProduct.category || categories?.[0]?.slug || 'clothing'}
                                                                onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                                                                className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                                                            >
                                                                {categories?.map(cat => (
                                                                    <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                                                                ))}
                                                            </select>    

                                                            <i className="fa-solid fa-chevron-down absolute left-3 top-4 text-gray-400 pointer-events-none text-xs"></i>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-bold text-gray-700 mb-1.5">سایزەکان (بە فاریزە یان خاڵ جیایان بکەرەوە)</label>
                                                    <div className="relative">
                                                        <i className="fa-solid fa-ruler-combined absolute right-3 top-4 text-gray-400"></i>
                                                        <input type="text" value={editingProduct.sizes || ''} onChange={e => setEditingProduct({...editingProduct, sizes: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="بۆ نموونە: S, M, L یان 32. 34. 36" />
                                                    </div>
                                                </div>

                                                <div>
    <label className="block text-sm font-bold text-gray-700 mb-1.5">وەسف و وردەکاری کاڵا</label>
    <textarea
        rows="3"
        value={editingProduct.description || ''}
        onChange={e => setEditingProduct({...editingProduct, description: e.target.value})}
        className="w-full p-3.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition resize-none"
        placeholder="زانیاری زیاتر دەربارەی کاڵاکە بنووسە (وەک: جۆری قوماش، کوالێتی، ڕەنگ، گەرەنتی...)"
    ></textarea>
</div>                

                                                <button type="submit" disabled={uploadingImage} className="w-full bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 font-bold mt-6 shadow-lg shadow-blue-200 disabled:opacity-50 transition">
                                                    <i className="fa-solid fa-floppy-disk mr-2"></i> پاشەکەوتکردنی گۆڕانکارییەکان
                                                </button>
                                            </form>
                                        </div>
                                    ) : (
                                        <div>
                                            <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                                <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-box text-blue-600"></i></div>
                                                کاڵاکانی دوکانی من
                                            </h2>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                {products.filter(p => p.vendor_id === currentUser.id).map(p => {
                                                    const isLowStock = p.stock > 0 && p.stock <= 3;
                                                    const isOutOfStock = p.stock === 0 || !p.stock;
                                                    
                                                    const pImages = p.image_url ? p.image_url.split(',').filter(u=>u) : [];
                                                    const firstImg = pImages.length > 0 ? pImages[0] : null;
                                                    const pRating = getProductRating(p.id);
                                                    const finalPrice = getFinalPrice(p.price, p.discount);

                                                    return (
                                                        <div key={p.id} className={`flex items-center justify-between p-4 border rounded-2xl shadow-sm hover:shadow-md transition ${isOutOfStock ? 'bg-red-50/50 border-red-100' : isLowStock ? 'bg-orange-50/50 border-orange-100' : 'bg-white border-gray-100'}`}>
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center shrink-0 relative border border-gray-200">
                                                                    {pImages.length > 1 && <span className="absolute bottom-1 right-1 bg-black/60 backdrop-blur-sm text-white text-[10px] px-1.5 rounded font-bold z-10 shadow-sm">+{pImages.length-1}</span>}
                                                                    {firstImg ? <img src={firstImg} alt={p.name} className="w-full h-full object-cover" /> : <i className="fa-solid fa-image text-3xl text-gray-300"></i>}
                                                                    {isOutOfStock && <div className="absolute inset-0 bg-white/70 backdrop-blur-[2px] flex items-center justify-center"><i className="fa-solid fa-ban text-red-500 text-3xl drop-shadow-md"></i></div>}
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-gray-800 text-sm sm:text-base truncate max-w-[120px] sm:max-w-[200px]" title={p.name}>{p.name || 'بێ ناو'}</p>
                                                                    <div className="flex gap-2 items-center mb-2 mt-1">
                                                                        <p className="text-blue-600 font-bold text-sm">{Number(finalPrice).toLocaleString()} <span className="text-[10px]">د.ع</span></p>
                                                                        {p.discount > 0 && <span className="text-[10px] bg-red-100 border border-red-200 text-red-600 px-1.5 py-0.5 rounded-md font-bold">٪{p.discount}</span>}
                                                                    </div>
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <span className={`text-[10px] px-2 py-1 rounded-lg font-bold ${isOutOfStock ? 'bg-red-500 text-white shadow-sm' : isLowStock ? 'bg-orange-100 text-orange-700 border border-orange-200 animate-pulse' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                                                                            {isOutOfStock ? 'کۆگا بەتاڵە' : `لە کۆگا: ${p.stock}`}
                                                                        </span>
                                                                        {pRating && (
                                                                            <span className="text-[10px] font-bold text-yellow-700 bg-yellow-50 border border-yellow-200 px-2 py-1 rounded-lg flex items-center gap-1">
                                                                                <i className="fa-solid fa-star text-yellow-500"></i> <span dir="ltr">{pRating.avg}</span>
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-col sm:flex-row gap-2">
                                                                <button onClick={() => setEditingProduct(p)} className="text-blue-500 hover:bg-blue-50 border border-transparent hover:border-blue-100 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl transition bg-white" title="دەستکاریکردن">
                                                                    <i className="fa-solid fa-pen-to-square"></i>
                                                                </button>
                                                                <button onClick={() => handleDeleteProduct(p.id, p.image_url)} className="text-red-500 hover:bg-red-50 border border-transparent hover:border-red-100 w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl transition bg-white" title="سڕینەوە">
                                                                    <i className="fa-solid fa-trash-can"></i>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                {products.filter(p => p.vendor_id === currentUser.id).length === 0 && (
                                                    <div className="col-span-full text-center py-20 text-gray-400 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                                                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm">
                                                            <i className="fa-solid fa-box-open text-4xl text-gray-300"></i>
                                                        </div>
                                                        <p className="font-bold text-gray-500">هیچ کاڵایەک لە دوکانەکەتدا نییە.</p>
                                                        <button onClick={() => setVendorTab('addProduct')} className="mt-4 text-blue-600 font-bold hover:underline">کاڵای نوێ زیاد بکە</button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {vendorTab === 'addProduct' && (
                                <div className="animate-toast-center bg-gray-50/50 p-4 sm:p-6 rounded-3xl border border-gray-100">
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-circle-plus text-blue-600"></i></div>
                                        زیادکردنی کاڵای نوێ
                                    </h2>
                                    <form onSubmit={handleAddProduct} className="max-w-xl space-y-5">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1.5">ناوی کاڵا</label>
                                            <input required type="text" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} className="w-full p-3.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="بۆ نموونە: تیشێرتی پیاوان" />
                                        </div>
                                        
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">وێنەکانی کاڵا (دەتوانیت زیاتر لە دانەیەک هەڵبژێریت)</label>
                                            <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-gray-200">
                                                {(newProduct.image_url ? newProduct.image_url.split(',').filter(u=>u) : []).map((url, idx) => (
                                                    <div key={idx} className="relative w-20 h-20 bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shadow-sm group">
                                                        <img src={url} className="w-full h-full object-cover" />
                                                        <button type="button" onClick={() => removeProductImage(idx, false)} className="absolute top-1 right-1 bg-red-500/90 backdrop-blur-sm hover:bg-red-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs transition opacity-0 group-hover:opacity-100">
                                                            <i className="fa-solid fa-xmark"></i>
                                                        </button>
                                                    </div>
                                                ))}
                                                
                                                <div className="relative w-20 h-20 bg-blue-50 border-2 border-dashed border-blue-300 rounded-xl flex flex-col items-center justify-center hover:bg-blue-100 transition cursor-pointer">
                                                    {uploadingImage ? <i className="fa-solid fa-spinner fa-spin text-blue-500"></i> : (
                                                        <>
                                                            <i className="fa-solid fa-plus text-blue-500 text-xl mb-1"></i>
                                                            <span className="text-[10px] text-blue-500 font-bold">وێنە</span>
                                                        </>
                                                    )}
                                                    <input 
                                                        type="file" 
                                                        multiple 
                                                        accept="image/*"
                                                        onChange={(e) => handleProductImageUpload(e, false)}
                                                        disabled={uploadingImage}
                                                        title="وێنەکان هەڵبژێرە"
                                                        className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-1.5">نرخ (دینار)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-money-bill absolute right-3 top-4 text-gray-400"></i>
                                                    <input required type="number" min="0" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-1.5">داشکاندن (٪)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-percent absolute right-3 top-4 text-gray-400"></i>
                                                    <input type="number" min="0" max="100" value={newProduct.discount || ''} onChange={e => setNewProduct({...newProduct, discount: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="بۆ نموونە 20" />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-1.5">بڕی بەردەست (دانە)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-boxes-stacked absolute right-3 top-4 text-gray-400"></i>
                                                    <input required type="number" min="1" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-1.5">بەش</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-list absolute right-3 top-4 text-gray-400"></i>
                                                    
                                                    <select
                                                        value={categories?.some(c => c.slug === newProduct.category) ? newProduct.category : (categories?.[0]?.slug || '')}
                                                        onChange={e => setNewProduct({ ...newProduct, category: e.target.value })}
                                                        className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition"
                                                    >
                                                        {categories?.map(cat => (
                                                            <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                                                        ))}
                                                    </select>    

                                                    <i className="fa-solid fa-chevron-down absolute left-3 top-4 text-gray-400 pointer-events-none text-xs"></i>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-1.5">سایزەکان (ئارەزوومەندانە - بە فاریزە جیایان بکەرەوە)</label>
                                            <div className="relative">
                                                <i className="fa-solid fa-ruler-combined absolute right-3 top-4 text-gray-400"></i>
                                                <input type="text" value={newProduct.sizes || ''} onChange={e => setNewProduct({...newProduct, sizes: e.target.value})} className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="بۆ نموونە: S, M, L یان 32. 34. 36" />
                                            </div>
                                        </div>

                                        <div>
    <label className="block text-sm font-bold text-gray-700 mb-1.5">وەسف و وردەکاری کاڵا (ئارەزوومەندانە)</label>
    <textarea
        rows="3"
        value={newProduct.description || ''}
        onChange={e => setNewProduct({...newProduct, description: e.target.value})}
        className="w-full p-3.5 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition resize-none"
        placeholder="زانیاری زیاتر دەربارەی کاڵاکە بنووسە (وەک: جۆری قوماش، کوالێتی، ڕەنگ، گەرەنتی...)"
    ></textarea>
</div>                

<button
                                            type="submit"
                                            disabled={uploadingImage || !subInfo.isActive}
                                            className="w-full bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 font-bold mt-6 shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed transition"
                                        >
                                            <i className={`fa-solid ${subInfo.isActive ? 'fa-plus-circle' : 'fa-lock'} mr-2`}></i>
                                            {subInfo.isActive ? 'زیادکردنی کاڵا' : 'بۆ زیادکردنی کاڵا تکایە کرێی دوکان نوێ بکەرەوە'}
                                        </button>
                                    </form>
                                </div>
                            )}
 
                            {vendorTab === 'orders' && (
                                <div className="animate-toast-center">
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-bell text-blue-600"></i></div>
                                        لیستی کڕینەکان (بە کرێی گەیاندنەوە)
                                    </h2>
                                    <div className="space-y-4">
                                        {notifications.filter(n => n.vendor_id === currentUser.id).slice().reverse().map((notif, idx) => {
                                            const status = notif.status || 'new';
                                            
                                            const product = products.find(p => p.name === notif.product_name && p.vendor_id === notif.vendor_id);
                                            const pImages = product && product.image_url ? product.image_url.split(',').filter(u=>u) : [];
                                            const firstImg = pImages.length > 0 ? pImages[0] : null;
                                            
                                            const customer = customerProfiles[notif.customer_id];

                                            const phoneInMessage = notif.message?.match(/(?:\+?964|00964|0)?[\s-]?7\d{2}[\s-]?\d{3}[\s-]?\d{4}/)?.[0] || '';
                                            const orderPhone = customer?.phone || notif.customer_phone || notif.phone || phoneInMessage;

                                            const qtyMatch = notif.message?.match(/(?:بە بڕی|بڕ:)\s*(\d+)\s*دانە/);
                                            const qty = qtyMatch ? parseInt(qtyMatch[1]) : 1;
                                            const totalPrice = product ? (getFinalPrice(product.price, product.discount) * qty) : 0;

                                            return (
                                                <div key={notif.id || idx} className={`p-4 sm:p-5 bg-gradient-to-l border-r-4 shadow-sm rounded-2xl flex flex-col gap-4 transition hover:shadow-md ${
                                                    status === 'delivered' ? 'from-green-50/50 to-white border-green-500' :
                                                    status === 'shipped' ? 'from-yellow-50/50 to-white border-yellow-500' :
                                                    status === 'preparing' ? 'from-purple-50/50 to-white border-purple-500' :
                                                    status === 'cancelled' ? 'from-red-50/50 to-white border-red-500 opacity-80' :
                                                    'from-blue-50/50 to-white border-blue-500'
                                                }`}>
                                                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                                        
                                                        <div className="flex items-center gap-4 w-full sm:w-auto">
                                                            {firstImg ? (
                                                                <div 
                                                                    onClick={() => setImageModal({ isOpen: true, images: pImages, currentIndex: 0, productName: notif.product_name })}
                                                                    className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-xl overflow-hidden shrink-0 border border-gray-200 cursor-pointer relative group flex items-center justify-center shadow-sm"
                                                                    title="کلیک بکە بۆ گەورەکردنی وێنە"
                                                                >
                                                                    {pImages.length > 1 && <span className="absolute bottom-1 right-1 bg-black/60 backdrop-blur-sm text-white text-[10px] px-1.5 rounded font-bold z-10">+{pImages.length-1}</span>}
                                                                    <img src={firstImg} alt={notif.product_name} className="w-full h-full object-cover group-hover:scale-110 transition duration-300" />
                                                                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white z-20">
                                                                        <i className="fa-solid fa-expand text-xl drop-shadow-md"></i>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl shadow-sm shrink-0 border bg-white flex justify-center items-center ${
                                                                    status === 'delivered' ? 'border-green-100 text-green-500' :
                                                                    status === 'shipped' ? 'border-yellow-100 text-yellow-500' :
                                                                    status === 'preparing' ? 'border-purple-100 text-purple-500' :
                                                                    status === 'cancelled' ? 'border-red-100 text-red-500' :
                                                                    'border-blue-100 text-blue-500'
                                                                }`}>
                                                                    <i className={`fa-solid text-2xl sm:text-3xl ${
                                                                        status === 'delivered' ? 'fa-check-circle' :
                                                                        status === 'shipped' ? 'fa-truck-fast' :
                                                                        status === 'cancelled' ? 'fa-ban' :
                                                                        'fa-box-open'
                                                                    }`}></i>
                                                                </div>
                                                            )}

                                                            <div className="flex-1 sm:hidden">
                                                                <p className="font-bold text-gray-800 text-sm leading-relaxed whitespace-pre-line">{notif.message}</p>
                                                                <p className="text-[10px] text-gray-400 mt-1 font-medium flex items-center gap-1">
                                                                    <i className="fa-regular fa-clock"></i> {new Date(notif.created_at).toLocaleString('ku-IQ')}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <div className="flex-1 w-full">
                                                            <div className="hidden sm:block">
                                                                <p className="font-bold text-gray-800 text-base leading-relaxed whitespace-pre-line">{notif.message}</p>
                                                                <p className="text-xs text-gray-400 mt-1 font-medium flex items-center gap-1">
                                                                    <i className="fa-regular fa-clock"></i> {new Date(notif.created_at).toLocaleString('ku-IQ')}
                                                                </p>
                                                            </div>
                                                            
                                                            {customer && (
                                                                <div className="mt-4 sm:mt-3 bg-white p-3 sm:p-4 rounded-xl border border-gray-100 flex flex-col gap-2.5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] relative overflow-hidden">
                                                                    <div className="absolute top-0 right-0 w-1 h-full bg-blue-400"></div>
                                                                    <div className="flex items-center gap-3 text-sm text-gray-700 font-bold">
                                                                        <div className="w-6 flex justify-center"><i className="fa-solid fa-user text-blue-500"></i></div>
                                                                        <span>{customer.name}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-3 text-sm text-gray-700 font-bold">
                                                                        <div className="w-6 flex justify-center"><i className="fa-solid fa-phone text-blue-500"></i></div>
                                                                        <span dir="ltr" className="bg-blue-50 px-2 py-0.5 rounded text-blue-700 border border-blue-100 tracking-wider">{customer.phone}</span>
                                                                    </div>
                                                                    <div className="flex items-start gap-3 text-sm text-gray-700 font-bold">
                                                                        <div className="w-6 flex justify-center mt-0.5"><i className="fa-solid fa-location-dot text-blue-500"></i></div>
                                                                        <span className="leading-relaxed">{customer.address}</span>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="mt-1 flex flex-col sm:flex-row justify-between sm:items-center border-t border-gray-200/60 pt-4 gap-3">
                                                        <div className="flex items-center gap-3 bg-white p-1.5 pr-3 rounded-xl border border-gray-200 shadow-sm w-fit">
                                                            <span className="text-xs font-bold text-gray-600">دۆخی داواکاری:</span>
                                                            <select
                                                                value={status}
                                                                onChange={(e) => handleUpdateOrderStatus(notif.id, e.target.value)}
                                                                className={`text-xs p-1.5 px-2 rounded-lg font-bold outline-none cursor-pointer border-none transition appearance-none pr-6 relative bg-no-repeat bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%23333%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:10px_10px] bg-[position:right_10px_center] ${
                                                                    status === 'delivered' ? 'bg-green-100 text-green-700' :
                                                                    status === 'shipped' ? 'bg-yellow-100 text-yellow-700' :
                                                                    status === 'preparing' ? 'bg-purple-100 text-purple-700' :
                                                                    status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                                    'bg-blue-100 text-blue-700'
                                                                }`}
                                                            >
                                                                <option value="new">نوێیە (وەرگیرا)</option>
                                                                <option value="preparing">ئامادە دەکرێت</option>
                                                                <option value="shipped">لە ڕێگایە (نێردراوە)</option>
                                                                <option value="delivered">گەیشتە دەست کڕیار</option>
                                                                <option value="cancelled">هەڵوەشێنراوە (گەڕاندنەوەی کۆگا)</option>
                                                            </select>
                                                        </div>
                                                        
                                                        {totalPrice > 0 && (
                                                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-sm w-full sm:w-fit mt-2 sm:mt-0">
                                                                <i className="fa-solid fa-sack-dollar text-lg"></i>
                                                                <span>کۆی پارە (+ کرێی گەیاندن): {(totalPrice > 0 ? totalPrice + (adminSettings.deliveryFee || 0) : 0).toLocaleString()} د.ع</span>
                                                            </div>
                                                        )}
                                                        
                                                    </div>

                                                   {/* دوگمەکانی واتسئەپ و چاپکردنی وەسڵ */}
                                                        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-gray-100">
                                                        {orderPhone ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleWhatsAppConfirm(customer, notif, totalPrice, qty, orderPhone)}
                                                            className="flex-1 sm:flex-none bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm shadow-emerald-200 transition active:scale-95"
                                                        >
                                                            <i className="fa-brands fa-whatsapp text-base"></i>
                                                            پشتڕاستکردنەوە بە واتسئەپ
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-gray-400 font-bold px-2 flex items-center gap-1">
                                                            <i className="fa-solid fa-phone-slash"></i> ژمارەی کڕیار تۆمار نەکراوە
                                                        </span>
                                                    )}

                                                            <button
                                                                type="button"
                                                                onClick={() => handlePrintInvoice(customer, notif, product, qty, totalPrice)}
                                                                className="flex-1 sm:flex-none bg-gray-900 hover:bg-gray-800 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition active:scale-95"
                                                            >
                                                                <i className="fa-solid fa-print"></i>
                                                                چاپکردنی وەسڵ (Invoice)
                                                            </button>
                                                        </div>         

                                                </div>
                                            )
                                        })}
                                        {notifications.filter(n => n.vendor_id === currentUser.id).length === 0 && (
                                            <div className="text-center py-20 text-gray-400 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
                                                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                                    <i className="fa-solid fa-cash-register text-5xl text-gray-300"></i>
                                                </div>
                                                <p className="text-lg font-bold">هێشتا هیچ کڕینێک نەکراوە.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {vendorTab === 'chats' && (
                                <div className="animate-toast-center">
                                    <ChatView
                                    chatContacts={chatContacts}
                                    activeChat={activeChat}
                                    setActiveChat={setActiveChat}
                                    messages={messages}
                                    currentUser={currentUser}
                                    chatEndRef={chatEndRef}
                                    sendMessage={sendMessage}
                                    newMessage={newMessage}
                                    setNewMessage={setNewMessage}
                                />
                                </div>
                            )}
 
                            {vendorTab === 'settings' && (
                                <div className="animate-toast-center bg-gray-50/50 p-4 sm:p-6 rounded-3xl border border-gray-100">
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-gray-200 p-2 rounded-xl"><i className="fa-solid fa-gear text-gray-600"></i></div>
                                        ڕێکخستنی دوکان
                                    </h2>
                                    <form onSubmit={handleProfileUpdate} className="max-w-md space-y-6">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">ناوی دوکانەکەت</label>
                                            <div className="relative">
                                                <i className="fa-solid fa-shop absolute right-3 top-4 text-gray-400"></i>
                                                <input 
                                                    type="text" 
                                                    value={vendorProfiles[currentUser.id]?.name || ''} 
                                                    onChange={updateStoreName}
                                                    className="w-full p-3.5 pr-10 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition" 
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-3">لۆگۆی دوکان (وێنە هەڵبژێرە)</label>
                                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                                                <div className="w-24 h-24 bg-white border-2 border-dashed border-gray-300 rounded-2xl flex items-center justify-center overflow-hidden shadow-sm relative group">
                                                    {uploadingImage ? (
                                                        <i className="fa-solid fa-spinner fa-spin text-2xl text-blue-500"></i>
                                                    ) : vendorProfiles[currentUser.id]?.logo_url ? (
                                                        <img src={vendorProfiles[currentUser.id].logo_url} alt="Preview" className="w-full h-full object-cover group-hover:opacity-50 transition" />
                                                    ) : (
                                                        <i className="fa-solid fa-image text-4xl text-gray-200"></i>
                                                    )}
                                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition pointer-events-none">
                                                        <i className="fa-solid fa-camera text-2xl text-gray-800 drop-shadow-md"></i>
                                                    </div>
                                                    <input 
                                                        type="file" 
                                                        accept="image/*"
                                                        onChange={handleLogoUpload}
                                                        disabled={uploadingImage}
                                                        className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed z-10"
                                                    />
                                                </div>
                                                <div className="text-xs text-gray-500 font-medium">
                                                    <p className="mb-1">وێنەیەکی چوارگۆشە هەڵبژێرە</p>
                                                    <p>قەبارەی گونجاو: 500x500 پیکسڵ</p>
                                                </div>
                                            </div>
                                        </div>
                                        <button type="submit" disabled={uploadingImage} className="w-full bg-blue-600 text-white py-4 rounded-xl hover:bg-blue-700 font-bold mt-6 shadow-lg shadow-blue-200 disabled:opacity-50 transition">
                                            <i className="fa-solid fa-floppy-disk mr-2"></i> پاشەکەوتکردنی گۆڕانکارییەکان
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>
                    </div>
                );
}

import React, { useState } from 'react';

export default function AdminDashboard({ app }) {
  const { getVendorSubscriptionInfo, isVendorActive, updateVendorSubscription, updateVendorAdminNote, getVendorRentFee, updateVendorCustomRent, categories, handleAddCategory, handleDeleteCategory, banners, handleAddBanner, handleDeleteBanner, supabaseDb, role, setRole, currentUser, setCurrentUser, cart, setCart, wishlist, setWishlist, adminSettings, setAdminSettings, updateAdminSettings, reviews, setReviews, messages, setMessages, activeChat, setActiveChat, newMessage, setNewMessage, chatEndRef, products, setProducts, vendorProfiles, setVendorProfiles, customerProfiles, setCustomerProfiles, notifications, setNotifications, allOrders, setAllOrders, loading, setLoading, uploadingImage, setUploadingImage, authMode, setAuthMode, authType, setAuthType, authForm, setAuthForm, activeTab, setActiveTab, activeVendorFilter, setActiveVendorFilter, searchQuery, setSearchQuery, adminVendorSearch, setAdminVendorSearch, adminCustomerSearch, setAdminCustomerSearch, isCartOpen, setIsCartOpen, isCheckoutOpen, setIsCheckoutOpen, sizeModal, setSizeModal, imageModal, setImageModal, reviewModal, setReviewModal, newReview, setNewReview, vendorTab, setVendorTab, customerTab, setCustomerTab, adminTab, setAdminTab, newProduct, setNewProduct, editingProduct, setEditingProduct, checkoutForm, setCheckoutForm, customerProfileForm, setCustomerProfileForm, showToast, setShowToast, toastMessage, setToastMessage, isInitialNotifLoad, prevNotifCountRef, lastViewedNotifCount, setLastViewedNotifCount, hasProcessedSharedLink, setHasProcessedSharedLink, getFinalPrice, fetchMessages, fetchData, getVendorRating, getProductRating, handleRegister, handleLogin, logout, handleBuyClick, toggleWishlist, handleShare, addToCart, removeFromCart, cartTotal, deliveryFee, grandTotal, openCheckout, handleCheckout, uploadImageToStorage, handleProductImageUpload, removeProductImage, handleLogoUpload, handleAddProduct, handleUpdateProduct, handleDeleteProduct, handleProfileUpdate, handleCustomerProfileUpdate, updateStoreName, handleUpdateOrderStatus, submitReview, toggleVendorApproval, startChatWithVendor, sendMessage, totalRevenue, totalItemsSold, productSales, myNotifs, myProducts, topSelling, categoryProducts, searchedProducts, displayedProducts, vendorsInCurrentCategory, chatContacts, myTotalOrdersCount, unreadOrdersCount, unreadMessagesCount } = app;

  const [bannerTitle, setBannerTitle] = useState('');
const [bannerSubtitle, setBannerSubtitle] = useState('');
const [bannerBadge, setBannerBadge] = useState('');
const [bannerBtnText, setBannerBtnText] = useState('');
const [bannerCategory, setBannerCategory] = useState('all');
const [bannerVendorId, setBannerVendorId] = useState('');
const [bannerType, setBannerType] = useState('main');
const [bannerFile, setBannerFile] = useState(null);
const [bannerPreview, setBannerPreview] = useState('');
const [catName, setCatName] = useState('');
const [catIcon, setCatIcon] = useState('fa-tag');

const categoryIcons = [
    { icon: 'fa-shirt', label: 'جلوبەرگ' },
    { icon: 'fa-glasses', label: 'ئێکسسوارات' },
    { icon: 'fa-car', label: 'ئۆتۆمبێل' },
    { icon: 'fa-mobile-screen', label: 'مۆبایل' },
    { icon: 'fa-laptop', label: 'ئەلیکترۆنیات' },
    { icon: 'fa-headphones', label: 'سەماعە' },
    { icon: 'fa-gem', label: 'جوانکاری' },
    { icon: 'fa-couch', label: 'ناوماڵ' },
    { icon: 'fa-shoe-prints', label: 'پێڵاو' },
    { icon: 'fa-bag-shopping', label: 'جانتا' },
    { icon: 'fa-utensils', label: 'خواردن' },
    { icon: 'fa-dumbbell', label: 'وەرزش' },
    { icon: 'fa-gamepad', label: 'یاری' },
    { icon: 'fa-baby', label: 'منداڵان' },
    { icon: 'fa-book', label: 'کتێب' },
    { icon: 'fa-gift', label: 'دیاری' },
    { icon: 'fa-tag', label: 'گشتی' }
];

const onCategorySubmit = async (e) => {
    e.preventDefault();
    const ok = await handleAddCategory(catName, catIcon);
    if (ok) {
        setCatName('');
        setCatIcon('fa-tag');
    }
};

const onBannerSubmit = async (e) => {
    e.preventDefault();
    const ok = await handleAddBanner(
        bannerTitle,
        bannerSubtitle,
        bannerFile,
        bannerBadge,
        bannerBtnText,
        bannerCategory,
        bannerVendorId,
        bannerType
    );
    if (ok) {
        setBannerTitle('');
        setBannerSubtitle('');
        setBannerBadge('');
        setBannerBtnText('');
        setBannerCategory('all');
        setBannerVendorId('');
        setBannerType('main');
        setBannerFile(null);
        setBannerPreview('');
    }
};

const [vendorSubFilter, setVendorSubFilter] = useState('all');
const [customDaysMap, setCustomDaysMap] = useState({});
const [vendorNotesMap, setVendorNotesMap] = useState({});
const [customRentMap, setCustomRentMap] = useState({});

const formatWhatsAppPhone = (phone) => {
    const digits = String(phone || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('0')) return '964' + digits.slice(1);
    return digits;
};
 
  return (
                    
                    <div className="flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto animate-toast-center">
                        <div className="w-full lg:w-72 bg-gray-900 text-white rounded-3xl shadow-lg p-5 h-fit lg:sticky lg:top-24">
                            <div className="flex items-center gap-4 mb-6 pb-5 border-b border-gray-700">
                                <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shrink-0">
                                    <i className="fa-solid fa-user-shield text-2xl text-white"></i>
                                </div>
                                <div className="overflow-hidden">
                                    <p className="font-bold text-lg truncate">بەڕێوەبەری سەرەکی</p>
                                    <p className="text-xs text-blue-400 font-bold mt-0.5"><i className="fa-solid fa-check-circle mr-1"></i> دەسەڵاتی تەواو</p>
                                </div>
                            </div>
                            <div className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-2 pb-2 lg:pb-0 no-scrollbar">
                                {[
                                    { id: 'overview', name: 'ئاماری گشتی', icon: 'fa-chart-pie' },
                                    { id: 'vendors', name: 'فرۆشیاران', icon: 'fa-shop' },
                                    { id: 'customers', name: 'کڕیاران', icon: 'fa-users' },
                                    { id: 'products', name: 'هەموو کاڵاکان', icon: 'fa-boxes-stacked' },
                                    { id: 'orders', name: 'داواکارییە گشتییەکان', icon: 'fa-cart-shopping' },
                                    { id: 'categories', name: 'بەشەکان', icon: 'fa-tags' },
                                    { id: 'banners', name: 'بانەرەکانی ڕیکلام', icon: 'fa-images' },
                                    { id: 'settings', name: 'ڕێکخستنەکان', icon: 'fa-gear' },
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => {
                                            setAdminTab(tab.id);
                                            setAdminVendorSearch('');
                                            setAdminCustomerSearch('');
                                        }}
                                        className={`flex-shrink-0 lg:w-full flex items-center gap-3 px-5 py-3 rounded-2xl transition font-bold text-sm ${adminTab === tab.id ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
                                    >
                                        <i className={`fa-solid ${tab.icon} w-5 text-lg text-center`}></i>
                                        {tab.name}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-100 p-4 sm:p-6 min-h-[500px]">
                            {adminTab === 'overview' && (
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-chart-line text-blue-600"></i></div>
                                        ئاماری گشتی و قازانج
                                    </h2>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                        {(() => {
                                            const totalSystemSales = allOrders.reduce((sum, order) => {
                                                const items = typeof order.items === 'string' ? JSON.parse(order.items) : (order.items || []);
                                                return sum + items.reduce((itemSum, item) => itemSum + (getFinalPrice(item.price, item.discount) * item.quantity), 0);
                                            }, 0);
                                            const adminProfit = totalSystemSales * ((adminSettings.commissionRate || 0) / 100);
                                            
                                            return (
                                                <>
                                                    <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl p-6 shadow-lg shadow-emerald-200 relative overflow-hidden group">
                                                        <p className="text-emerald-100 font-bold mb-2 relative z-10">کۆی گشتی فرۆشراوەکانی سیستەم</p>
                                                        <h3 className="text-3xl font-bold relative z-10">{Number(totalSystemSales).toLocaleString()} <span className="text-sm font-normal text-emerald-100">دینار</span></h3>
                                                        <i className="fa-solid fa-chart-bar absolute -bottom-4 -left-4 text-white/10 text-7xl group-hover:scale-110 transition duration-500"></i>
                                                    </div>
                                                    <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-2xl p-6 shadow-lg shadow-indigo-200 relative overflow-hidden group">
                                                        <p className="text-indigo-100 font-bold mb-2 relative z-10 flex justify-between">
                                                            <span>قازانجی خاوەنی ماڵپەڕ (٪{adminSettings.commissionRate || 0})</span>
                                                            <i className="fa-solid fa-money-bill-trend-up"></i>
                                                        </p>
                                                        <h3 className="text-3xl font-bold relative z-10">{Number(adminProfit).toLocaleString()} <span className="text-sm font-normal text-indigo-100">دینار</span></h3>
                                                        <i className="fa-solid fa-sack-dollar absolute -bottom-4 -left-4 text-white/10 text-7xl group-hover:scale-110 transition duration-500"></i>
                                                    </div>
                                                </>
                                            );
                                        })()}
                                    </div>

                                    {(() => {
                                        const allVendorsList = Object.values(vendorProfiles);
                                        const activeVendorsCount = allVendorsList.filter(v => isVendorActive(v)).length;
                                        const expiringCount = allVendorsList.filter(v => getVendorSubscriptionInfo(v).status === 'expiring_soon').length;
                                        const expiredVendorsCount = allVendorsList.length - activeVendorsCount;
                                        const monthlyRentIncome = allVendorsList
                                            .filter(v => isVendorActive(v))
                                            .reduce((sum, v) => sum + getVendorRentFee(v), 0);

                                        return (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                                <div className="bg-gradient-to-br from-blue-600 to-cyan-600 text-white rounded-2xl p-6 shadow-lg shadow-blue-200 relative overflow-hidden">
                                                    <p className="text-blue-100 font-bold mb-2 relative z-10 flex justify-between">
                                                        <span>داهاتی چاوەڕوانکراوی کرێی مانگانە</span>
                                                        <i className="fa-solid fa-calendar-check"></i>
                                                    </p>
                                                    <h3 className="text-3xl font-bold relative z-10">
                                                        {Number(monthlyRentIncome).toLocaleString()} <span className="text-sm font-normal text-blue-100">دینار</span>
                                                    </h3>
                                                    <p className="text-xs text-blue-100 mt-2 relative z-10">
                                                    {activeVendorsCount} دوکانی چالاک (بە هەژمارکردنی داشکاندنە تایبەتەکان)
                                                    </p>
                                                </div>

                                                <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 flex flex-col justify-between">
                                                    <p className="font-bold text-gray-700 text-sm mb-3 flex items-center gap-2">
                                                        <i className="fa-solid fa-store text-blue-600"></i> پوختەی دۆخی کرێی دوکانەکان
                                                    </p>
                                                    <div className="grid grid-cols-3 gap-2 text-center">
                                                        <div className="bg-green-50 border border-green-200 rounded-xl p-2.5">
                                                            <p className="text-xl font-black text-green-600">{activeVendorsCount}</p>
                                                            <p className="text-[11px] font-bold text-green-700">چالاک</p>
                                                        </div>
                                                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                                                            <p className="text-xl font-black text-amber-600">{expiringCount}</p>
                                                            <p className="text-[11px] font-bold text-amber-700">نزیک تەواوبوون</p>
                                                        </div>
                                                        <div className="bg-red-50 border border-red-200 rounded-xl p-2.5">
                                                            <p className="text-xl font-black text-red-600">{expiredVendorsCount}</p>
                                                            <p className="text-[11px] font-bold text-red-700">بەسەرچوو/ڕاگیراو</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex justify-center items-center text-xl shrink-0"><i className="fa-solid fa-store"></i></div>
                                            <div><p className="text-gray-500 text-xs font-bold mb-1">کۆی فرۆشیاران</p><p className="text-2xl font-bold">{Object.keys(vendorProfiles).length}</p></div>
                                        </div>
                                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex justify-center items-center text-xl shrink-0"><i className="fa-solid fa-users"></i></div>
                                            <div><p className="text-gray-500 text-xs font-bold mb-1">کۆی کڕیاران</p><p className="text-2xl font-bold">{Object.keys(customerProfiles).length}</p></div>
                                        </div>
                                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex justify-center items-center text-xl shrink-0"><i className="fa-solid fa-boxes-stacked"></i></div>
                                            <div><p className="text-gray-500 text-xs font-bold mb-1">کۆی کاڵاکان</p><p className="text-2xl font-bold">{products.length}</p></div>
                                        </div>
                                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 flex items-center gap-4 hover:shadow-md transition">
                                            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex justify-center items-center text-xl shrink-0"><i className="fa-solid fa-cart-shopping"></i></div>
                                            <div><p className="text-gray-500 text-xs font-bold mb-1">کۆی کڕینەکان</p><p className="text-2xl font-bold">{allOrders.length}</p></div>
                                        </div>
                                    </div>
                                </div>
                            )}

{adminTab === 'vendors' && (() => {
                                const allVendors = Object.values(vendorProfiles);
                                const counts = {
                                    all: allVendors.length,
                                    active: allVendors.filter(v => isVendorActive(v)).length,
                                    expiring: allVendors.filter(v => getVendorSubscriptionInfo(v).status === 'expiring_soon').length,
                                    expired: allVendors.filter(v => !isVendorActive(v)).length
                                };

                                const filteredVendors = allVendors.filter(vendor => {
                                    const matchesSearch = (vendor.name || '').toLowerCase().includes(adminVendorSearch.toLowerCase()) ||
                                        (vendor.phone || '').includes(adminVendorSearch);
                                    if (!matchesSearch) return false;
                                    const info = getVendorSubscriptionInfo(vendor);
                                    if (vendorSubFilter === 'active') return info.isActive;
                                    if (vendorSubFilter === 'expiring') return info.status === 'expiring_soon';
                                    if (vendorSubFilter === 'expired') return !info.isActive;
                                    return true;
                                });

                                return (
                                    <div>
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5">
                                            <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
                                                <div className="bg-purple-100 p-2 rounded-xl"><i className="fa-solid fa-shop text-purple-600"></i></div>
                                                بەڕێوەبردنی فرۆشیاران و کرێی مانگانە
                                            </h2>

                                            <div className="relative w-full sm:w-64">
                                                <i className="fa-solid fa-magnifying-glass absolute right-3 top-3 text-gray-400"></i>
                                                <input
                                                    type="text"
                                                    placeholder="گەڕان بۆ فرۆشیار یان مۆبایل..."
                                                    value={adminVendorSearch}
                                                    onChange={(e) => setAdminVendorSearch(e.target.value)}
                                                    className="w-full pr-10 pl-4 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 outline-none focus:border-purple-500 focus:bg-white transition"
                                                />
                                            </div>
                                        </div>

                                        {/* فلتەری خێرای دۆخی بەشداریکردن */}
                                        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
                                            {[
                                                { id: 'all', label: `هەموویان (${counts.all})`, activeCls: 'bg-gray-900 text-white' },
                                                { id: 'active', label: `چالاک (${counts.active})`, activeCls: 'bg-green-600 text-white' },
                                                { id: 'expiring', label: `کەمتر لە ٥ ڕۆژ (${counts.expiring})`, activeCls: 'bg-amber-500 text-white' },
                                                { id: 'expired', label: `بەسەرچوو / ڕاگیراو (${counts.expired})`, activeCls: 'bg-red-600 text-white' }
                                            ].map(f => (
                                                <button
                                                    key={f.id}
                                                    type="button"
                                                    onClick={() => setVendorSubFilter(f.id)}
                                                    className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                                                        vendorSubFilter === f.id
                                                            ? `${f.activeCls} border-transparent shadow-sm`
                                                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                                                    }`}
                                                >
                                                    {f.label}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-1 gap-5">
                                            {filteredVendors.map(vendor => {
                                                const sub = getVendorSubscriptionInfo(vendor);
                                                const isApproved = vendor.is_approved === true;
                                                const customDays = customDaysMap[vendor.id] ?? '';
                                                const noteValue = vendorNotesMap[vendor.id] !== undefined ? vendorNotesMap[vendor.id] : (vendor.admin_note || '');
                                                const waPhone = formatWhatsAppPhone(vendor.phone);

                                                const defaultRent = Number(adminSettings.monthlyRentFee || 0);
                                                const vendorRent = getVendorRentFee(vendor);
                                                const hasCustomRent = vendor.custom_rent_fee !== null && vendor.custom_rent_fee !== undefined;

                                                const waReminderText = encodeURIComponent(
                                                    `سڵاو ${vendor.name || 'فرۆشیاری بەڕێز'}، بیروهێنانەوەی کرێی مانگانەی دوکانەکەت لە «بازاڕی من» (${Number(vendorRent).toLocaleString()} دینار). ${sub.isActive ? `تەنها ${sub.daysLeft} ڕۆژت ماوە.` : 'ماوەکەت بەسەرچووە و دوکانەکەت ڕاگیراوە.'}`
                                                );

                                                return (
                                                    <div key={vendor.id} className={`p-4 sm:p-5 border rounded-2xl flex flex-col gap-4 transition ${
                                                        sub.status === 'active' ? 'bg-white border-gray-200 hover:shadow-md' :
                                                        sub.status === 'expiring_soon' ? 'bg-amber-50/40 border-amber-300' :
                                                        'bg-red-50/40 border-red-200'
                                                    }`}>
                                                        {/* ڕیزی سەرەوە: زانیاری فرۆشیار + باجی ڕۆژە ماوەکان + دوگمەی پەسەند/ڕاگرتن */}
                                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-16 h-16 rounded-2xl border bg-white border-gray-200 flex justify-center items-center overflow-hidden shrink-0 shadow-sm">
                                                                    {vendor.logo_url ? <img src={vendor.logo_url} className="w-full h-full object-cover" /> : <i className="fa-solid fa-store text-2xl text-gray-300"></i>}
                                                                </div>
                                                                <div className="overflow-hidden">
                                                                    <p className="font-bold text-gray-800 truncate text-lg">{vendor.name}</p>
                                                                    {vendor.phone && (
                                                                        <p className="text-xs text-blue-600 font-bold mt-0.5" dir="ltr">
                                                                            <i className="fa-solid fa-phone mr-1"></i> {vendor.phone}
                                                                        </p>
                                                                    )}
                                                                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                                                                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                                                                            sub.status === 'active' ? 'bg-green-100 text-green-700' :
                                                                            sub.status === 'expiring_soon' ? 'bg-amber-100 text-amber-800' :
                                                                            'bg-red-100 text-red-700'
                                                                        }`}>
                                                                            <i className={`fa-solid ${sub.isActive ? 'fa-clock' : 'fa-circle-xmark'}`}></i>
                                                                            {sub.status === 'suspended'
                                                                                ? 'ڕاگیراوە لەلایەن ئەدمین'
                                                                                : sub.isActive
                                                                                    ? `${sub.daysLeft} ڕۆژ ماوە`
                                                                                    : 'بەشداریکردن بەسەرچووە'}
                                                                        </span>
                                                                        {sub.expiresAt && (
                                                                            <span className="text-[11px] text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded-lg">
                                                                                کۆتایی: {new Date(sub.expiresAt).toLocaleDateString('ku-IQ')}
                                                                            </span>
                                                                        )}

                                                                        {hasCustomRent && (
                                                                            <span className="text-[11px] font-bold bg-purple-100 text-purple-700 border border-purple-200 px-2.5 py-1 rounded-lg inline-flex items-center gap-1">
                                                                                <i className="fa-solid fa-tag text-[10px]"></i>
                                                                                {vendorRent === 0
                                                                                    ? 'کرێ: بێبەرامبەر (تایبەت)'
                                                                                    : `کرێی تایبەت: ${Number(vendorRent).toLocaleString()} د.ع`}
                                                                                {vendorRent < defaultRent && (
                                                                                    <span className="line-through text-purple-400 mr-1">{defaultRent.toLocaleString()}</span>
                                                                                )}
                                                                            </span>
                                                                        )}    

                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2">
                                                                {waPhone && (
                                                                    <a
                                                                        href={`https://wa.me/${waPhone}?text=${waReminderText}`}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-600 hover:text-white transition flex items-center gap-1.5"
                                                                        title="ناردنی بیرخستنەوەی کرێ لە واتسئەپ"
                                                                    >
                                                                        <i className="fa-brands fa-whatsapp text-base"></i> بیرخستنەوە
                                                                    </a>
                                                                )}

                                                                <button
                                                                    onClick={() => toggleVendorApproval(vendor.id)}
                                                                    className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 shadow-sm ${
                                                                        isApproved
                                                                            ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                                                                            : 'bg-red-500 text-white border-red-600 hover:bg-red-600'
                                                                    }`}
                                                                >
                                                                    {isApproved ? (
                                                                        <><i className="fa-solid fa-circle-check text-green-500"></i> پەسەندکراوە</>
                                                                    ) : (
                                                                        <><i className="fa-solid fa-lock"></i> ڕاگیراوە</>
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </div>

                                                        {/* بەشی کۆنترۆڵی ڕۆژەکان (خێرا + دەستی / دیاری) */}
                                                        <div className="bg-white/90 border border-gray-200/80 rounded-2xl p-3.5 flex flex-col gap-3">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <span className="text-xs font-bold text-gray-500 ml-1">نوێکردنەوەی خێرا:</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateVendorSubscription(vendor.id, 30, 'add')}
                                                                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-sm"
                                                                >
                                                                    +١ مانگ (٣٠ ڕۆژ)
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateVendorSubscription(vendor.id, 90, 'add')}
                                                                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-sm"
                                                                >
                                                                    +٣ مانگ
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateVendorSubscription(vendor.id, 365, 'add')}
                                                                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition shadow-sm"
                                                                >
                                                                    +١ ساڵ
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateVendorSubscription(vendor.id, 7, 'add')}
                                                                    className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-200 text-xs font-bold transition"
                                                                >
                                                                    <i className="fa-solid fa-gift ml-1"></i> +٧ ڕۆژ دیاری
                                                                </button>
                                                            </div>

                                                            {/* دەستکاری دەستی ڕۆژەکان (بۆ نموونە گۆڕینی ٣٠ بۆ ٤٠ یان زیادکردنی هەر ژمارەیەک) */}
                                                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-gray-100">
                                                                <input
                                                                    type="number"
                                                                    placeholder="ژمارەی ڕۆژ بنووسە (نموونە: 10 یان 40)"
                                                                    value={customDays}
                                                                    onChange={(e) => setCustomDaysMap(prev => ({ ...prev, [vendor.id]: e.target.value }))}
                                                                    className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 outline-none font-bold"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (!customDays) return;
                                                                        updateVendorSubscription(vendor.id, customDays, 'add');
                                                                        setCustomDaysMap(prev => ({ ...prev, [vendor.id]: '' }));
                                                                    }}
                                                                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition whitespace-nowrap"
                                                                    title="ئەم ڕۆژانە دەخرێتە سەر ڕۆژە ماوەکانی ئێستای"
                                                                >
                                                                    + زیادکردن بۆ سەر ماوەکە
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        if (customDays === '') return;
                                                                        updateVendorSubscription(vendor.id, customDays, 'set');
                                                                        setCustomDaysMap(prev => ({ ...prev, [vendor.id]: '' }));
                                                                    }}
                                                                    className="px-3.5 py-2 rounded-xl bg-gray-800 hover:bg-gray-900 text-white text-xs font-bold transition whitespace-nowrap"
                                                                    title="ڕۆژە ماوەکانی دەکاتە ڕێک ئەم ژمارەیە لە ئەمڕۆوە (٠ واتە بەسەرچوون)"
                                                                >
                                                                    = دانانی ڕێک ئەو ڕۆژانە
                                                                </button>
                                                            </div>

                                                            {/* بەشی داشکاندن و کرێی تایبەت بۆ ئەم فرۆشیارە */}
                                                            <div className="flex flex-col gap-2 pt-2 border-t border-gray-100">
                                                                <div className="flex flex-wrap items-center gap-1.5">
                                                                    <span className="text-xs font-bold text-gray-500 ml-1">
                                                                        کرێی مانگانە ({vendorRent === 0 ? 'بێبەرامبەر' : `${vendorRent.toLocaleString()} د.ع`}):
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => updateVendorCustomRent(vendor.id, Math.round(defaultRent * 0.8))}
                                                                        className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white border border-purple-200 text-[11px] font-bold transition"
                                                                    >
                                                                        ٪٢٠ داشکاندن
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => updateVendorCustomRent(vendor.id, Math.round(defaultRent * 0.5))}
                                                                        className="px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-600 text-pink-700 hover:text-white border border-pink-200 text-[11px] font-bold transition"
                                                                    >
                                                                        ٪٥٠ داشکاندن
                                                                    </button>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => updateVendorCustomRent(vendor.id, 0)}
                                                                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 text-[11px] font-bold transition"
                                                                    >
                                                                        بێبەرامبەر (٠)
                                                                    </button>
                                                                    {hasCustomRent && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => {
                                                                                updateVendorCustomRent(vendor.id, null);
                                                                                setCustomRentMap(prev => ({ ...prev, [vendor.id]: '' }));
                                                                            }}
                                                                            className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-700 text-gray-600 hover:text-white border border-gray-200 text-[11px] font-bold transition"
                                                                        >
                                                                            گەڕانەوە بۆ نرخی ئاسایی
                                                                        </button>
                                                                    )}
                                                                </div>

                                                                <div className="flex items-center gap-2">
                                                                    <input
                                                                        type="number"
                                                                        min="0"
                                                                        placeholder={`نرخی تایبەت بنووسە (نرخی ئاسایی: ${defaultRent.toLocaleString()} د.ع)`}
                                                                        value={customRentMap[vendor.id] ?? ''}
                                                                        onChange={(e) => setCustomRentMap(prev => ({ ...prev, [vendor.id]: e.target.value }))}
                                                                        className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-purple-500 outline-none font-bold"
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => {
                                                                            if (customRentMap[vendor.id] === undefined || customRentMap[vendor.id] === '') return;
                                                                            updateVendorCustomRent(vendor.id, customRentMap[vendor.id]);
                                                                            setCustomRentMap(prev => ({ ...prev, [vendor.id]: '' }));
                                                                        }}
                                                                        className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition whitespace-nowrap"
                                                                    >
                                                                        دانانی کرێی تایبەت
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            {/* تێبینی تایبەتی ئەدمین */}
                                                            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                                                                <input
                                                                    type="text"
                                                                    placeholder="تێبینی خاوەنی ماڵپەڕ (بۆ نموونە: بە FIB پارەی مانگی ١١ی داوە)..."
                                                                    value={noteValue}
                                                                    onChange={(e) => setVendorNotesMap(prev => ({ ...prev, [vendor.id]: e.target.value }))}
                                                                    className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 outline-none"
                                                                />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateVendorAdminNote(vendor.id, noteValue)}
                                                                    className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-blue-600 text-gray-700 hover:text-white text-xs font-bold transition whitespace-nowrap border border-gray-200"
                                                                >
                                                                    <i className="fa-solid fa-floppy-disk ml-1"></i> سەیڤی تێبینی
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            {filteredVendors.length === 0 && (
                                                <div className="col-span-full text-center py-10 text-gray-400 font-bold">
                                                    هیچ فرۆشیارێک لەم بەشەدا نەدۆزرایەوە.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}

                            {adminTab === 'customers' && (
                                <div>
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                                        <h2 className="text-xl sm:text-2xl font-bold flex items-center gap-3">
                                            <div className="bg-green-100 p-2 rounded-xl"><i className="fa-solid fa-users text-green-600"></i></div>
                                            لیستی هەموو کڕیاران
                                        </h2>
                                        
                                        <div className="relative w-full sm:w-64">
                                            <i className="fa-solid fa-magnifying-glass absolute right-3 top-3 text-gray-400"></i>
                                            <input 
                                                type="text" 
                                                placeholder="گەڕان بۆ کڕیار یان مۆبایل..." 
                                                value={adminCustomerSearch}
                                                onChange={(e) => setAdminCustomerSearch(e.target.value)}
                                                className="w-full pr-10 pl-4 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 outline-none focus:border-green-500 focus:bg-white transition"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {Object.values(customerProfiles)
                                            .filter(customer => 
                                                (customer.name || '').toLowerCase().includes(adminCustomerSearch.toLowerCase()) || 
                                                (customer.phone || '').includes(adminCustomerSearch)
                                            )
                                            .map(customer => (
                                            <div key={customer.id} className="p-4 sm:p-5 border border-gray-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between bg-gray-50 hover:bg-white hover:shadow-md transition gap-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex justify-center items-center font-bold text-lg border border-blue-200 shrink-0">
                                                        {customer.name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-gray-800">{customer.name}</p>
                                                        <p className="text-xs text-blue-600 font-bold mt-1" dir="ltr"><i className="fa-solid fa-phone mr-1"></i> {customer.phone}</p>
                                                    </div>
                                                </div>
                                                <div className="bg-gray-100 p-2 sm:p-3 rounded-xl border border-gray-200 sm:max-w-[50%]">
                                                    <p className="text-[10px] text-gray-500 font-bold flex items-start gap-1.5 leading-relaxed">
                                                        <i className="fa-solid fa-location-dot mt-0.5 text-gray-400"></i> {customer.address}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                        
                                        {Object.values(customerProfiles).filter(customer => 
                                            (customer.name || '').toLowerCase().includes(adminCustomerSearch.toLowerCase()) || 
                                            (customer.phone || '').includes(adminCustomerSearch)
                                        ).length === 0 && (
                                            <div className="text-center py-10 text-gray-400 font-bold">
                                                {adminCustomerSearch ? 'هیچ کڕیارێک بەم زانیارییانە نەدۆزرایەوە.' : 'هیچ کڕیارێک تۆمار نەکراوە.'}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {adminTab === 'products' && (
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-orange-100 p-2 rounded-xl"><i className="fa-solid fa-boxes-stacked text-orange-600"></i></div>
                                        کۆنترۆڵی هەموو کاڵاکان
                                    </h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {products.map(p => {
                                            const vendorName = vendorProfiles[p.vendor_id]?.name || 'نەناسراو';
                                            const pImages = p.image_url ? p.image_url.split(',').filter(u=>u) : [];
                                            const firstImg = pImages.length > 0 ? pImages[0] : null;

                                            return (
                                                <div key={p.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-2xl hover:shadow-md transition bg-white">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden shrink-0 border border-gray-200">
                                                            {firstImg ? <img src={firstImg} className="w-full h-full object-cover" /> : <i className="fa-solid fa-image text-gray-300 w-full h-full flex justify-center items-center"></i>}
                                                        </div>
                                                        <div className="overflow-hidden">
                                                            <p className="font-bold text-gray-800 text-sm truncate max-w-[150px]" title={p.name}>{p.name}</p>
                                                            <p className="text-[10px] text-gray-500 mt-0.5 truncate max-w-[150px]"><i className="fa-solid fa-store text-gray-400 ml-1"></i> {vendorName}</p>
                                                            <p className="text-xs text-blue-600 font-bold mt-1">{Number(p.price).toLocaleString()} د.ع</p>
                                                        </div>
                                                    </div>
                                                    <button onClick={() => handleDeleteProduct(p.id, p.image_url)} className="text-red-500 bg-red-50 hover:bg-red-500 hover:text-white w-10 h-10 flex justify-center items-center rounded-xl transition border border-red-100 shadow-sm shrink-0" title="سڕینەوەی کاڵا بە زۆرەملێ">
                                                        <i className="fa-solid fa-trash-can"></i>
                                                    </button>
                                                </div>
                                            );
                                        })}
                                        {products.length === 0 && <p className="col-span-full text-center py-10 text-gray-400 font-bold">هیچ کاڵایەک لە بازاڕدا نییە.</p>}
                                    </div>
                                </div>
                            )}

                            {adminTab === 'orders' && (
                                <div>
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-receipt text-blue-600"></i></div>
                                        هەموو پسوڵەی داواکارییەکان
                                    </h2>
                                    <div className="space-y-5">
                                        {allOrders.map((order, idx) => {
                                            const itemsArray = typeof order.items === 'string' ? JSON.parse(order.items) : (order.items || []);
                                            
                                            return (
                                                <div key={idx} className="p-4 sm:p-5 border border-gray-200 rounded-2xl shadow-sm bg-white flex flex-col gap-4">
                                                    
                                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-4 gap-4">
                                                        <div>
                                                            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                                                                <i className="fa-solid fa-user text-blue-500"></i> {order.customer_name}
                                                            </h3>
                                                            <div className="flex flex-wrap items-center gap-4 mt-2">
                                                                <p className="text-sm text-gray-500 font-bold" dir="ltr"><i className="fa-solid fa-phone text-gray-400 mr-1"></i> {order.customer_phone}</p>
                                                                <p className="text-sm text-gray-500 font-bold"><i className="fa-solid fa-location-dot text-gray-400 mr-1"></i> {order.customer_address}</p>
                                                            </div>
                                                        </div>
                                                        
                                                        <div className="text-left bg-blue-50/50 p-3 rounded-xl border border-blue-100 w-full sm:w-auto text-center sm:text-left">
                                                            <span className="text-blue-700 font-bold text-sm block mb-1">
                                                                کۆی گشتی (بە کرێی گەیاندنەوە): {Number(order.total).toLocaleString()} د.ع
                                                            </span>
                                                            <span className="text-[10px] text-gray-400"><i className="fa-regular fa-clock"></i> {new Date(order.created_at).toLocaleString('ku-IQ')}</span>
                                                        </div>
                                                    </div>
                                                    
                                                    <div>
                                                        <h4 className="font-bold text-gray-700 text-sm mb-3">وردەکاری کاڵا کڕدراوەکان:</h4>
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                            {itemsArray.map((item, i) => {
                                                                const pImages = item.image_url ? item.image_url.split(',').filter(u=>u) : [];
                                                                const firstImg = pImages.length > 0 ? pImages[0] : null;
                                                                const vendorName = vendorProfiles[item.vendor_id]?.name || 'نەناسراو';
                                                                const itemPrice = getFinalPrice(item.price, item.discount);
                                                                
                                                                return (
                                                                    <div key={i} className="flex items-center gap-3 bg-gray-50 hover:bg-gray-100 transition p-2.5 rounded-xl border border-gray-200">
                                                                        <div className="w-14 h-14 bg-white rounded-lg border border-gray-200 overflow-hidden shrink-0 flex items-center justify-center">
                                                                            {firstImg ? <img src={firstImg} className="w-full h-full object-cover" /> : <i className="fa-solid fa-image text-gray-300"></i>}
                                                                        </div>
                                                                        <div className="overflow-hidden flex-1">
                                                                            <p className="font-bold text-sm text-gray-800 truncate" title={item.name}>{item.name}</p>
                                                                            <p className="text-[10px] text-gray-500 mt-0.5"><i className="fa-solid fa-store text-gray-400 ml-1"></i> فرۆشیار: {vendorName}</p>
                                                                            <div className="flex justify-between items-center mt-1">
                                                                                <p className="text-blue-600 text-xs font-bold" dir="ltr">
                                                                                    {item.quantity} × {Number(itemPrice).toLocaleString()}
                                                                                </p>
                                                                                {item.selectedSize && <span className="text-[10px] bg-white border border-gray-200 px-1.5 py-0.5 rounded font-bold">سایز: {item.selectedSize}</span>}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        {allOrders.length === 0 && (
                                            <div className="text-center py-16 text-gray-400 font-bold bg-white rounded-2xl border border-dashed border-gray-200">
                                                <i className="fa-solid fa-receipt text-5xl mb-4 text-gray-200"></i>
                                                <p>هێشتا هیچ کڕینێک لە سیستەمدا تۆمار نەکراوە.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

{adminTab === 'categories' && (
    <div className="animate-toast-center">
        <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
            <div className="bg-teal-100 p-2 rounded-xl"><i className="fa-solid fa-tags text-teal-600"></i></div>
            بەڕێوەبردنی بەشەکانی فرۆشگا
        </h2>

        <form onSubmit={onCategorySubmit} className="bg-gray-50 p-5 sm:p-6 rounded-3xl border border-gray-200 mb-8 space-y-5">
            <h3 className="font-bold text-gray-800 text-base">زیادکردنی بەشێکی نوێ</h3>

            <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">ناوی بەش</label>
                <input
                    type="text"
                    required
                    placeholder="بۆ نموونە: مۆبایل و ئەلیکترۆنیات، جوانکاری، ناوماڵ..."
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="w-full p-3.5 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
                />
            </div>

            <div>
                <label className="block text-xs font-bold text-gray-600 mb-2">ئایکۆنێک هەڵبژێرە</label>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 gap-2">
                    {categoryIcons.map((item) => (
                        <button
                            key={item.icon}
                            type="button"
                            onClick={() => setCatIcon(item.icon)}
                            className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                                catIcon === item.icon
                                    ? 'bg-blue-600 border-blue-600 text-white shadow-md scale-105'
                                    : 'bg-white border-gray-200 text-gray-600 hover:bg-blue-50 hover:border-blue-200'
                            }`}
                            title={item.label}
                        >
                            <i className={`fa-solid ${item.icon} text-base`}></i>
                            <span className="text-[9px] font-bold truncate max-w-full">{item.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-200 transition flex items-center justify-center gap-2"
            >
                <i className="fa-solid fa-plus-circle"></i> زیادکردنی بەش
            </button>
        </form>

        <h3 className="font-bold text-gray-800 text-base mb-4">بەشە بەردەستەکان ({categories?.length || 0})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories?.map((cat) => {
                const count = products.filter(p => p.category === cat.slug).length;
                return (
                    <div key={cat.slug} className="p-4 bg-white border border-gray-200 rounded-2xl flex items-center justify-between gap-3 shadow-sm hover:shadow-md transition">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl shrink-0 border border-blue-100">
                                <i className={`fa-solid ${cat.icon || 'fa-tag'}`}></i>
                            </div>
                            <div className="overflow-hidden">
                                <p className="font-bold text-gray-800 truncate">{cat.name}</p>
                                <p className="text-xs text-gray-400 font-bold mt-0.5">{count} کاڵا</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleDeleteCategory(cat)}
                            className="w-9 h-9 bg-red-50 hover:bg-red-500 text-red-500 hover:text-white rounded-xl flex items-center justify-center transition border border-red-100 shrink-0"
                            title="سڕینەوەی بەش"
                        >
                            <i className="fa-solid fa-trash-can text-sm"></i>
                        </button>
                    </div>
                );
            })}
        </div>
    </div>
)}

                    {adminTab === 'banners' && (
                        <div className="animate-toast-center">
                            <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                <div className="bg-pink-100 p-2 rounded-xl"><i className="fa-solid fa-images text-pink-600"></i></div>
                                بەڕێوەبردنی بانەرەکانی ڕیکلام
                            </h2>

                            <form onSubmit={onBannerSubmit} className="bg-gray-50 p-5 sm:p-6 rounded-3xl border border-gray-200 mb-8 space-y-5">
    <h3 className="font-bold text-gray-800 text-base">زیادکردنی بانەری پڕۆفیشناڵ</h3>

    <div>
        <label className="block text-xs font-bold text-gray-600 mb-2">جۆری پیشاندانی بانەر</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
                type="button"
                onClick={() => setBannerType('main')}
                className={`p-3.5 rounded-2xl border-2 text-right transition flex items-center gap-3 ${
                    bannerType === 'main'
                        ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-sm'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
            >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bannerType === 'main' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                    <i className="fa-solid fa-panorama"></i>
                </div>
                <div>
                    <p className="font-bold text-xs sm:text-sm">بانەری سەرەکی (گەورە - سلایدەر)</p>
                    <p className="text-[10px] opacity-75 mt-0.5">لە بەشی سەرەکی لای ڕاست دەجووڵێت</p>
                </div>
            </button>

            <button
                type="button"
                onClick={() => setBannerType('side')}
                className={`p-3.5 rounded-2xl border-2 text-right transition flex items-center gap-3 ${
                    bannerType === 'side'
                        ? 'border-purple-600 bg-purple-50 text-purple-800 shadow-sm'
                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
            >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${bannerType === 'side' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                    <i className="fa-solid fa-table-columns"></i>
                </div>
                <div>
                    <p className="font-bold text-xs sm:text-sm">کارتی لاوەکی (بچووک - جێگیر)</p>
                    <p className="text-[10px] opacity-75 mt-0.5">تا ٢ کارت لە تەنیشت بانەرە گەورەکە دەردەکەوێت</p>
                </div>
            </button>
        </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5">تاگی سەرەوە (ئارەزوومەندانە)</label>
            <input
                type="text"
                placeholder="بۆ نموونە: ئۆفەری تایبەت 🔥"
                value={bannerBadge}
                onChange={(e) => setBannerBadge(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
            />
        </div>
        <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5">سەردێڕی سەرەکی</label>
            <input
                type="text"
                placeholder="بۆ نموونە: داشکاندنی گەورەی وەرز!"
                value={bannerTitle}
                onChange={(e) => setBannerTitle(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
            />
        </div>
        <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5">ژێرنووس (وردەکاری)</label>
            <input
                type="text"
                placeholder="بۆ نموونە: تا ٪٥٠ داشکاندن لەسەر هەموو کاڵاکان"
                value={bannerSubtitle}
                onChange={(e) => setBannerSubtitle(e.target.value)}
                className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
            />
        </div>
        <div className="grid grid-cols-2 gap-2">
            <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">نووسینی دوگمە</label>
                <input
                    type="text"
                    placeholder="ئێستا بیبینە"
                    value={bannerBtnText}
                    onChange={(e) => setBannerBtnText(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
                />
            </div>
            <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">بەشی مەبەست</label>
                <select
                    value={bannerCategory}
                    onChange={(e) => setBannerCategory(e.target.value)}
                    className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
                >
                    <option value="all">هەموو بەشەکان</option>
                    {categories?.map(cat => (
                        <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                    ))}
                </select>
            </div>
        </div>
    </div>

    <div>
        <label className="block text-xs font-bold text-gray-600 mb-1.5">
            ڕیکلام بۆ دوکانێکی دیاریکراو (ئارەزوومەندانە)
        </label>
        <select
            value={bannerVendorId}
            onChange={(e) => {
                setBannerVendorId(e.target.value);
                if (e.target.value) setBannerCategory('all');
            }}
            className="w-full p-3 rounded-xl border border-gray-200 bg-white outline-none focus:border-blue-500 text-sm"
        >
            <option value="">هیچ دوکانێک (تەنها بەپێی بەش کار بکات)</option>
            {Object.values(vendorProfiles).map(vendor => (
                <option key={vendor.id} value={vendor.id}>
                    {vendor.name || 'دوکانی بێ ناو'} {vendor.is_approved ? '' : '(ڕاگیراوە)'}
                </option>
            ))}
        </select>
        <p className="text-[11px] text-gray-400 mt-1">
            ئەگەر دوکانێک هەڵبژێریت، کاتێک کڕیار کلیک لە بانەرەکە دەکات ڕاستەوخۆ دەچێتە ناو دوکانی ئەو فرۆشیارە.
        </p>
    </div>                    

    <div>
        <label className="block text-xs font-bold text-gray-600 mb-1.5">وێنەی بانەر (باشترە پان بێت وەک 1200x400)</label>
        <div className="relative border-2 border-dashed border-blue-300 bg-white rounded-2xl p-4 flex flex-col items-center justify-center hover:bg-blue-50/40 transition cursor-pointer overflow-hidden min-h-[120px]">
            <div className="text-center text-gray-400 py-2">
                <i className="fa-solid fa-cloud-arrow-up text-3xl text-blue-500 mb-1.5"></i>
                <p className="text-xs font-bold text-gray-600">
                    {bannerFile ? `وێنە هەڵبژێردرا: ${bannerFile.name}` : 'کلیک بکە بۆ هەڵبژاردنی وێنەی بانەر'}
                </p>
            </div>
            <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                        setBannerFile(file);
                        setBannerPreview(URL.createObjectURL(file));
                    }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
            />
        </div>
    </div>

    {/* پێشاندانی ڕاستەوخۆ (Live Preview) */}
    {bannerPreview && (
        <div>
            <p className="text-xs font-bold text-blue-600 mb-2"><i className="fa-solid fa-eye ml-1"></i> پێشاندانی شێوەی کۆتایی لە فرۆشگادا:</p>
            <div className="relative w-full h-48 sm:h-60 rounded-2xl overflow-hidden shadow-md bg-gray-900">
                <img src={bannerPreview} alt="preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/45 to-transparent flex flex-col justify-center px-6 text-white">
                    <div className="max-w-md">
                        {bannerBadge && (
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 backdrop-blur-md border border-white/30 mb-2">
                                {bannerBadge}
                            </span>
                        )}
                        {bannerTitle && <h4 className="text-lg sm:text-2xl font-black">{bannerTitle}</h4>}
                        {bannerSubtitle && <p className="text-xs text-gray-200 mt-1 line-clamp-2">{bannerSubtitle}</p>}
                        {bannerBtnText && (
                            <span className="mt-3 inline-flex items-center gap-1.5 bg-white text-gray-900 font-bold text-xs px-4 py-2 rounded-xl">
                                {bannerBtnText} <i className="fa-solid fa-arrow-left text-[10px]"></i>
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )}

    <button
        type="submit"
        disabled={uploadingImage || !bannerFile}
        className="w-full sm:w-auto px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-md shadow-blue-200 transition disabled:opacity-50 flex items-center justify-center gap-2"
    >
        {uploadingImage ? (
            <><i className="fa-solid fa-spinner fa-spin"></i> چاوەڕێ بکە...</>
        ) : (
            <><i className="fa-solid fa-plus-circle"></i> زیادکردنی بانەر</>
        )}
    </button>
</form>

                            {/* لیستی بانەرە زیادکراوەکان */}
                            <h3 className="font-bold text-gray-800 text-base mb-4">بانەرە چالاکەکان ({banners?.length || 0})</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {banners?.map((banner) => (
                                    <div key={banner.id} className="relative rounded-2xl overflow-hidden border border-gray-200 shadow-sm group h-44 bg-gray-100">
                                        <img src={banner.image_url} alt={banner.title || 'بانەر'} className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
                                        {banner.target_vendor_id && vendorProfiles[banner.target_vendor_id] && (
                                        <span className="inline-flex items-center gap-1 bg-blue-600/90 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg w-fit mb-1.5 shadow-sm">
                                            <i className="fa-solid fa-store"></i>
                                            دوکانی: {vendorProfiles[banner.target_vendor_id].name}
                                        </span>
                                    )}
                                            {banner.title && <p className="font-bold text-base truncate">{banner.title}</p>}
                                            {banner.subtitle && <p className="text-xs text-gray-200 truncate mt-0.5">{banner.subtitle}</p>}
                                        </div>
                                        <button
                                            onClick={() => handleDeleteBanner(banner.id)}
                                            className="absolute top-3 left-3 w-9 h-9 bg-red-500/90 hover:bg-red-600 text-white rounded-xl flex items-center justify-center shadow-md transition"
                                            title="سڕینەوەی بانەر"
                                        >
                                            <i className="fa-solid fa-trash-can text-sm"></i>
                                        </button>

                                        <span className={`absolute top-3 right-3 text-[10px] font-extrabold px-2.5 py-1 rounded-lg shadow-md backdrop-blur-md border border-white/20 ${
                                            banner.banner_type === 'side'
                                                ? 'bg-purple-600/90 text-white'
                                                : 'bg-blue-600/90 text-white'
                                        }`}>
                                            {banner.banner_type === 'side' ? 'کارتی لاوەکی بچووک' : 'بانەری سەرەکی گەورە'}
                                        </span>    

                                    </div>
                                ))}

                                {(!banners || banners.length === 0) && (
                                    <div className="col-span-full text-center py-12 text-gray-400 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                        <i className="fa-regular fa-images text-4xl mb-2 text-gray-300"></i>
                                        <p className="text-sm font-bold">هێشتا هیچ بانەرێک زیاد نەکراوە.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                            {adminTab === 'settings' && (
                                <div className="animate-toast-center">
                                    <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                        <div className="bg-gray-100 p-2 rounded-xl"><i className="fa-solid fa-gear text-gray-600"></i></div>
                                        ڕێکخستنە گشتییەکانی سیستەم
                                    </h2>
                                    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-sm max-w-2xl">
                                        
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">کرێی گەیاندنی کاڵا بۆ کڕیاران (دینار)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-truck absolute right-4 top-4 text-gray-400"></i>
                                                    <input 
                                                        type="number" 
                                                        min="0"
                                                        value={adminSettings.deliveryFee} 
                                                        onChange={e => setAdminSettings({...adminSettings, deliveryFee: Number(e.target.value)})} 
                                                        className="w-full p-3.5 pr-12 rounded-xl border border-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition" 
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-500 mt-2 font-medium"><i className="fa-solid fa-circle-info text-blue-400 ml-1"></i> ئەم نرخە لە کاتی پارەدان بۆ سەبەتەی کڕیار زیاد دەبێت.</p>
                                            </div>

                                            <div className="border-t border-gray-100 pt-6">
                                                <label className="block text-sm font-bold text-gray-700 mb-2">ڕێژەی قازانجی ماڵپەڕ لە فرۆشیاران (٪)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-percent absolute right-4 top-4 text-gray-400"></i>
                                                    <input 
                                                        type="number" 
                                                        min="0" 
                                                        max="100" 
                                                        value={adminSettings.commissionRate} 
                                                        onChange={e => setAdminSettings({...adminSettings, commissionRate: Number(e.target.value)})} 
                                                        className="w-full p-3.5 pr-12 rounded-xl border border-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition" 
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-500 mt-2 font-medium"><i className="fa-solid fa-circle-info text-blue-400 ml-1"></i> بۆ نموونە 5 بنووسە بۆ ٪٥. ئەمە تەنها بۆ هەژمارکردنی قازانجی تۆیە لە بەشی ئامارەکان.</p>
                                            </div>
                                        </div>

                                        <div className="border-t border-gray-100 pt-6">
                                                <label className="block text-sm font-bold text-gray-700 mb-2">کرێی مانگانەی دوکان (دینار)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-money-bill-wave absolute right-4 top-4 text-gray-400"></i>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={adminSettings.monthlyRentFee ?? 25000}
                                                        onChange={e => setAdminSettings({ ...adminSettings, monthlyRentFee: Number(e.target.value) })}
                                                        className="w-full p-3.5 pr-12 rounded-xl border border-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-500 mt-2 font-medium">ئەم نرخە لای فرۆشیارەکان و لە ئاماری داهاتی کرێدا پیشان دەدرێت.</p>
                                            </div>

                                            <div className="border-t border-gray-100 pt-6">
                                                <label className="block text-sm font-bold text-gray-700 mb-2">ماوەی تاقیکردنەوەی بێبەرامبەر بۆ فرۆشیاری نوێ (بە ڕۆژ)</label>
                                                <div className="relative">
                                                    <i className="fa-solid fa-gift absolute right-4 top-4 text-gray-400"></i>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={adminSettings.freeTrialDays ?? 0}
                                                        onChange={e => setAdminSettings({ ...adminSettings, freeTrialDays: Number(e.target.value) })}
                                                        className="w-full p-3.5 pr-12 rounded-xl border border-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-500 mt-2 font-medium">ئەگەر 0 بنووسیت، دوکانی نوێ بە ڕاگیراوی دروست دەبێت تا خۆت چالاکی دەکەیت. ئەگەر 7 یان 14 بنووسیت، خۆکارانە ئەوەندە ڕۆژە بێبەرامبەر دەبێت.</p>
                                            </div>

                                            <div className="border-t border-gray-100 pt-6">
                                                <label className="block text-sm font-bold text-gray-700 mb-2">ژمارەی واتسئەپی خاوەنی ماڵپەڕ (بۆ نوێکردنەوەی کرێ)</label>
                                                <div className="relative">
                                                    <i className="fa-brands fa-whatsapp absolute right-4 top-4 text-green-500"></i>
                                                    <input
                                                        type="tel"
                                                        dir="ltr"
                                                        placeholder="07501234567"
                                                        value={adminSettings.adminWhatsapp || ''}
                                                        onChange={e => setAdminSettings({ ...adminSettings, adminWhatsapp: e.target.value })}
                                                        className="w-full p-3.5 pr-12 rounded-xl border border-gray-300 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                                                    />
                                                </div>
                                                <p className="text-[10px] text-gray-500 mt-2 font-medium">کاتێک فرۆشیارێک کلیک لە دوگمەی نوێکردنەوەی بەشداریکردن دەکات، نامەکەی بۆ ئەم ژمارەیە دێت.</p>
                                            </div>

                                        <button
                                            onClick={() => updateAdminSettings(adminSettings)}
                                            className="mt-8 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-md shadow-blue-200 transition flex justify-center items-center gap-2 cursor-pointer"
                                        >
                                            <i className="fa-solid fa-floppy-disk text-lg"></i>
                                            <span>پاشەکەوتکردنی گۆڕانکارییەکان</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                    
                );
}

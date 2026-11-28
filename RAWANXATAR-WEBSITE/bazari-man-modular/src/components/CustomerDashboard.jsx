import React, { useState, useEffect } from 'react';
import ChatView from './ChatView';
import StoreStories from './StoreStories';

export default function CustomerDashboard({ app }) {
  const { banners, categories, supabaseDb, role, setRole, currentUser, setCurrentUser, cart, setCart, wishlist, setWishlist, adminSettings, setAdminSettings, reviews, setReviews, messages, setMessages, activeChat, setActiveChat, newMessage, setNewMessage, chatEndRef, products, setProducts, vendorProfiles, isVendorActive, setVendorProfiles, customerProfiles, setCustomerProfiles, notifications, setNotifications, allOrders, setAllOrders, loading, setLoading, uploadingImage, setUploadingImage, authMode, setAuthMode, authType, setAuthType, authForm, setAuthForm, activeTab, setActiveTab, activeVendorFilter, setActiveVendorFilter, searchQuery, setSearchQuery, adminVendorSearch, setAdminVendorSearch, adminCustomerSearch, setAdminCustomerSearch, isCartOpen, setIsCartOpen, isCheckoutOpen, setIsCheckoutOpen, sizeModal, setSizeModal, imageModal, setImageModal, reviewModal, setReviewModal, newReview, setNewReview, vendorTab, setVendorTab, customerTab, setCustomerTab, adminTab, setAdminTab, newProduct, setNewProduct, editingProduct, setEditingProduct, checkoutForm, setCheckoutForm, customerProfileForm, setCustomerProfileForm, showToast, setShowToast, toastMessage, setToastMessage, isInitialNotifLoad, prevNotifCountRef, lastViewedNotifCount, setLastViewedNotifCount, hasProcessedSharedLink, setHasProcessedSharedLink, getFinalPrice, fetchMessages, fetchData, getVendorRating, getProductRating, handleRegister, handleLogin, logout, handleBuyClick, toggleWishlist, handleShare, addToCart, removeFromCart, cartTotal, deliveryFee, grandTotal, openCheckout, handleCheckout, uploadImageToStorage, handleProductImageUpload, removeProductImage, handleLogoUpload, handleAddProduct, handleUpdateProduct, handleDeleteProduct, handleProfileUpdate, handleCustomerProfileUpdate, updateStoreName, handleUpdateOrderStatus, submitReview, toggleVendorApproval, startChatWithVendor, sendMessage, totalRevenue, totalItemsSold, productSales, myNotifs, myProducts, topSelling, categoryProducts, searchedProducts, displayedProducts, vendorsInCurrentCategory, chatContacts, myTotalOrdersCount, unreadOrdersCount, unreadMessagesCount } = app;

  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState(null);
  
  const mainBanners = (banners || []).filter(b => b.banner_type !== 'side');
  const sideBanners = (banners || []).filter(b => b.banner_type === 'side').slice(0, 2);
  
  useEffect(() => {
      setCurrentBannerIdx(0);
  }, [mainBanners.length]);
  
  useEffect(() => {
      if (mainBanners.length <= 1 || isBannerPaused) return;
      const timer = setInterval(() => {
          setCurrentBannerIdx(prev => (prev + 1) % mainBanners.length);
      }, 5000);
      return () => clearInterval(timer);
  }, [mainBanners.length, isBannerPaused]);

const handleBannerClick = (banner) => {
    const legacyMap = {
        '': 'all',
        'جلوبەرگ': 'clothing',
        'ئێکسسوارات': 'accessories',
        'پارچەی ئۆتۆمبێل': 'car-parts'
    };
    const rawTarget = banner?.target_category || 'all';
    const target = legacyMap[rawTarget] || rawTarget;

    if (typeof setSearchQuery === 'function') setSearchQuery('');

    if (banner?.target_vendor_id) {
        if (typeof setActiveTab === 'function') setActiveTab('all');
        if (typeof setActiveVendorFilter === 'function') setActiveVendorFilter(banner.target_vendor_id);
    } else {
        if (typeof setActiveTab === 'function') setActiveTab(target);
        if (typeof setActiveVendorFilter === 'function') setActiveVendorFilter('all');
    }

    window.scrollTo({ top: 360, behavior: 'smooth' });
};

const [selectedProductModal, setSelectedProductModal] = useState(null);
const [modalImgIdx, setModalImgIdx] = useState(0);

const openProductDetails = (product) => {
    setSelectedProductModal(product);
    setModalImgIdx(0);
};  

const [sortBy, setSortBy] = useState('newest');

const sortedProducts = [...displayedProducts].sort((a, b) => {
    if (sortBy === 'price-asc') {
        return Number(getFinalPrice(a.price, a.discount)) - Number(getFinalPrice(b.price, b.discount));
    }
    if (sortBy === 'price-desc') {
        return Number(getFinalPrice(b.price, b.discount)) - Number(getFinalPrice(a.price, a.discount));
    }
    if (sortBy === 'discount') {
        return Number(b.discount || 0) - Number(a.discount || 0);
    }
    if (sortBy === 'rating') {
        const ratingA = Number(getProductRating(a.id)?.avg || 0);
        const ratingB = Number(getProductRating(b.id)?.avg || 0);
        return ratingB - ratingA;
    }
    return new Date(b.created_at || 0) - new Date(a.created_at || 0);
});  

  return (
                    <div>
                        {customerTab === 'shop' ? (
                            <div className="pb-24 md:pb-0">

{(mainBanners.length > 0 || sideBanners.length > 0) && (
    <div className={`grid grid-cols-1 ${mainBanners.length > 0 && sideBanners.length > 0 ? 'lg:grid-cols-3' : ''} gap-2.5 sm:gap-3.5 mb-5`}>
        <style>{`
            @keyframes bannerProgressAnim {
                from { width: 0%; }
                to { width: 100%; }
            }
        `}</style>

        {/* بەشی ڕاست: بانەری سەرەکی گەورە (سلایدەر) */}
        {mainBanners.length > 0 && (
            <div
                onMouseEnter={() => setIsBannerPaused(true)}
                onMouseLeave={() => setIsBannerPaused(false)}
                onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                onTouchEnd={(e) => {
                    if (touchStartX === null || mainBanners.length <= 1) return;
                    const diff = touchStartX - e.changedTouches[0].clientX;
                    if (Math.abs(diff) > 40) {
                        setCurrentBannerIdx(prev =>
                            diff > 0
                                ? (prev + 1) % mainBanners.length
                                : (prev - 1 + mainBanners.length) % mainBanners.length
                        );
                    }
                    setTouchStartX(null);
                }}
                className={`${sideBanners.length > 0 ? 'lg:col-span-2' : 'w-full'} relative h-40 sm:h-52 md:h-[260px] rounded-[2rem] overflow-hidden shadow-xl shadow-gray-900/10 border border-gray-200/70 group select-none bg-gray-950`}
            >
                {mainBanners.map((banner, idx) => {
                    const isActive = idx === currentBannerIdx;
                    const hasText = Boolean(banner.badge_text || banner.title || banner.subtitle);
                    const linkedVendor = banner.target_vendor_id ? vendorProfiles[banner.target_vendor_id] : null;

                    return (
                        <div
                            key={banner.id || idx}
                            onClick={() => handleBannerClick(banner)}
                            className={`absolute inset-0 transition-opacity duration-700 ease-in-out cursor-pointer ${
                                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                            }`}
                        >
                            <img
                                src={banner.image_url}
                                alt={banner.title || 'ڕیکلام'}
                                className={`w-full h-full object-cover transition-transform duration-[6500ms] ease-out ${
                                    isActive ? 'scale-105' : 'scale-100'
                                }`}
                            />

                            {hasText ? (
                                <>
                                    <div className="absolute inset-0 bg-gradient-to-l from-gray-950/90 via-gray-900/50 to-transparent" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/15" />
                                </>
                            ) : (
                                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                            )}

                            {linkedVendor && (
                                <div className="absolute top-3.5 right-3.5 sm:top-5 sm:right-6 z-20 flex items-center gap-2 bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/25 pl-3.5 pr-1.5 py-1.5 rounded-full text-white shadow-lg transition">
                                    {linkedVendor.logo_url ? (
                                        <img
                                            src={linkedVendor.logo_url}
                                            alt={linkedVendor.name}
                                            className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-white/40 bg-white"
                                        />
                                    ) : (
                                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-blue-600 flex items-center justify-center text-[10px]">
                                            <i className="fa-solid fa-store"></i>
                                        </div>
                                    )}
                                    <span className="text-[11px] sm:text-xs font-extrabold truncate max-w-[140px] sm:max-w-[200px]">
                                        {linkedVendor.name}
                                    </span>
                                    <span className="text-[9px] font-bold bg-amber-400 text-gray-950 px-1.5 py-0.5 rounded-full">
                                        تایبەت
                                    </span>
                                </div>
                            )}

                            <div
                                className={`absolute inset-0 flex flex-col px-6 sm:px-10 text-white ${
                                    hasText ? 'justify-center pt-6 sm:pt-4' : 'justify-end pb-12 sm:pb-14'
                                }`}
                            >
                                <div className="max-w-lg">
                                    {banner.badge_text && (
                                        <span
                                            className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-extrabold bg-white/15 backdrop-blur-md border border-white/30 text-white mb-2.5 shadow-sm transition-all duration-500 ${
                                                isActive ? 'translate-y-0 opacity-100 delay-100' : 'translate-y-3 opacity-0'
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                                            {banner.badge_text}
                                        </span>
                                    )}

                                    {banner.title && (
                                        <h2
                                            className={`text-xl sm:text-3xl md:text-4xl font-black leading-tight tracking-tight drop-shadow-lg transition-all duration-700 ${
                                                isActive ? 'translate-y-0 opacity-100 delay-150' : 'translate-y-5 opacity-0'
                                            }`}
                                        >
                                            {banner.title}
                                        </h2>
                                    )}

                                    {banner.subtitle && (
                                        <p
                                            className={`text-xs sm:text-sm md:text-base text-gray-200/95 mt-2 line-clamp-2 leading-relaxed max-w-md drop-shadow transition-all duration-700 ${
                                                isActive ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-5 opacity-0'
                                            }`}
                                        >
                                            {banner.subtitle}
                                        </p>
                                    )}

                                    {banner.button_text && (
                                        <div
                                            className={`mt-4 transition-all duration-700 ${
                                                isActive ? 'translate-y-0 opacity-100 delay-300' : 'translate-y-5 opacity-0'
                                            }`}
                                        >
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleBannerClick(banner);
                                                }}
                                                className="group/btn inline-flex items-center gap-2.5 bg-white text-gray-950 hover:bg-[#5a2675] hover:text-white font-extrabold text-xs sm:text-sm px-5 py-2.5 rounded-2xl shadow-xl shadow-black/25 transition-all duration-300 active:scale-95"
                                            >
                                                <span>{banner.button_text}</span>
                                                <i className="fa-solid fa-arrow-left text-xs transition-transform duration-300 group-hover/btn:-translate-x-1"></i>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {mainBanners.length > 1 && (
                    <>
                        <div
                            dir="ltr"
                            className="absolute top-3.5 left-3.5 sm:top-5 sm:left-6 z-20 bg-black/40 backdrop-blur-md text-white/95 border border-white/20 px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wider"
                        >
                            {currentBannerIdx + 1} / {mainBanners.length}
                        </div>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentBannerIdx((currentBannerIdx - 1 + mainBanners.length) % mainBanners.length);
                            }}
                            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-black/30 hover:bg-white text-white hover:text-gray-950 backdrop-blur-md border border-white/25 rounded-2xl items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 active:scale-90"
                            title="پێشوو"
                        >
                            <i className="fa-solid fa-chevron-right text-xs"></i>
                        </button>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setCurrentBannerIdx((currentBannerIdx + 1) % mainBanners.length);
                            }}
                            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-black/30 hover:bg-white text-white hover:text-gray-950 backdrop-blur-md border border-white/25 rounded-2xl items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 active:scale-90"
                            title="دواتر"
                        >
                            <i className="fa-solid fa-chevron-left text-xs"></i>
                        </button>

                        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/35 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 shadow-lg">
                            {mainBanners.map((_, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setCurrentBannerIdx(i);
                                    }}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                        i === currentBannerIdx ? 'w-6 bg-white shadow-sm' : 'w-1.5 bg-white/45 hover:bg-white/80'
                                    }`}
                                />
                            ))}
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/15 z-20 overflow-hidden">
                            <div
                                key={currentBannerIdx}
                                className="h-full bg-gradient-to-l from-blue-400 via-white to-amber-300"
                                style={{
                                    animation: 'bannerProgressAnim 5s linear forwards',
                                    animationPlayState: isBannerPaused ? 'paused' : 'running'
                                }}
                            />
                        </div>
                    </>
                )}
            </div>
        )}

        {/* بەشی چەپ: ٢ کارتی ڕیکلامی بچووک (جێگیر) */}
        {sideBanners.length > 0 && (
            <div className={`grid gap-3 sm:gap-4 ${
                mainBanners.length === 0
                    ? 'grid-cols-1 sm:grid-cols-2'
                    : sideBanners.length === 1
                        ? 'grid-cols-1'
                        : 'grid-cols-2 lg:grid-cols-1'
            }`}>
                {sideBanners.map((banner, idx) => {
                    const linkedVendor = banner.target_vendor_id ? vendorProfiles[banner.target_vendor_id] : null;
                    const hasText = Boolean(banner.badge_text || banner.title || banner.subtitle || banner.button_text);

                    return (
                        <div
                            key={banner.id || idx}
                            onClick={() => handleBannerClick(banner)}
                            className={`relative rounded-[1.5rem] overflow-hidden shadow-md hover:shadow-xl border border-gray-200/70 cursor-pointer group/side bg-gray-900 transition-all duration-300 hover:-translate-y-0.5 ${
                                sideBanners.length === 1 && mainBanners.length > 0
                                    ? 'h-28 sm:h-36 lg:h-[260px]'
                                    : 'h-24 sm:h-32 lg:h-[123px]'
                            }`}
                        >
                            <img
                                src={banner.image_url}
                                alt={banner.title || 'ڕیکلام'}
                                className="w-full h-full object-cover group-hover/side:scale-110 transition-transform duration-700 ease-out"
                            />

                            {hasText && (
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-900/40 to-black/10" />
                            )}

                            {linkedVendor && (
                                <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5 bg-black/50 backdrop-blur-md border border-white/20 pl-2.5 pr-1 py-1 rounded-full text-white max-w-[85%]">
                                    {linkedVendor.logo_url ? (
                                        <img src={linkedVendor.logo_url} alt="" className="w-5 h-5 rounded-full object-cover bg-white shrink-0" />
                                    ) : (
                                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[9px] shrink-0">
                                            <i className="fa-solid fa-store"></i>
                                        </div>
                                    )}
                                    <span className="text-[10px] font-bold truncate">{linkedVendor.name}</span>
                                </div>
                            )}

                            <div className="absolute inset-0 flex flex-col justify-end p-3.5 sm:p-4 text-white">
                                {banner.badge_text && (
                                    <span className="inline-block w-fit px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-amber-400 text-gray-950 mb-1.5 shadow-sm">
                                        {banner.badge_text}
                                    </span>
                                )}
                                {banner.title && (
                                    <h3 className="text-sm sm:text-base font-black leading-snug line-clamp-1 drop-shadow">
                                        {banner.title}
                                    </h3>
                                )}
                                {banner.subtitle && (
                                    <p className="text-[10px] sm:text-xs text-gray-200 mt-0.5 line-clamp-1">
                                        {banner.subtitle}
                                    </p>
                                )}
                                {banner.button_text && (
                                    <span className="mt-2 inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-extrabold text-amber-300 group-hover/side:text-white transition">
                                        <span>{banner.button_text}</span>
                                        <i className="fa-solid fa-arrow-left text-[10px] transition-transform duration-300 group-hover/side:-translate-x-1"></i>
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        )}
    </div>
)}

{/* ١. شریتی دوکانە چالاکەکان بە شێوەی ستۆری (دیزاینی نەرم و بێ بۆکسی قورس) */}
{(() => {
    const activeStores = Object.values(vendorProfiles || {})
        .filter(v => (typeof isVendorActive === 'function' ? isVendorActive(v) : v?.is_approved === true))
        .sort((a, b) => {
            const countA = products.filter(p => p.vendor_id === a.id).length;
            const countB = products.filter(p => p.vendor_id === b.id).length;
            return countB - countA;
        });

    if (activeStores.length === 0) return null;

    const isAllSelected = !activeVendorFilter || activeVendorFilter === 'all';

    return (
        <div className="mb-7">
            <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">
                        دوکانەکان
                    </h3>
                    <span className="bg-slate-200/70 text-slate-600 text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {activeStores.length}
                    </span>
                </div>

                {!isAllSelected && (
                    <button
                        type="button"
                        onClick={() => setActiveVendorFilter('all')}
                        className="text-xs font-bold text-rose-600 hover:bg-rose-50 px-2.5 py-1 rounded-full transition flex items-center gap-1"
                    >
                        <i className="fa-solid fa-xmark text-[10px]"></i>
                        لابردنی فلتەر
                    </button>
                )}
            </div>

            <div className="flex items-start gap-3.5 sm:gap-5 overflow-x-auto pb-2 pt-1 px-1 no-scrollbar">
                {/* بازنەی هەموو بازاڕ */}
                <button
                    type="button"
                    onClick={() => setActiveVendorFilter('all')}
                    className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none"
                >
                    <div className={`p-[2.5px] rounded-full transition-all duration-300 ${
                        isAllSelected
                            ? 'bg-[#391053] shadow-md shadow-slate-300'
                            : 'bg-slate-200 group-hover:bg-slate-300'
                    }`}>
                        <div className="w-15 h-15 w-[60px] h-[60px] sm:w-[68px] sm:h-[68px] rounded-full bg-[#F7F8FA] p-[2.5px] flex items-center justify-center">
                            <div className={`w-full h-full rounded-full flex items-center justify-center transition ${
                                isAllSelected ? 'bg-[#391053] text-white' : 'bg-white text-slate-500 group-hover:text-slate-800'
                            }`}>
                                <i className="fa-solid fa-store text-lg sm:text-xl"></i>
                            </div>
                        </div>
                    </div>
                    <span className={`text-[11px] sm:text-xs font-bold truncate w-16 sm:w-20 text-center ${
                        isAllSelected ? 'text-slate-900' : 'text-slate-500'
                    }`}>
                        هەمووی
                    </span>
                </button>

                <StoreStories
    supabaseDb={supabaseDb}
    vendorProfiles={vendorProfiles}
    products={products}
    activeVendorFilter={activeVendorFilter}
    setActiveVendorFilter={setActiveVendorFilter}
    setActiveTab={setActiveTab}
    openProductDetails={openProductDetails}
    handleBuyClick={handleBuyClick}
    getFinalPrice={getFinalPrice}
/>
            </div>
        </div>
    );
})()}

{/* داشکاندنە تایبەتەکان (لە خوار دوکانەکان و سەرووی گەڕان) */}
{activeTab === 'all' && (!activeVendorFilter || activeVendorFilter === 'all') && !searchQuery && (() => {
    const discountedShelf = [...displayedProducts]
        .filter(p => Number(p.discount || 0) > 0 && (p.stock || 0) > 0)
        .sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))
        .slice(0, 10);

    if (discountedShelf.length === 0) return null;

    return (
        <div className="relative mb-5 -mx-3 sm:-mx-5 px-3 sm:px-5 py-5">
    <div
        className="pointer-events-none absolute inset-x-0"
        style={{
            top: '-250px',
            bottom: '-40px',
            zIndex: -1,
            background:
                'radial-gradient(ellipse 95% 42% at 50% 62%, rgba(244, 63, 94, 0.22) 0%, rgba(251, 113, 133, 0.11) 50%, rgba(244, 63, 94, 0) 90%), radial-gradient(ellipse 90% 42% at 50% 34%, rgba(244, 63, 94, 0.16) 0%, rgba(232, 121, 169, 0.08) 50%, rgba(244, 63, 94, 0) 88%)'
        }}
    />
            <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="font-extrabold text-[#391053] text-sm sm:text-base flex items-center gap-2">
                    <span className="w-7 h-7 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center text-xs shadow-sm">
                        <i className="fa-solid fa-fire"></i>
                    </span>
                    داشکاندنە تایبەتەکان
                </h3>
                <button
                    type="button"
                    onClick={() => {
                        setSortBy('discount');
                        window.scrollBy({ top: 550, behavior: 'smooth' });
                    }}
                    className="text-xs font-bold text-[#5a2675] hover:text-[#391053] flex items-center gap-1"
                >
                    هەمووی <i className="fa-solid fa-chevron-left text-[9px]"></i>
                </button>
            </div>

            <div className="flex gap-3 overflow-x-auto pb-2 px-0.5 snap-x snap-mandatory no-scrollbar">
                {discountedShelf.map(product => {
                    const store = vendorProfiles[product.vendor_id];
                    const imgs = product.image_url ? product.image_url.split(',').filter(u => u) : [];
                    const firstImg = imgs[0] || null;
                    const finalPrice = getFinalPrice(product.price, product.discount);
                    const isWishlisted = wishlist.some(w => w.id === product.id);

                    return (
                        <div
                            key={product.id}
                            className="w-[126px] sm:w-[152px] shrink-0 snap-start bg-white rounded-2xl p-2 border border-white shadow-[0_4px_16px_rgba(57,16,83,0.06)] hover:shadow-md transition flex flex-col group"
                        >
                            <div
                                onClick={() => openProductDetails(product)}
                                className="aspect-square bg-[#FAF7FE] rounded-xl overflow-hidden relative mb-2 cursor-pointer"
                            >
                                <span className="absolute top-2 right-2 z-10 bg-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                                    -{product.discount}%
                                </span>
                                <button
                                    type="button"
                                    onClick={(e) => toggleWishlist(e, product)}
                                    className="absolute top-2 left-2 z-10 w-7 h-7 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center shadow-sm active:scale-90 transition"
                                >
                                    <i className={`fa-heart text-xs ${isWishlisted ? 'fa-solid text-rose-500' : 'fa-regular text-slate-500'}`}></i>
                                </button>
                                {firstImg ? (
                                    <img src={firstImg} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                                        <i className="fa-regular fa-image text-2xl"></i>
                                    </div>
                                )}
                            </div>

                            <span className="text-[10px] font-semibold text-slate-400 truncate px-0.5">
                                {store?.name || 'دوکان'}
                            </span>
                            <h4
                                onClick={() => openProductDetails(product)}
                                className="font-bold text-slate-800 text-xs truncate mt-0.5 mb-2 px-0.5 cursor-pointer hover:text-[#5a2675]"
                            >
                                {product.name || 'بێ ناو'}
                            </h4>

                            <div className="mt-auto flex items-center justify-between gap-1 px-0.5">
                                <div className="flex flex-col leading-tight">
                                    <span className="text-[#391053] font-black text-xs sm:text-sm">
                                        {Number(finalPrice).toLocaleString()}
                                        <span className="text-[9px] font-bold text-slate-400 mr-0.5">د.ع</span>
                                    </span>
                                    <span className="text-[10px] text-slate-400 line-through">
                                        {Number(product.price).toLocaleString()}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleBuyClick(product)}
                                    className="w-8 h-8 rounded-xl bg-[#391053] hover:bg-[#5a2675] text-white flex items-center justify-center shrink-0 transition active:scale-90 shadow-sm"
                                    title="خستنە سەبەتە"
                                >
                                    <i className="fa-solid fa-plus text-xs"></i>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
})()}

{/* ٢. خانەی گەڕانی نەرم */}
<div className="mb-5 relative max-w-2xl mx-auto">
    <i className="fa-solid fa-magnifying-glass absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm"></i>
    <input
        type="text"
        placeholder="بۆ چ کاڵایەک دەگەڕێیت؟"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full pr-11 pl-10 py-3.5 rounded-2xl border border-slate-200/80 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none bg-white shadow-[0_2px_12px_rgba(15,23,42,0.03)] text-sm text-slate-700 font-medium placeholder:text-slate-400 transition"
    />
    {searchQuery && (
        <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-xs transition"
        >
            <i className="fa-solid fa-xmark"></i>
        </button>
    )}
</div>

{/* ٣. شریتی بەشەکان بە شێوەی حەب (Pills) */}
<div className="flex gap-2 mb-5 overflow-x-auto pb-1.5 no-scrollbar px-0.5">
    {[
        { slug: 'all', name: 'هەمووی', icon: 'fa-border-all' },
        ...(categories || [])
    ].map(tab => (
        <button
            key={tab.slug}
            onClick={() => { setActiveTab(tab.slug); setActiveVendorFilter('all'); setSearchQuery(''); }}
            className={`px-4 py-2 rounded-full whitespace-nowrap text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === tab.slug
                    ? 'bg-[#391053] text-white shadow-md shadow-slate-900/15'
                    : 'bg-white text-slate-600 border border-slate-200/70 hover:border-slate-300 hover:text-slate-900'
            }`}
        >
            <i className={`fa-solid ${tab.icon || 'fa-tag'} text-xs ${activeTab === tab.slug ? 'text-blue-400' : 'text-slate-400'}`}></i>
            {tab.name}
        </button>
    ))}
</div>

{/* ڕەفە ئاسۆییەکان (تەنها لە پەڕەی سەرەکی بێ فلتەر و گەڕان) */}
{activeTab === 'all' && (!activeVendorFilter || activeVendorFilter === 'all') && !searchQuery && displayedProducts.length > 0 && (() => {
    const discountedShelf = [...displayedProducts]
        .filter(p => Number(p.discount || 0) > 0 && (p.stock || 0) > 0)
        .sort((a, b) => Number(b.discount || 0) - Number(a.discount || 0))
        .slice(0, 10);

    const newestShelf = [...displayedProducts]
        .filter(p => (p.stock || 0) > 0)
        .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
        .slice(0, 10);

    const renderHorizontalShelf = (title, icon, iconColor, items, onSeeAll) => {
        if (!items || items.length === 0) return null;
        return (
            <div className="mb-7">
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="font-extrabold text-slate-800 text-sm sm:text-base flex items-center gap-2">
                        <span className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs ${iconColor}`}>
                            <i className={`fa-solid ${icon}`}></i>
                        </span>
                        {title}
                    </h3>
                    {onSeeAll && (
                        <button
                            type="button"
                            onClick={onSeeAll}
                            className="text-xs font-bold text-[#5a2675] hover:text-blue-700 flex items-center gap-1"
                        >
                            هەمووی <i className="fa-solid fa-chevron-left text-[9px]"></i>
                        </button>
                    )}
                </div>

                <div className="flex gap-3 overflow-x-auto pb-2 px-0.5 snap-x snap-mandatory no-scrollbar">
                    {items.map(product => {
                        const store = vendorProfiles[product.vendor_id];
                        const imgs = product.image_url ? product.image_url.split(',').filter(u => u) : [];
                        const firstImg = imgs[0] || null;
                        const finalPrice = getFinalPrice(product.price, product.discount);
                        const isWishlisted = wishlist.some(w => w.id === product.id);

                        return (
                            <div
                                key={product.id}
                                className="w-[126px] sm:w-[152px] shrink-0 snap-start bg-white rounded-2xl p-2 border border-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-md transition flex flex-col group"
                            >
                                <div
                                    onClick={() => openProductDetails(product)}
                                    className="aspect-square bg-[#F4F3EF] rounded-xl overflow-hidden relative mb-2 cursor-pointer"
                                >
                                    {product.discount > 0 && (
                                        <span className="absolute top-2 right-2 z-10 bg-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-sm">
                                            -{product.discount}%
                                        </span>
                                    )}
                                    <button
                                        type="button"
                                        onClick={(e) => toggleWishlist(e, product)}
                                        className="absolute top-2 left-2 z-10 w-7 h-7 rounded-full bg-white/85 backdrop-blur-sm flex items-center justify-center shadow-sm active:scale-90 transition"
                                    >
                                        <i className={`fa-heart text-xs ${isWishlisted ? 'fa-solid text-rose-500' : 'fa-regular text-slate-500'}`}></i>
                                    </button>
                                    {firstImg ? (
                                        <img src={firstImg} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                                            <i className="fa-regular fa-image text-2xl"></i>
                                        </div>
                                    )}
                                </div>

                                <span className="text-[10px] font-semibold text-slate-400 truncate px-0.5">
                                    {store?.name || 'دوکان'}
                                </span>
                                <h4
                                    onClick={() => openProductDetails(product)}
                                    className="font-bold text-slate-800 text-xs truncate mt-0.5 mb-2 px-0.5 cursor-pointer hover:text-[#5a2675]"
                                >
                                    {product.name || 'بێ ناو'}
                                </h4>

                                <div className="mt-auto flex items-center justify-between gap-1 px-0.5">
                                    <div className="flex flex-col leading-tight">
                                        <span className="text-slate-900 font-black text-xs sm:text-sm">
                                            {Number(finalPrice).toLocaleString()}
                                            <span className="text-[9px] font-bold text-slate-400 mr-0.5">د.ع</span>
                                        </span>
                                        {product.discount > 0 && (
                                            <span className="text-[10px] text-slate-400 line-through">
                                                {Number(product.price).toLocaleString()}
                                            </span>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleBuyClick(product)}
                                        className="w-8 h-8 rounded-xl bg-[#391053] hover:bg-[#5a2675] text-white flex items-center justify-center shrink-0 transition active:scale-90 shadow-sm"
                                        title="خستنە سەبەتە"
                                    >
                                        <i className="fa-solid fa-plus text-xs"></i>
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    return (
        <div>
            

            {renderHorizontalShelf(
                'نوێترین کاڵاکان',
                'fa-sparkles',
                'bg-amber-100 text-amber-600',
                newestShelf,
                () => {
                    setSortBy('newest');
                    window.scrollBy({ top: 300, behavior: 'smooth' });
                }
            )}

            <div className="flex items-center gap-2 px-1 mb-2">
                <h3 className="font-extrabold text-slate-800 text-sm sm:text-base">هەموو کاڵاکان</h3>
            </div>
        </div>
    );
})()}

{/* ٤. شریتی ڕیزکردنی سادە و بێ چوارچێوە */}
<div className="flex items-center justify-between gap-3 mb-4 px-1">
    <span className="text-xs font-bold text-slate-400 whitespace-nowrap">
        {sortedProducts.length} کاڵا
    </span>

    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {[
            { id: 'newest', name: 'نوێترین' },
            { id: 'price-asc', name: 'هەرزانترین' },
            { id: 'price-desc', name: 'گرانترین' },
            { id: 'discount', name: 'داشکاندن' },
            { id: 'rating', name: 'هەڵسەنگاندن' }
        ].map(opt => (
            <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition ${
                    sortBy === opt.id
                        ? 'bg-blue-50 text-[#5a2675]'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                }`}
            >
                {opt.name}
            </button>
        ))}
    </div>
</div>

{/* ٥. کارتی کاڵاکان بە دیزاینی مینیمال و ئارام */}
<div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-7 gap-2 sm:gap-3">
    {sortedProducts.map(product => {
        const store = vendorProfiles[product.vendor_id];
        const isOutOfStock = (product.stock || 0) === 0;
        const productImages = product.image_url ? product.image_url.split(',').filter(u => u) : [];
        const firstImage = productImages.length > 0 ? productImages[0] : null;
        const isWishlisted = wishlist.some(item => item.id === product.id);
        const pRating = getProductRating(product.id);
        const finalPrice = getFinalPrice(product.price, product.discount);

        return (
            <div
                key={product.id}
                className={`bg-white rounded-2xl p-1.5 sm:p-2 border border-white shadow-[0_3px_12px_rgba(57,16,83,0.05)] hover:shadow-md transition-all duration-300 flex flex-col group ${isOutOfStock ? 'opacity-65' : ''}`}
            >
                {/* وێنەی کاڵا */}
                <div
                    className="aspect-square bg-[#FAF7FE] rounded-xl mb-1.5 overflow-hidden relative cursor-pointer"
                    onClick={() => openProductDetails(product)}
                >
                    <button
                        type="button"
                        onClick={(e) => toggleWishlist(e, product)}
                        className="absolute top-1.5 left-1.5 w-6 h-6 sm:w-7 sm:h-7 bg-white/85 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm z-20 active:scale-90 transition"
                        title="دڵخواز"
                    >
                        <i className={`fa-heart text-[11px] sm:text-xs ${isWishlisted ? 'fa-solid text-rose-500' : 'fa-regular text-slate-500 hover:text-rose-500'}`}></i>
                    </button>

                    <div className="absolute top-1.5 right-1.5 flex flex-col gap-1 z-10 items-end pointer-events-none">
                        {product.discount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-extrabold bg-rose-500 text-white shadow-sm">
                                -{product.discount}%
                            </span>
                        )}
                        {isOutOfStock && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-slate-900/80 text-white">
                                نەماوە
                            </span>
                        )}
                    </div>

                    {productImages.length > 1 && (
                        <div className="absolute bottom-1.5 left-1.5 bg-slate-900/45 backdrop-blur-sm text-white px-1.5 py-0.5 rounded-full text-[9px] font-bold z-10 flex items-center gap-0.5 pointer-events-none">
                            <i className="fa-regular fa-images text-[8px]"></i> {productImages.length}
                        </div>
                    )}

                    {firstImage ? (
                        <img
                            src={firstImage}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <i className="fa-regular fa-image text-xl sm:text-2xl"></i>
                        </div>
                    )}
                </div>

                {/* ناوی دوکان و ئەستێرە */}
                <div className="flex items-center justify-between gap-1 px-0.5">
                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab('all');
                            setActiveVendorFilter(product.vendor_id);
                        }}
                        className="text-[9px] sm:text-[10px] font-semibold text-slate-400 hover:text-[#5a2675] truncate transition"
                    >
                        {store?.name || 'دوکان'}
                    </button>

                    {pRating && (
                        <button
                            type="button"
                            onClick={() => setReviewModal({ isOpen: true, product })}
                            className="flex items-center gap-0.5 text-[9px] sm:text-[10px] font-bold text-slate-500 shrink-0"
                        >
                            <span dir="ltr">{pRating.avg}</span>
                            <i className="fa-solid fa-star text-amber-400 text-[8px]"></i>
                        </button>
                    )}
                </div>

                {/* ناوی کاڵا */}
                <h4
                    onClick={() => openProductDetails(product)}
                    className="font-bold text-slate-800 text-[11px] sm:text-xs truncate mt-0.5 mb-1.5 px-0.5 cursor-pointer hover:text-[#5a2675] transition"
                    title={product.name}
                >
                    {product.name || 'بێ ناو'}
                </h4>

                {/* نرخ و دوگمەی خێرای (+) */}
                <div className="mt-auto flex items-center justify-between gap-1 px-0.5 pt-0.5">
                    <div className="flex flex-col leading-tight min-w-0">
                        <span className="text-[#391053] font-black text-[11px] sm:text-xs truncate">
                            {Number(finalPrice).toLocaleString()}
                            <span className="text-[8px] sm:text-[9px] font-bold text-slate-400 mr-0.5">د.ع</span>
                        </span>
                        {product.discount > 0 && (
                            <span className="text-[9px] text-slate-400 line-through truncate">
                                {Number(product.price).toLocaleString()}
                            </span>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => handleBuyClick(product)}
                        disabled={isOutOfStock}
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 transition active:scale-90 ${
                            isOutOfStock
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-[#391053] hover:bg-[#5a2675] text-white shadow-sm'
                        }`}
                        title={isOutOfStock ? 'نەماوە' : 'خستنە سەبەتە'}
                    >
                        <i className={`fa-solid ${isOutOfStock ? 'fa-ban' : 'fa-plus'} text-[10px] sm:text-xs`}></i>
                    </button>
                </div>
            </div>
        );
    })}

    {displayedProducts.length === 0 && (
        <div className="col-span-full text-center py-14 text-slate-400 bg-white rounded-3xl border border-dashed border-slate-200">
            <i className="fa-solid fa-box-open text-4xl mb-3 text-slate-300"></i>
            <p className="text-sm font-bold text-slate-500">
                {searchQuery ? 'هیچ کاڵایەک بەم ناوە نەدۆزرایەوە.' : 'هیچ کاڵایەک لەم بەشەدا نییە.'}
            </p>
        </div>
    )}
</div>

                            </div>

                        ) : customerTab === 'orders' ? (
                            <div className="max-w-3xl mx-auto animate-toast-center">
                                <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                    <div className="bg-blue-100 p-2 rounded-xl"><i className="fa-solid fa-bag-shopping text-[#5a2675]"></i></div>
                                    لیستی کڕینەکانم و شوێنکەوتن
                                </h2>
                                <div className="space-y-5">
                                    {notifications.filter(n => n.customer_id === currentUser?.id).slice().reverse().map((notif, idx) => {
                                        const status = notif.status || 'new';
                                        
                                        const steps = [
                                            { id: 'new', label: 'وەرگیرا', icon: 'fa-clipboard-check' },
                                            { id: 'preparing', label: 'ئامادە دەکرێت', icon: 'fa-box-open' },
                                            { id: 'shipped', label: 'لە ڕێگادایە', icon: 'fa-truck-fast' },
                                            { id: 'delivered', label: 'گەیشتە دەستت', icon: 'fa-house-circle-check' }
                                        ];

                                        const currentStepIndex = Math.max(0, steps.findIndex(s => s.id === status));
                                        const progressPercent = (currentStepIndex / (steps.length - 1)) * 100;

                                        const product = products.find(p => p.name === notif.product_name && p.vendor_id === notif.vendor_id);
                                        const pImages = product && product.image_url ? product.image_url.split(',').filter(u=>u) : [];
                                        const firstImg = pImages.length > 0 ? pImages[0] : null;
                                        const store = vendorProfiles[notif.vendor_id];

                                        return (
                                            <div key={notif.id || idx} className={`p-4 sm:p-5 bg-white border-r-4 shadow-sm rounded-3xl flex flex-col gap-5 transition hover:shadow-md border border-gray-100 ${
                                                status === 'cancelled' ? 'border-r-red-500 opacity-85' :
                                                status === 'delivered' ? 'border-r-green-500' :
                                                status === 'shipped' ? 'border-r-yellow-500' :
                                                status === 'preparing' ? 'border-r-purple-500' :
                                                'border-r-blue-500'
                                            }`}>
                                                {/* بەشی سەرەوە: زانیاری کاڵا و دوگمەی هەڵسەنگاندن */}
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                    <div className="flex items-center gap-4">
                                                        {firstImg ? (
                                                            <img 
                                                                src={firstImg} 
                                                                alt={notif.product_name} 
                                                                onClick={() => setImageModal({ isOpen: true, images: pImages, currentIndex: 0, productName: notif.product_name })}
                                                                className="w-16 h-16 object-cover rounded-2xl border border-gray-100 shrink-0 shadow-sm cursor-pointer hover:scale-105 transition" 
                                                                title="گەورەکردنی وێنە"
                                                            />
                                                        ) : (
                                                            <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-500 shrink-0 flex items-center justify-center">
                                                                <i className="fa-solid fa-box text-2xl"></i>
                                                            </div>
                                                        )}
                                                        
                                                        <div>
                                                            <p className="font-bold text-gray-800 sm:text-lg">{notif.product_name || 'کاڵایەک'}</p>
                                                            {store?.name && (
                                                                <p className="text-xs text-gray-500 font-medium mt-0.5">
                                                                    <i className="fa-solid fa-store text-gray-400 ml-1"></i> {store.name}
                                                                </p>
                                                            )}
                                                            <p className="text-[10px] sm:text-xs text-gray-400 mt-1 font-medium">
                                                                <i className="fa-regular fa-clock ml-1"></i> {new Date(notif.created_at).toLocaleString('ku-IQ')}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {status === 'new' && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleUpdateOrderStatus(notif.id, 'cancelled')}
                                                            className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm self-end sm:self-center"
                                                        >
                                                            <i className="fa-solid fa-xmark"></i> هەڵوەشاندنەوەی داواکاری
                                                        </button>
                                                    )}

                                                    {status === 'delivered' && product && (
                                                        <button 
                                                            onClick={() => setReviewModal({ isOpen: true, product })}
                                                            className="text-xs font-bold text-yellow-700 bg-yellow-50 hover:bg-yellow-100 border border-yellow-200 px-4 py-2.5 rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm self-end sm:self-center"
                                                        >
                                                            <i className="fa-solid fa-star text-yellow-500"></i> هەڵسەنگاندن بدە
                                                        </button>
                                                    )}
                                                </div>

                                              {/* بەشی خوارەوە: هێڵی شوێنکەوتنی گرافیکی یان ئاگاداری هەڵوەشاندنەوە */}
{status === 'cancelled' ? (
    <div className="bg-red-50 rounded-2xl p-4 border border-red-200 flex items-center gap-3 text-red-700">
        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <i className="fa-solid fa-ban text-lg"></i>
        </div>
        <div>
            <p className="font-bold text-sm">ئەم داواکارییە هەڵوەشێنراوەتەوە</p>
            <p className="text-xs text-red-500 mt-0.5">داواکارییەکە ڕاگیراوە و بڕی کاڵاکە گەڕێندراوەتەوە ناو کۆگا.</p>
        </div>
    </div>
) : (
    <div className="bg-gray-50/80 rounded-2xl p-4 sm:p-5 border border-gray-100">
        <div className="relative flex justify-between items-center">
            <div className="absolute top-5 right-6 left-6 h-1 bg-gray-200 rounded-full z-0"></div>
            <div
                className={`absolute top-5 right-6 h-1 rounded-full z-0 transition-all duration-700 ${
                    status === 'delivered' ? 'bg-green-500' : 'bg-blue-600'
                }`}
                style={{ width: `calc(${progressPercent}% - ${progressPercent === 100 ? '3rem' : progressPercent === 0 ? '0rem' : '1.5rem'})` }}
            ></div>

            {steps.map((step, stepIdx) => {
                const isCompleted = stepIdx <= currentStepIndex;
                const isCurrent = stepIdx === currentStepIndex;

                return (
                    <div key={step.id} className="relative z-10 flex flex-col items-center w-1/4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm transition-all duration-500 border-2 ${
                            isCompleted
                                ? status === 'delivered'
                                    ? 'bg-green-500 border-green-500 text-white shadow-md shadow-green-200'
                                    : 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200'
                                : 'bg-white border-gray-200 text-gray-300'
                        } ${isCurrent && status !== 'delivered' ? 'ring-4 ring-blue-100 scale-110' : ''}`}>
                            <i className={`fa-solid ${stepIdx < currentStepIndex ? 'fa-check' : step.icon}`}></i>
                        </div>
                        <span className={`text-[10px] sm:text-xs font-bold mt-2 text-center transition ${
                            isCurrent
                                ? status === 'delivered' ? 'text-green-600' : 'text-[#5a2675]'
                                : isCompleted ? 'text-gray-700' : 'text-gray-400'
                        }`}>
                            {step.label}
                        </span>
                    </div>
                );
            })}
        </div>
    </div>
)}  
                                            </div>
                                        );
                                    })}

                                    {notifications.filter(n => n.customer_id === currentUser?.id).length === 0 && (
                                        <div className="text-center py-20 text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                                            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                <i className="fa-solid fa-bag-shopping text-5xl text-gray-300"></i>
                                            </div>
                                            <p className="text-lg font-bold text-gray-600">هێشتا هیچ کاڵایەکت نەکڕیوە.</p>
                                            <button onClick={() => setCustomerTab('shop')} className="mt-4 bg-blue-50 text-[#5a2675] px-6 py-2.5 rounded-xl font-bold hover:bg-blue-100 transition">دەست بکە بە بازاڕیکردن</button>
                                        </div>
                                    )}
                                </div>
                            </div>                

                        ) : customerTab === 'wishlist' ? (
                            <div className="max-w-6xl mx-auto animate-toast-center">
                                <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                    <div className="bg-red-100 p-2 rounded-xl"><i className="fa-solid fa-heart text-red-600"></i></div>
                                    لیستی دڵخوازەکانم
                                </h2>
                                {wishlist.length === 0 ? (
                                    <div className="text-center py-20 text-gray-400 bg-white rounded-3xl border border-dashed border-gray-200">
                                        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <i className="fa-solid fa-heart-crack text-5xl text-red-300"></i>
                                        </div>
                                        <p className="text-lg font-bold text-gray-600">هیچ کاڵایەکت نەکردووەتە دڵخوازەکانەوە.</p>
                                        <button onClick={() => setCustomerTab('shop')} className="mt-4 bg-red-50 text-red-600 px-6 py-2.5 rounded-xl font-bold hover:bg-red-100 transition border border-red-100">گەڕان بۆ کاڵاکان</button>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                                        {wishlist.map(wishlistItem => {
                                            const product = products.find(p => p.id === wishlistItem.id);
                                            if (!product) return null; 
                                            
                                            const store = vendorProfiles[product.vendor_id];
                                            const isOutOfStock = (product.stock || 0) === 0;
                                            
                                            const productImages = product.image_url ? product.image_url.split(',').filter(u=>u) : [];
                                            const firstImage = productImages.length > 0 ? productImages[0] : null;
                                            const finalPrice = getFinalPrice(product.price, product.discount);

                                            return (
                                                <div key={product.id} className={`bg-white rounded-2xl p-3 sm:p-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] hover:shadow-lg transition-all duration-300 border border-gray-100 flex flex-col group ${isOutOfStock ? 'opacity-70 grayscale-[20%]' : ''}`}>
                                                    <div className="flex items-center gap-2 mb-3 bg-gray-50/80 p-1.5 sm:p-2 rounded-xl relative">
                                                        <div className="relative shrink-0">
                                                            {store?.logo_url ? (
                                                                    <img src={store.logo_url} alt="logo" className="w-6 h-6 sm:w-8 sm:h-8 rounded-full object-cover shadow-sm bg-white border border-gray-200" />
                                                            ) : (
                                                                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full flex justify-center items-center bg-white border border-gray-200"><i className="fa-solid fa-store text-[10px] sm:text-xs text-gray-400"></i></div>
                                                            )}
                                                        </div>
                                                        <span className="text-[10px] sm:text-xs font-bold text-gray-600 truncate">{store?.name || 'دوکان'}</span>

                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); startChatWithVendor(product.vendor_id); }} 
                                                            className="mr-auto w-6 h-6 sm:w-7 sm:h-7 bg-blue-100 text-[#5a2675] hover:bg-[#5a2675] hover:text-white rounded-full flex items-center justify-center transition shadow-sm"
                                                            title="نامە ناردن بۆ فرۆشیار"
                                                        >
                                                            <i className="fa-solid fa-comment-dots text-[10px] sm:text-xs"></i>
                                                        </button>
                                                    </div>
                                                    
                                                    <div 
                                                            className="aspect-square bg-gray-50 rounded-xl mb-3 sm:mb-4 overflow-hidden relative border border-gray-100/50 cursor-pointer"
                                                            onClick={() => openProductDetails(product)}
                                                        >
                                                        <button 
                                                            onClick={(e) => toggleWishlist(e, product)}
                                                            className="absolute top-2 left-2 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm z-20 hover:scale-110 transition text-red-500"
                                                        >
                                                            <i className="fa-solid fa-heart text-sm sm:text-base"></i>
                                                        </button>

                                                        <button 
                                                            onClick={(e) => handleShare(e, product)}
                                                            className="absolute top-11 sm:top-12 left-2 w-7 h-7 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm z-20 hover:scale-110 transition text-blue-500"
                                                            title="شەیرکردن بۆ هاوڕێیان"
                                                        >
                                                            <i className="fa-solid fa-share-nodes text-sm sm:text-base"></i>
                                                        </button>

                                                        {productImages.length > 1 && (
                                                            <div className="absolute bottom-2 left-2 bg-black/50 backdrop-blur-md text-white px-2 py-0.5 sm:py-1 rounded-lg text-[10px] sm:text-xs font-bold z-10 flex items-center gap-1 shadow-sm pointer-events-none">
                                                                <i className="fa-solid fa-images"></i> {productImages.length}
                                                            </div>
                                                        )}
                                                        
                                                        <div className="absolute top-2 right-2 flex flex-col gap-1.5 z-10 items-end">
                                                            {product.discount > 0 && (
                                                                <div className="px-2 py-0.5 sm:px-3 sm:py-1 rounded-lg text-[10px] sm:text-xs font-bold shadow-md backdrop-blur-md bg-red-500/90 text-white pointer-events-none border border-red-400 animate-pulse">
                                                                ٪{product.discount} داشکاندن
                                                                </div>
                                                            )}
                                                            {isOutOfStock && (
                                                                <div className="px-2 py-0.5 sm:px-3 sm:py-1 rounded-lg text-[10px] sm:text-xs font-bold shadow-sm backdrop-blur-md bg-gray-900/80 text-white pointer-events-none">
                                                                    نەماوە
                                                                </div>
                                                            )}
                                                        </div>
                                                        
                                                        {firstImage ? (
                                                            <img src={firstImage} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center"><i className="fa-solid fa-image text-3xl sm:text-4xl text-gray-200"></i></div>
                                                        )}
                                                    </div>
                                                    
                                                    <h3 
                                                        onClick={() => openProductDetails(product)}
                                                        className="font-bold text-gray-800 text-sm sm:text-base mb-1 truncate cursor-pointer hover:text-[#5a2675] transition" 
                                                        title={product.name}
                                                    >
                                                        {product.name || 'بێ ناو'}
                                                    </h3>
                                                    <div className="mt-auto flex flex-col">
                                                        <div className="flex flex-col mb-3 mt-1 min-h-[40px] justify-center">
                                                            {product.discount > 0 ? (
                                                                <div className="flex items-center gap-2 flex-wrap">
                                                                    <span className="text-[#5a2675] font-bold text-sm sm:text-lg">{Number(finalPrice).toLocaleString()} <span className="text-[10px] sm:text-xs">د.ع</span></span>
                                                                    <span className="text-gray-400 line-through text-[10px] sm:text-xs">{Number(product.price).toLocaleString()}</span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-[#5a2675] font-bold text-sm sm:text-lg">{Number(finalPrice).toLocaleString()} <span className="text-[10px] sm:text-xs">د.ع</span></span>
                                                            )}
                                                        </div>
                                                        
                                                        <button 
                                                            onClick={() => handleBuyClick(product)} 
                                                            disabled={isOutOfStock}
                                                            className={`w-full py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold flex justify-center items-center gap-2 transition ${isOutOfStock ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200' : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg hover:-translate-y-0.5 shadow-gray-300'}`}
                                                        >
                                                            <i className="fa-solid fa-cart-plus"></i>
                                                            {isOutOfStock ? 'نەماوە' : 'کڕین'}
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        ) : customerTab === 'chats' ? (
                            <div className="animate-toast-center isolate">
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
                        ) : customerTab === 'settings' ? (
                            <div className="max-w-2xl mx-auto animate-toast-center bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100">
                                <h2 className="text-xl sm:text-2xl font-bold mb-6 flex items-center gap-3">
                                    <div className="bg-gray-100 p-2 rounded-xl"><i className="fa-solid fa-user-gear text-gray-600"></i></div>
                                    ڕێکخستنی هەژمارەکەم
                                </h2>
                                <form onSubmit={handleCustomerProfileUpdate} className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">ناوی سیانی</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-user absolute right-4 top-4 text-gray-400"></i>
                                            <input required type="text" value={customerProfileForm.name} onChange={e => setCustomerProfileForm({...customerProfileForm, name: e.target.value})} className="w-full p-3.5 pr-11 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">ژمارەی تەلەفۆن</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-phone absolute right-4 top-4 text-gray-400"></i>
                                            <input required type="tel" dir="ltr" value={customerProfileForm.phone} onChange={e => setCustomerProfileForm({...customerProfileForm, phone: e.target.value})} className="w-full p-3.5 pr-11 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">ناونیشانی تەواو</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-location-dot absolute right-4 top-4 text-gray-400"></i>
                                            <input required type="text" value={customerProfileForm.address} onChange={e => setCustomerProfileForm({...customerProfileForm, address: e.target.value})} className="w-full p-3.5 pr-11 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-blue-500 outline-none transition" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1.5">ئیمەیڵ (ناتوانیت بیگۆڕیت)</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-envelope absolute right-4 top-4 text-gray-400"></i>
                                            <input type="email" value={currentUser.email} disabled className="w-full p-3.5 pr-11 border border-gray-200 rounded-xl bg-gray-100 text-gray-500 outline-none cursor-not-allowed" title="ئیمەیڵ ناگۆڕدرێت" />
                                        </div>
                                    </div>
                                    <button type="submit" className="w-full bg-gray-900 text-white py-4 rounded-xl hover:bg-gray-800 font-bold mt-4 shadow-lg transition flex items-center justify-center gap-2">
                                        <i className="fa-solid fa-floppy-disk"></i> پاشەکەوتکردنی گۆڕانکارییەکان
                                    </button>
                                </form>
                            </div>
                        ) : null}
                        {selectedProductModal && (() => {
    const p = selectedProductModal;
    const store = vendorProfiles[p.vendor_id];
    const pImages = p.image_url ? p.image_url.split(',').filter(u => u) : [];
    const currentImg = pImages[modalImgIdx] || pImages[0] || null;
    const isOutOfStock = (p.stock || 0) === 0;
    const isWishlisted = wishlist.some(item => item.id === p.id);
    const pRating = getProductRating(p.id);
    const vRating = getVendorRating(p.vendor_id);
    const finalPrice = getFinalPrice(p.price, p.discount);
    const productReviews = (reviews || []).filter(r => r.product_id === p.id);
    const sizeList = p.sizes ? p.sizes.split(/[,،.]+/).map(s => s.trim()).filter(Boolean) : [];

    return (
        <div
            onClick={() => setSelectedProductModal(null)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden border border-gray-100 my-auto animate-toast-center relative"
            >
                {/* دوگمەی داخستن */}
                <button
                    onClick={() => setSelectedProductModal(null)}
                    className="absolute top-4 left-4 z-30 w-10 h-10 bg-white/90 hover:bg-red-500 text-gray-700 hover:text-white rounded-full flex items-center justify-center shadow-md border border-gray-200 transition"
                >
                    <i className="fa-solid fa-xmark text-lg"></i>
                </button>

                <div className="grid grid-cols-1 md:grid-cols-2 max-h-[88vh] overflow-y-auto">
                    {/* بەشی وێنەکان (گەلەری) */}
                    <div className="bg-gray-50 p-4 sm:p-6 flex flex-col justify-between border-b md:border-b-0 md:border-l border-gray-100">
                        <div className="relative aspect-square w-full bg-white rounded-2xl overflow-hidden border border-gray-200/70 shadow-sm group">
                            {p.discount > 0 && (
                                <span className="absolute top-3 right-3 z-20 bg-red-500 text-white text-xs font-extrabold px-3 py-1 rounded-xl shadow">
                                    ٪{p.discount} داشکاندن
                                </span>
                            )}
                            {isOutOfStock && (
                                <div className="absolute inset-0 z-20 bg-black/50 backdrop-blur-[1px] flex items-center justify-center">
                                    <span className="bg-white text-gray-900 font-black px-5 py-2 rounded-2xl shadow-lg">لە کۆگا نەماوە</span>
                                </div>
                            )}

                            {currentImg ? (
                                <img
                                    src={currentImg}
                                    alt={p.name}
                                    onClick={() => setImageModal({ isOpen: true, images: pImages, currentIndex: modalImgIdx, productName: p.name })}
                                    className="w-full h-full object-cover cursor-zoom-in hover:scale-105 transition duration-500"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-300">
                                    <i className="fa-solid fa-image text-6xl"></i>
                                </div>
                            )}

                            {pImages.length > 0 && (
                                <button
                                    onClick={() => setImageModal({ isOpen: true, images: pImages, currentIndex: modalImgIdx, productName: p.name })}
                                    className="absolute bottom-3 left-3 bg-black/60 hover:bg-black/80 text-white text-xs font-bold px-3 py-1.5 rounded-xl backdrop-blur-sm flex items-center gap-1.5 transition"
                                >
                                    <i className="fa-solid fa-expand"></i> گەورەکردن
                                </button>
                            )}
                        </div>

                        {/* وێنە بچووکەکانی خوارەوە */}
                        {pImages.length > 1 && (
                            <div className="flex gap-2.5 mt-4 overflow-x-auto pb-1 no-scrollbar">
                                {pImages.map((imgUrl, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => setModalImgIdx(idx)}
                                        className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                                            idx === modalImgIdx ? 'border-blue-600 scale-105 shadow-md' : 'border-gray-200 opacity-65 hover:opacity-100'
                                        }`}
                                    >
                                        <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* بەشی وردەکاری و زانیاری */}
                    <div className="p-5 sm:p-7 flex flex-col justify-between">
                        <div>
                            {/* کارتی زانیاری فرۆشیار */}
                            <div className="flex items-center justify-between gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-100 mb-4">
                                <div
                                    onClick={() => {
                                        setActiveVendorFilter(p.vendor_id);
                                        setCustomerTab('shop');
                                        setSelectedProductModal(null);
                                    }}
                                    className="flex items-center gap-3 cursor-pointer group overflow-hidden"
                                    title="بینینی هەموو کاڵاکانی ئەم دوکانە"
                                >
                                    {store?.logo_url ? (
                                        <img src={store.logo_url} alt="" className="w-10 h-10 rounded-full object-cover border border-gray-200 bg-white shrink-0" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0">
                                            <i className="fa-solid fa-store text-gray-400"></i>
                                        </div>
                                    )}
                                    <div className="overflow-hidden">
                                        <p className="font-bold text-sm text-gray-800 group-hover:text-[#5a2675] transition truncate">
                                            {store?.name || 'دوکان'}
                                        </p>
                                        <p className="text-[11px] text-[#5a2675] font-bold flex items-center gap-1.5">
                                            <span>بینینی دوکان</span>
                                            {vRating && (
                                                <span className="text-yellow-600 bg-yellow-50 px-1.5 py-0.2 rounded">
                                                    ★ {vRating}
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    onClick={() => {
                                        setSelectedProductModal(null);
                                        startChatWithVendor(p.vendor_id);
                                    }}
                                    className="px-3 py-2 bg-blue-50 hover:bg-[#5a2675] text-[#5a2675] hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0"
                                >
                                    <i className="fa-solid fa-comment-dots"></i> نامە
                                </button>
                            </div>

                            {/* ناو و هەڵسەنگاندن */}
                            <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-snug">{p.name}</h2>

                            <div className="flex flex-wrap items-center gap-3 mt-2.5">
                                <button
                                    onClick={() => {
                                        setSelectedProductModal(null);
                                        setReviewModal({ isOpen: true, product: p });
                                    }}
                                    className="flex items-center gap-1.5 text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-200 px-3 py-1 rounded-xl hover:bg-yellow-100 transition"
                                >
                                    <i className="fa-solid fa-star text-yellow-500"></i>
                                    <span dir="ltr">{pRating ? `${pRating.avg} (${pRating.count} هەڵسەنگاندن)` : 'یەکەم هەڵسەنگاندن بدە'}</span>
                                </button>

                                <span className={`text-xs font-bold px-3 py-1 rounded-xl border ${
                                    isOutOfStock
                                        ? 'bg-red-50 text-red-600 border-red-200'
                                        : 'bg-green-50 text-green-700 border-green-200'
                                }`}>
                                    {isOutOfStock ? 'کۆگا بەتاڵە' : `لە کۆگا ماوە: ${p.stock} دانە`}
                                </span>
                            </div>

                            {/* نرخ */}
                            <div className="my-5 p-4 bg-blue-50/60 rounded-2xl border border-blue-100 flex items-baseline gap-3">
                                <span className="text-2xl sm:text-3xl font-black text-[#5a2675]">
                                    {Number(finalPrice).toLocaleString()} <span className="text-sm font-bold">د.ع</span>
                                </span>
                                {p.discount > 0 && (
                                    <span className="text-sm text-gray-400 line-through font-bold">
                                        {Number(p.price).toLocaleString()} د.ع
                                    </span>
                                )}
                            </div>

                            {/* وەسفی کاڵا */}
                            <div className="mb-5">
                                <h4 className="text-xs font-extrabold text-gray-500 mb-2 flex items-center gap-1.5">
                                    <i className="fa-solid fa-align-right text-blue-500"></i> وەسف و زانیاری کاڵا:
                                </h4>
                                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                                    {p.description ? p.description : 'هیچ وەسفێکی زیاتر بۆ ئەم کاڵایە نەنووسراوە.'}
                                </div>
                            </div>

                            {/* سایزە بەردەستەکان */}
                            {sizeList.length > 0 && (
                                <div className="mb-5">
                                    <h4 className="text-xs font-extrabold text-gray-500 mb-2">سایزە بەردەستەکان:</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {sizeList.map((sz, i) => (
                                            <span key={i} className="px-3 py-1 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 shadow-sm">
                                                {sz}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* کورتەی هەڵسەنگاندنی کڕیاران */}
                            {productReviews.length > 0 && (
                                <div className="mb-5">
                                    <h4 className="text-xs font-extrabold text-gray-500 mb-2">بۆچوونی کڕیاران ({productReviews.length}):</h4>
                                    <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                                        {productReviews.slice(0, 3).map((rev, idx) => (
                                            <div key={idx} className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 text-xs">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-bold text-gray-800">{rev.customer_name || rev.user_name || 'کڕیار'}</span>
                                                    <span className="text-yellow-500 font-bold">
                                                        {'★'.repeat(rev.rating || 5)}
                                                    </span>
                                                </div>
                                                {rev.comment && <p className="text-gray-600">{rev.comment}</p>}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* دوگمەکانی کڕین، دڵخواز و شەیر */}
                        <div className="pt-4 border-t border-gray-100 flex items-center gap-2.5 mt-2">
                            <button
                                onClick={() => {
                                    handleBuyClick(p);
                                    setSelectedProductModal(null);
                                }}
                                disabled={isOutOfStock}
                                className={`flex-1 py-3.5 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition ${
                                    isOutOfStock
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 active:scale-95'
                                }`}
                            >
                                <i className="fa-solid fa-cart-plus text-base"></i>
                                {isOutOfStock ? 'نەماوە' : 'زیادکردن بۆ سەبەتە'}
                            </button>

                            <button
                                onClick={(e) => toggleWishlist(e, p)}
                                className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition ${
                                    isWishlisted
                                        ? 'bg-red-50 border-red-200 text-red-500'
                                        : 'bg-gray-50 border-gray-200 text-gray-500 hover:text-red-500'
                                }`}
                                title="دڵخوازەکان"
                            >
                                <i className={`${isWishlisted ? 'fa-solid' : 'fa-regular'} fa-heart text-lg`}></i>
                            </button>

                            <button
                                onClick={(e) => handleShare(e, p)}
                                className="w-12 h-12 rounded-2xl bg-gray-50 border border-gray-200 text-[#5a2675] hover:bg-blue-50 flex items-center justify-center transition"
                                title="شەیرکردن"
                            >
                                <i className="fa-solid fa-share-nodes text-lg"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
})()}

    {/* شریتی خوارەوەی مۆبایل (Mobile Bottom Navigation) */}
<nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/80 shadow-[0_-6px_25px_rgba(0,0,0,0.08)] px-2 pt-1.5 pb-2">
    {(() => {
        const cartCount = (cart || []).reduce((t, i) => t + (i.quantity || 1), 0);
        const goToTab = (tab) => {
            setCustomerTab(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        };

        return (
            <div className={`grid ${currentUser ? 'grid-cols-5' : 'grid-cols-3'} items-end max-w-md mx-auto`}>
                {/* ١. بازاڕ (سەرەکی) */}
                <button
                    type="button"
                    onClick={() => goToTab('shop')}
                    className={`flex flex-col items-center justify-center py-1 transition ${
                        customerTab === 'shop' ? 'text-[#5a2675]' : 'text-gray-400 hover:text-gray-600'
                    }`}
                >
                    <i className="fa-solid fa-store text-lg mb-0.5"></i>
                    <span className="text-[10px] font-extrabold">بازاڕ</span>
                </button>

                {/* ٢. دڵخوازەکان (کاتێک چووەتە ژوورەوە لەم شوێنەیە) */}
                {currentUser && (
                    <button
                        type="button"
                        onClick={() => goToTab('wishlist')}
                        className={`relative flex flex-col items-center justify-center py-1 transition ${
                            customerTab === 'wishlist' ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        <div className="relative">
                            <i className={`${customerTab === 'wishlist' ? 'fa-solid' : 'fa-regular'} fa-heart text-lg mb-0.5`}></i>
                            {wishlist?.length > 0 && (
                                <span className="absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border border-white">
                                    {wishlist.length}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-extrabold">دڵخواز</span>
                    </button>
                )}

                {/* ٣. سەبەتە (دوگمەی دیاری ناوەڕاست) */}
                <button
                    type="button"
                    onClick={() => setIsCartOpen(true)}
                    className="flex flex-col items-center justify-center -mt-5 group focus:outline-none"
                >
                    <div className="relative w-13 h-13 w-[52px] h-[52px] rounded-2xl bg-gradient-to-tr from-[#391053] to-[#5a2675] text-white shadow-lg shadow-blue-300/70 border-4 border-white flex items-center justify-center group-active:scale-95 transition">
                        <i className="fa-solid fa-cart-shopping text-lg"></i>
                        {cartCount > 0 && (
                            <span className="absolute -top-1.5 -left-1.5 min-w-[20px] h-5 px-1 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white shadow">
                                {cartCount}
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-extrabold text-[#5a2675] mt-0.5">سەبەتە</span>
                </button>

                {/* ئەگەر میوان بوو: دڵخوازەکان لە لای چەپ */}
                {!currentUser && (
                    <button
                        type="button"
                        onClick={() => goToTab('wishlist')}
                        className={`relative flex flex-col items-center justify-center py-1 transition ${
                            customerTab === 'wishlist' ? 'text-red-500' : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        <div className="relative">
                            <i className={`${customerTab === 'wishlist' ? 'fa-solid' : 'fa-regular'} fa-heart text-lg mb-0.5`}></i>
                            {wishlist?.length > 0 && (
                                <span className="absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border border-white">
                                    {wishlist.length}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-extrabold">دڵخواز</span>
                    </button>
                )}

                {/* ٤. داواکارییەکان */}
                {currentUser && (
                    <button
                        type="button"
                        onClick={() => goToTab('orders')}
                        className={`relative flex flex-col items-center justify-center py-1 transition ${
                            customerTab === 'orders' ? 'text-[#5a2675]' : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        <div className="relative">
                            <i className="fa-solid fa-bag-shopping text-lg mb-0.5"></i>
                            {unreadOrdersCount > 0 && (
                                <span className="absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 bg-amber-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border border-white">
                                    {unreadOrdersCount}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-extrabold">کڕینەکانم</span>
                    </button>
                )}

                {/* ٥. نامەکان */}
                {currentUser && (
                    <button
                        type="button"
                        onClick={() => goToTab('chats')}
                        className={`relative flex flex-col items-center justify-center py-1 transition ${
                            customerTab === 'chats' ? 'text-[#5a2675]' : 'text-gray-400 hover:text-gray-600'
                        }`}
                    >
                        <div className="relative">
                            <i className="fa-solid fa-comment-dots text-lg mb-0.5"></i>
                            {unreadMessagesCount > 0 && (
                                <span className="absolute -top-1.5 -left-2.5 min-w-[16px] h-4 px-1 bg-red-500 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center border border-white animate-pulse">
                                    {unreadMessagesCount}
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] font-extrabold">نامەکان</span>
                    </button>
                )}
            </div>
        );
    })()}
</nav>

                    </div>
                );
}

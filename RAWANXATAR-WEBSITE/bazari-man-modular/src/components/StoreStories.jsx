import React, { useState, useEffect, useMemo, useRef } from 'react';

const isVideoStory = (story) => {
    if (!story) return false;
    if (story.media_type === 'video') return true;
    return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(story.image_url || '');
};

export default function StoreStories({
    supabaseDb,
    vendorProfiles = {},
    products = [],
    activeVendorFilter,
    setActiveVendorFilter,
    setActiveTab,
    openProductDetails,
    handleBuyClick,
    getFinalPrice
}) {
    const [stories, setStories] = useState([]);
    const [seenStoryIds, setSeenStoryIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('seen_vendor_stories') || '[]');
        } catch {
            return [];
        }
    });

    const [viewerOpen, setViewerOpen] = useState(false);
    const [activeGroupIndex, setActiveGroupIndex] = useState(0);
    const [activeStoryIndex, setActiveStoryIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    const timerRef = useRef(null);
    const storyVideoRef = useRef(null);

    const IMAGE_DURATION = 5500;

    useEffect(() => {
        if (!supabaseDb) return;

        const fetchActiveStories = async () => {
            const nowIso = new Date().toISOString();
            const { data, error } = await supabaseDb
                .from('vendor_stories')
                .select('*')
                .gt('expires_at', nowIso)
                .order('created_at', { ascending: false });

            if (!error && data) {
                setStories(data);
            }
        };

        fetchActiveStories();
    }, [supabaseDb]);

    const storyGroups = useMemo(() => {
        const grouped = {};
        stories.forEach(story => {
            const vId = String(story.vendor_id);
            if (!grouped[vId]) grouped[vId] = [];
            grouped[vId].push(story);
        });

        return Object.entries(grouped)
            .map(([vendorId, vendorStories]) => ({
                vendorId,
                vendor: vendorProfiles[vendorId] || { name: 'دوکان' },
                stories: vendorStories,
                hasUnseen: vendorStories.some(s => !seenStoryIds.includes(s.id))
            }))
            .sort((a, b) => Number(b.hasUnseen) - Number(a.hasUnseen));
    }, [stories, vendorProfiles, seenStoryIds]);

    const allStoresOrdered = useMemo(() => {
        const withStoriesIds = new Set(storyGroups.map(g => g.vendorId));
        const otherStores = Object.entries(vendorProfiles)
            .filter(([id]) => !withStoriesIds.has(String(id)))
            .map(([id, vendor]) => ({
                vendorId: String(id),
                vendor,
                stories: [],
                hasUnseen: false
            }));

        return [...storyGroups, ...otherStores];
    }, [storyGroups, vendorProfiles]);

    const currentGroup = storyGroups[activeGroupIndex];
    const currentStory = currentGroup?.stories?.[activeStoryIndex];
    const currentIsVideo = isVideoStory(currentStory);

    const linkedProduct = useMemo(() => {
        if (!currentStory?.product_id) return null;
        return products.find(p => String(p.id) === String(currentStory.product_id)) || null;
    }, [currentStory, products]);

    useEffect(() => {
        if (!viewerOpen || !currentStory) return;
        if (!seenStoryIds.includes(currentStory.id)) {
            const updated = [...seenStoryIds, currentStory.id].slice(-100);
            setSeenStoryIds(updated);
            try {
                localStorage.setItem('seen_vendor_stories', JSON.stringify(updated));
            } catch {
                // ignore
            }
        }
    }, [viewerOpen, currentStory, seenStoryIds]);

    const goNext = () => {
        if (!currentGroup) return;
        if (activeStoryIndex < currentGroup.stories.length - 1) {
            setActiveStoryIndex(prev => prev + 1);
            setProgress(0);
        } else if (activeGroupIndex < storyGroups.length - 1) {
            setActiveGroupIndex(prev => prev + 1);
            setActiveStoryIndex(0);
            setProgress(0);
        } else {
            setViewerOpen(false);
        }
    };

    const goPrev = () => {
        if (!currentGroup) return;
        if (activeStoryIndex > 0) {
            setActiveStoryIndex(prev => prev - 1);
            setProgress(0);
        } else if (activeGroupIndex > 0) {
            const prevGroup = storyGroups[activeGroupIndex - 1];
            setActiveGroupIndex(prev => prev - 1);
            setActiveStoryIndex(Math.max(0, prevGroup.stories.length - 1));
            setProgress(0);
        }
    };

    // تایمەر تەنها بۆ ستۆری وێنە (ڤیدیۆ خۆی بەپێی کاتی ڤیدیۆکە هێڵەکە دەجوڵێنێت)
    useEffect(() => {
        if (!viewerOpen || isPaused || !currentStory || currentIsVideo) return;

        const tick = 50;
        const step = (tick / IMAGE_DURATION) * 100;

        timerRef.current = setInterval(() => {
            setProgress(prev => {
                if (prev + step >= 100) {
                    clearInterval(timerRef.current);
                    goNext();
                    return 0;
                }
                return prev + step;
            });
        }, tick);

        return () => clearInterval(timerRef.current);
    }, [viewerOpen, isPaused, currentIsVideo, activeGroupIndex, activeStoryIndex, storyGroups.length]);

    // کۆنتڕۆڵی وەستاندن و پەخشکردنەوەی ڤیدیۆ بە دەستگرتن
    useEffect(() => {
        const vid = storyVideoRef.current;
        if (!viewerOpen || !currentIsVideo || !vid) return;

        if (isPaused) {
            vid.pause();
        } else {
            vid.play().catch(() => {
                // ئەگەر براوزەر ڕێگەی بە دەنگی ئۆتۆماتیکی نەدا، بە بێدەنگی پەخشی بکات
                setIsMuted(true);
                vid.muted = true;
                vid.play().catch(() => {});
            });
        }
    }, [viewerOpen, currentIsVideo, isPaused, currentStory?.id]);

    const formatTimeAgo = (dateStr) => {
        if (!dateStr) return 'ئێستا';
        const diffMins = Math.max(1, Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000));
        if (diffMins < 60) return `پێش ${diffMins} خولەک`;
        const diffHours = Math.floor(diffMins / 60);
        return `پێش ${diffHours} کاتژمێر`;
    };

    const handleCircleClick = (item) => {
        if (item.stories.length > 0) {
            const idx = storyGroups.findIndex(g => g.vendorId === item.vendorId);
            if (idx !== -1) {
                setActiveGroupIndex(idx);
                setActiveStoryIndex(0);
                setProgress(0);
                setIsPaused(false);
                setViewerOpen(true);
                return;
            }
        }
        setActiveTab('all');
        setActiveVendorFilter(
            String(activeVendorFilter) === String(item.vendorId) ? 'all' : item.vendorId
        );
    };

    const calcPrice = (price, discount) => {
        if (getFinalPrice) return getFinalPrice(price, discount);
        const p = Number(price || 0);
        const d = Number(discount || 0);
        return d > 0 ? Math.round(p - (p * d) / 100) : p;
    };

    if (allStoresOrdered.length === 0) return null;

    return (
        <>
            <div className="mb-5">
                <div className="flex items-center justify-between mb-2.5 px-1">
                    <h3 className="font-extrabold text-[#391053] text-sm sm:text-base flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                        ستۆری و دوکانەکان
                    </h3>
                    {activeVendorFilter && activeVendorFilter !== 'all' && (
                        <button
                            type="button"
                            onClick={() => setActiveVendorFilter('all')}
                            className="text-[11px] font-bold text-[#5a2675] bg-white/80 px-2.5 py-1 rounded-full shadow-sm hover:bg-white transition"
                        >
                            پیشاندانی هەموو دوکانەکان
                        </button>
                    )}
                </div>

                <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 px-1 no-scrollbar">
                    {allStoresOrdered.map(item => {
                        const hasStories = item.stories.length > 0;
                        const isSelected = String(activeVendorFilter) === String(item.vendorId);

                        const ringClass = hasStories
                            ? item.hasUnseen
                                ? 'bg-gradient-to-tr from-[#391053] via-rose-500 to-[#c9a8f1] p-[2.5px] shadow-md shadow-rose-500/20'
                                : 'bg-slate-300 p-[2px]'
                            : isSelected
                                ? 'bg-[#391053] p-[2.5px]'
                                : 'bg-gradient-to-tr from-[#c9a8f1] via-[#9d72b3]/50 to-white p-[2px]';

                        return (
                            <button
                                key={item.vendorId}
                                type="button"
                                onClick={() => handleCircleClick(item)}
                                className="flex flex-col items-center gap-1.5 shrink-0 w-[68px] sm:w-[76px] group focus:outline-none"
                            >
                                <div className="relative">
                                    <div className={`w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full ${ringClass} transition-transform duration-300 group-hover:scale-105`}>
                                        <div className="w-full h-full rounded-full bg-white p-[2px] overflow-hidden">
                                            {item.vendor?.logo_url ? (
                                                <img
                                                    src={item.vendor.logo_url}
                                                    alt={item.vendor.name}
                                                    className="w-full h-full rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-full h-full rounded-full bg-[#FAF7FE] text-[#5a2675] flex items-center justify-center">
                                                    <i className="fa-solid fa-store text-lg"></i>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {hasStories && (
                                        <span className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 text-[8px] font-black px-1.5 py-0.5 rounded-full border border-white shadow-sm ${
                                            item.hasUnseen
                                                ? 'bg-gradient-to-r from-[#5a2675] to-rose-500 text-white'
                                                : 'bg-slate-600 text-white'
                                        }`}>
                                            ستۆری
                                        </span>
                                    )}
                                </div>

                                <span className={`text-[11px] font-bold truncate w-full text-center transition ${
                                    isSelected ? 'text-[#391053]' : 'text-slate-700 group-hover:text-[#5a2675]'
                                }`}>
                                    {item.vendor?.name || 'دوکان'}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* پەنجەرەی پیشاندانی ستۆری (وێنە و ڤیدیۆ) */}
            {viewerOpen && currentGroup && currentStory && (
                <div className="fixed inset-0 z-[120] bg-slate-950/95 backdrop-blur-md flex items-center justify-center sm:p-4 select-none">
                    <div
                        className="relative w-full h-full sm:w-[390px] sm:h-[88vh] sm:max-h-[760px] sm:rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10 flex flex-col"
                        onMouseDown={() => setIsPaused(true)}
                        onMouseUp={() => setIsPaused(false)}
                        onMouseLeave={() => setIsPaused(false)}
                        onTouchStart={() => setIsPaused(true)}
                        onTouchEnd={() => setIsPaused(false)}
                    >
                        {currentIsVideo ? (
                            <video
                                key={currentStory.id}
                                ref={storyVideoRef}
                                src={currentStory.image_url}
                                autoPlay
                                playsInline
                                muted={isMuted}
                                onTimeUpdate={(e) => {
                                    const vid = e.currentTarget;
                                    if (vid.duration) {
                                        setProgress((vid.currentTime / vid.duration) * 100);
                                    }
                                }}
                                onEnded={goNext}
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        ) : (
                            <img
                                src={currentStory.image_url}
                                alt={currentStory.caption || 'ستۆری'}
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                        )}

                        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85 pointer-events-none" />

                        {/* ناوچەکانی کلیککردن بۆ چوونە پێش و دوا */}
                        <div className="absolute inset-0 z-10 flex">
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                    goPrev();
                                }}
                                className="w-1/3 h-full cursor-pointer"
                            />
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                    goNext();
                                }}
                                className="w-2/3 h-full cursor-pointer"
                            />
                        </div>

                        {/* هێڵەکانی کات + زانیاری دوکان + دوگمەی دەنگ */}
                        <div className="relative z-20 p-3.5 pt-4">
                            <div className="flex gap-1.5 mb-3" dir="ltr">
                                {currentGroup.stories.map((s, idx) => (
                                    <div key={s.id} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-white rounded-full transition-all duration-75"
                                            style={{
                                                width:
                                                    idx < activeStoryIndex
                                                        ? '100%'
                                                        : idx === activeStoryIndex
                                                            ? `${progress}%`
                                                            : '0%'
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setViewerOpen(false);
                                        setActiveTab('all');
                                        setActiveVendorFilter(currentGroup.vendorId);
                                    }}
                                    className="flex items-center gap-2.5 text-white hover:opacity-90 transition"
                                >
                                    <div className="w-9 h-9 rounded-full bg-white p-0.5 overflow-hidden shrink-0">
                                        {currentGroup.vendor?.logo_url ? (
                                            <img
                                                src={currentGroup.vendor.logo_url}
                                                alt=""
                                                className="w-full h-full rounded-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full rounded-full bg-[#391053] flex items-center justify-center text-xs">
                                                <i className="fa-solid fa-store"></i>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-right leading-tight">
                                        <p className="text-xs sm:text-sm font-extrabold">{currentGroup.vendor?.name || 'دوکان'}</p>
                                        <p className="text-[10px] text-white/75">{formatTimeAgo(currentStory.created_at)}</p>
                                    </div>
                                </button>

                                <div className="flex items-center gap-1.5">
                                    {currentIsVideo && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setIsMuted(prev => !prev);
                                            }}
                                            className="w-8 h-8 rounded-full bg-black/45 hover:bg-white/20 text-white flex items-center justify-center transition"
                                            title={isMuted ? 'کردنەوەی دەنگ' : 'بێدەنگکردن'}
                                        >
                                            <i className={`fa-solid ${isMuted ? 'fa-volume-xmark' : 'fa-volume-high'} text-xs`}></i>
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setViewerOpen(false);
                                            setActiveTab('all');
                                            setActiveVendorFilter(currentGroup.vendorId);
                                        }}
                                        className="text-[11px] font-bold bg-white/15 hover:bg-white/25 backdrop-blur-md text-white px-2.5 py-1.5 rounded-full border border-white/20 transition"
                                    >
                                        دوکان
                                    </button>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setViewerOpen(false);
                                        }}
                                        className="w-8 h-8 rounded-full bg-black/45 hover:bg-white/20 text-white flex items-center justify-center transition"
                                    >
                                        <i className="fa-solid fa-xmark text-base"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* نووسین و کارتی کڕینی کاڵا */}
                        <div className="relative z-20 mt-auto p-4 space-y-3">
                            {currentStory.caption && (
                                <p className="text-white text-xs sm:text-sm font-semibold text-center leading-relaxed bg-black/35 backdrop-blur-sm px-3.5 py-2 rounded-2xl border border-white/10">
                                    {currentStory.caption}
                                </p>
                            )}

                            {linkedProduct && (() => {
                                const imgs = linkedProduct.image_url ? linkedProduct.image_url.split(',').filter(Boolean) : [];
                                const finalPrice = calcPrice(linkedProduct.price, linkedProduct.discount);
                                const isOutOfStock = (linkedProduct.stock || 0) === 0;

                                return (
                                    <div
                                        onClick={(e) => e.stopPropagation()}
                                        className="bg-white/95 backdrop-blur-xl rounded-2xl p-2.5 shadow-xl border border-white flex items-center gap-3"
                                    >
                                        <div
                                            onClick={() => {
                                                setViewerOpen(false);
                                                openProductDetails(linkedProduct);
                                            }}
                                            className="w-14 h-14 rounded-xl bg-[#FAF7FE] overflow-hidden shrink-0 cursor-pointer relative"
                                        >
                                            {imgs[0] ? (
                                                <img src={imgs[0]} alt={linkedProduct.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                    <i className="fa-regular fa-image"></i>
                                                </div>
                                            )}
                                            {linkedProduct.discount > 0 && (
                                                <span className="absolute top-1 right-1 bg-rose-500 text-white text-[9px] font-black px-1.5 rounded-full">
                                                    -{linkedProduct.discount}%
                                                </span>
                                            )}
                                        </div>

                                        <div
                                            onClick={() => {
                                                setViewerOpen(false);
                                                openProductDetails(linkedProduct);
                                            }}
                                            className="flex-1 min-w-0 cursor-pointer"
                                        >
                                            <h4 className="text-xs font-extrabold text-slate-800 truncate">
                                                {linkedProduct.name}
                                            </h4>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-xs sm:text-sm font-black text-[#391053]">
                                                    {Number(finalPrice).toLocaleString()} د.ع
                                                </span>
                                                {linkedProduct.discount > 0 && (
                                                    <span className="text-[10px] text-slate-400 line-through">
                                                        {Number(linkedProduct.price).toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={isOutOfStock}
                                            onClick={() => {
                                                handleBuyClick(linkedProduct);
                                                setViewerOpen(false);
                                            }}
                                            className={`px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition active:scale-95 ${
                                                isOutOfStock
                                                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                                                    : 'bg-gradient-to-l from-[#391053] to-[#5a2675] text-white shadow-md shadow-[#391053]/25'
                                            }`}
                                        >
                                            <i className="fa-solid fa-cart-plus"></i>
                                            <span>{isOutOfStock ? 'نەماوە' : 'کڕین'}</span>
                                        </button>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
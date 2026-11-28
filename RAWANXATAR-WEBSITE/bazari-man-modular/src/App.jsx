import React, { useState, useEffect, useRef } from 'react';
import { supabaseDb } from './supabaseClient';
import Auth from './Auth';
import ChatView from './components/ChatView';
import CartModal from './components/CartModal';
import CheckoutModal from './components/CheckoutModal';
import ImageModal from './components/ImageModal';
import SizeModal from './components/SizeModal';
import AdminDashboard from './components/AdminDashboard';
import CustomerDashboard from './components/CustomerDashboard';
import VendorDashboard from './components/VendorDashboard';


function App() {
    const [role, setRole] = useState('buyer');

    const [currentUser, setCurrentUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('currentUser')) || null; } catch(e) { return null; }
    });
    const [cart, setCart] = useState(() => {
        try { return JSON.parse(localStorage.getItem('cart')) || []; } catch(e) { return []; }
    });
    const [wishlist, setWishlist] = useState(() => {
        try { return JSON.parse(localStorage.getItem('wishlist')) || []; } catch(e) { return []; }
    });
    const [adminSettings, setAdminSettings] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('adminSettings')) || {
                deliveryFee: 5000,
                commissionRate: 5,
                monthlyRentFee: 25000,
                freeTrialDays: 0,
                adminWhatsapp: ''
            };
        } catch(e) {
            return { deliveryFee: 5000, commissionRate: 5, monthlyRentFee: 25000, freeTrialDays: 0, adminWhatsapp: '' };
        }
    });
    
    const [banners, setBanners] = useState([]);
    const [categories, setCategories] = useState([
        { slug: 'clothing', name: 'جلوبەرگ', icon: 'fa-shirt' },
        { slug: 'accessories', name: 'ئێکسسوارات', icon: 'fa-glasses' },
        { slug: 'car-parts', name: 'پارچەی ئۆتۆمبێل', icon: 'fa-car' }
    ]);
    const [reviews, setReviews] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const chatEndRef = useRef(null);

    const [products, setProducts] = useState([]);
    const [vendorProfiles, setVendorProfiles] = useState({});
    const [customerProfiles, setCustomerProfiles] = useState({});
    const [notifications, setNotifications] = useState([]);
    const [allOrders, setAllOrders] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [uploadingImage, setUploadingImage] = useState(false);

    const [authMode, setAuthMode] = useState('login'); 
    const [authType, setAuthType] = useState('customer');
    const [authForm, setAuthForm] = useState({ email: '', password: '', storeName: '', customerName: '', phone: '', address: '' });

    const [activeTab, setActiveTab] = useState('all');
    const [activeVendorFilter, setActiveVendorFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    
    const [adminVendorSearch, setAdminVendorSearch] = useState('');
    const [adminCustomerSearch, setAdminCustomerSearch] = useState('');

    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    
    const [sizeModal, setSizeModal] = useState({ isOpen: false, product: null, selectedSize: '' });
    const [imageModal, setImageModal] = useState({ isOpen: false, images: [], currentIndex: 0, productName: '' });

    const [reviewModal, setReviewModal] = useState({ isOpen: false, product: null });
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });

    const [vendorTab, setVendorTab] = useState('analytics');
    const [customerTab, setCustomerTab] = useState('shop');
    const [adminTab, setAdminTab] = useState('overview'); 
    
    const [newProduct, setNewProduct] = useState({ name: '', price: '', discount: 0, category: 'clothing', image_url: '', stock: 1, sizes: '', description: '' });
    const [editingProduct, setEditingProduct] = useState(null); 
    const [checkoutForm, setCheckoutForm] = useState({ name: '', address: '', phone: '' });

    const [customerProfileForm, setCustomerProfileForm] = useState({ name: '', phone: '', address: '' });

    const [toast, setToast] = useState({ show: false, title: '', message: '', type: 'success' });

    const [showAuthModal, setShowAuthModal] = useState(false);
    const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
    const [newPassword, setNewPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [updatingPassword, setUpdatingPassword] = useState(false);

const triggerToast = (message, type = 'success', title = '') => {
    const defaultTitle = type === 'error' ? 'هەڵەیەک ڕوویدا!' : type === 'order' ? 'پیرۆزە! کڕینێکی نوێ 🎉' : 'سەرکەوتوو بوو!';
    setToast({ show: true, title: title || defaultTitle, message, type });
    setTimeout(() => {
        setToast(prev => ({ ...prev, show: false }));
    }, 5000);
};
    
    const isInitialNotifLoad = useRef(true);
    const prevNotifCountRef = useRef(0);
    
    const [lastViewedNotifCount, setLastViewedNotifCount] = useState(() => {
        try { return parseInt(localStorage.getItem('lastViewedNotifCount')) || 0; } catch(e) { return 0; }
    });

    useEffect(() => {
        if (currentUser?.id && currentUser.role === 'vendor') {
            try {
                const saved = parseInt(localStorage.getItem(`lastViewedNotifCount_${currentUser.id}`)) || 0;
                setLastViewedNotifCount(saved);
            } catch (e) {
                setLastViewedNotifCount(0);
            }
            isInitialNotifLoad.current = true;
        }
    }, [currentUser?.id, currentUser?.role]);
    
    const [hasProcessedSharedLink, setHasProcessedSharedLink] = useState(false);

    const getFinalPrice = (price, discount) => {
        if (!discount || discount <= 0) return price || 0;
        return (price || 0) - ((price || 0) * discount / 100);
    };

    const fetchMessages = async (userId) => {
        if (!userId) return;
        try {
            const { data: msgsData } = await supabaseDb
                .from('messages')
                .select('*')
                .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
                .order('created_at', { ascending: true });
            
            if (msgsData) setMessages(msgsData);
        } catch (error) {
            console.error("Error fetching messages:", error);
        }
    };

    useEffect(() => {
        fetchData();

        const { data: authListener } = supabaseDb.auth.onAuthStateChange((event) => {
            if (event === 'PASSWORD_RECOVERY') {
                setIsPasswordRecovery(true);
            }
            if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                fetchData();
            }
        });
        
        const localUser = currentUser;
        if (localUser && localUser.role !== 'admin') {
            fetchMessages(localUser.id);
        }
        
        supabaseDb.auth.getUser().then(async ({ data: { user }, error }) => {
            if (error || !user) {
                setCurrentUser(null);
                localStorage.removeItem('currentUser');
                return;
            }

            if (user.email === 'vampireqaneh@gmail.com') {
                setRole('admin');
                setCurrentUser({ id: user.id, role: 'admin', name: 'خاوەنی ماڵپەڕ', email: user.email });
                return;
            }

            const { data: vData } = await supabaseDb.from('vendor_profiles').select('*').eq('id', user.id).maybeSingle();
            if (vData) {
                setRole('vendor');
                setCurrentUser({ id: user.id, role: 'vendor', name: vData.name, email: user.email });
                fetchMessages(user.id);
            } else {
                const { data: cData } = await supabaseDb.from('customer_profiles').select('*').eq('id', user.id).maybeSingle();
                if (cData) {
                    setRole('customer');
                    setCurrentUser({ id: user.id, role: 'customer', name: cData.name, phone: cData.phone, address: cData.address, email: user.email });
                    fetchMessages(user.id);
                } else {
                    const fallbackRole = user.user_metadata?.role || 'customer';
                    setRole(fallbackRole);
                    setCurrentUser({ id: user.id, role: fallbackRole, name: user.user_metadata?.full_name || 'بەکارهێنەر', email: user.email });
                }
            }

        });

        const channel = supabaseDb.channel('custom-all-channel')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => { fetchData(); })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => { fetchData(); })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'reviews' }, () => { fetchData(); })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => { fetchData(); })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'vendor_profiles' }, () => { fetchData(); })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, () => { fetchData(); })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => { 
                setMessages(prev => {
                    let cUser = null;
                    try { cUser = JSON.parse(localStorage.getItem('currentUser')); } catch(e) {}
                    if (cUser && (payload.new.sender_id === cUser.id || payload.new.receiver_id === cUser.id)) {
                        const isDuplicate = prev.some(m => m.id === payload.new.id || (m.sender_id === payload.new.sender_id && m.message === payload.new.message && m.id.toString().startsWith('temp-')));
                        if (isDuplicate) return prev;
                        return [...prev, payload.new];
                    }
                    return prev;
                });
            })
          
            .subscribe();

        return () => {
            supabaseDb.removeChannel(channel);
            authListener.subscription.unsubscribe();
        };
    }, []);

    useEffect(() => {
        // ١. دروستکردنی کەناڵێکی پەیوەندی ڕاستەوخۆ لەگەڵ Supabase
        const productsChannel = supabaseDb
            .channel('products-stock-realtime')
            .on(
                'postgres_changes',
                // ٢. چاودێریکردنی هەر گۆڕانکارییەک (UPDATE) لە خشتەی products
                { event: 'UPDATE', schema: 'public', table: 'products' },
                (payload) => {
                    // ٣. payload.new کاڵا نوێکراوەکەیە بە ژمارەی کۆگا نوێیەکەوە
                    setProducts(prev =>
                        prev.map(p => (p.id === payload.new.id ? { ...p, ...payload.new } : p))
                    );
                }
            )
            .subscribe();
    
        // ٤. داخستنی کەناڵەکە کاتێک بەکارهێنەر پەڕەکە دادەخات (بۆ ئەوەی میمۆری پڕ نەبێت)
        return () => {
            supabaseDb.removeChannel(productsChannel);
        };
    }, []);

    useEffect(() => {
        if (!currentUser?.id || !activeChat?.id) return;
    
        const hasUnread = messages.some(
            m => m.sender_id === activeChat.id && m.receiver_id === currentUser.id && !m.is_read
        );
    
        if (hasUnread) {
            // نوێکردنەوەی خێرا لەسەر شاشە
            setMessages(prev =>
                prev.map(m =>
                    m.sender_id === activeChat.id && m.receiver_id === currentUser.id
                        ? { ...m, is_read: true }
                        : m
                )
            );
    
            // پاشەکەوتکردن لە Supabase تا دوای ڕیفرێش و گەڕانەوە نەگەڕێتەوە
            supabaseDb
                .from('messages')
                .update({ is_read: true })
                .eq('sender_id', activeChat.id)
                .eq('receiver_id', currentUser.id)
                .eq('is_read', false)
                .then(({ error }) => {
                    if (error) console.error('هەڵە لە نوێکردنەوەی دۆخی خوێندنەوە:', error);
                });
        }
    }, [activeChat, messages, currentUser]);

    // تەنها یەک handleRegister لە دەرەوەی useEffect
    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);

        const nameToSave = authType === 'vendor' ? authForm.storeName : authForm.customerName;
        const userRole = authType === 'vendor' ? 'vendor' : 'customer';

        const { data, error } = await supabaseDb.auth.signUp({
            email: authForm.email,
            password: authForm.password,
            options: {
                data: {
                    full_name: nameToSave || 'بەکارهێنەری نوێ',
                    phone: authForm.phone || '',
                    address: authForm.address || '',
                    role: userRole
                }
            }
        });

        if (error) {
            setLoading(false);
            triggerToast('هەڵە لە دروستکردنی هەژمار: ' + error.message, 'error');
            return;
        }

        if (data?.user) {
            if (userRole === 'vendor') {
                const trialDays = Number(adminSettings.freeTrialDays || 0);
                const trialExpiry = trialDays > 0
                    ? new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000).toISOString()
                    : null;

                await supabaseDb.from('vendor_profiles').upsert({
                    id: data.user.id,
                    name: nameToSave || 'دوکانی نوێ',
                    phone: authForm.phone || '',
                    is_approved: trialDays > 0,
                    subscription_expires_at: trialExpiry
                });
            } else {
                await supabaseDb.from('customer_profiles').upsert({
                    id: data.user.id,
                    name: nameToSave || 'کڕیار',
                    phone: authForm.phone || '',
                    address: authForm.address || ''
                });
            }
        }

        setLoading(false);
        setAuthMode('verify');
        setAuthForm(prev => ({
            ...prev,
            storeName: '',
            customerName: '',
            phone: '',
            address: ''
        }));
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (newPassword.length < 6) {
            triggerToast('وشەی نهێنی دەبێت لانیکەم ٦ پیت یان ژمارە بێت.', 'error');
            return;
        }
    
        setUpdatingPassword(true);
        const { error } = await supabaseDb.auth.updateUser({ password: newPassword });
        setUpdatingPassword(false);
    
        if (error) {
            triggerToast('کێشە لە گۆڕینی وشەی نهێنی: ' + error.message, 'error');
        } else {
            triggerToast('وشەی نهێنی بە سەرکەوتوویی گۆڕدرا!', 'success');
            setNewPassword('');
            setIsPasswordRecovery(false);
        }
    };

    // تەنها یەک handleLogin لە دەرەوەی useEffect
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

       

        const { data, error } = await supabaseDb.auth.signInWithPassword({
            email: authForm.email,
            password: authForm.password,
        });

                if (error) {
            setLoading(false);
            if (error.message.includes("Email not confirmed")) {
                triggerToast("تکایە سەرەتا هەژمارەکەت ئەکتیڤ بکە. سەردانی ئیمێڵەکەت بکە و کلیک لە لینکی ڤێریفای بکە.", 'error');
            } else {
                triggerToast("ئیمێڵ یان وشەی نهێنی هەڵەیە.", 'error');
            }
            return;
        }

        const user = data.user;
        const meta = user.user_metadata || {};

        if (user.email === 'vampireqaneh@gmail.com') {
            setRole('admin');
            setCurrentUser({ id: user.id, role: 'admin', name: 'خاوەنی ماڵپەڕ', email: user.email });
            await fetchData();
            setLoading(false);
            setShowAuthModal(false);
            return;
        }

        const userRole = meta.role || 'customer';
        setRole(userRole);

        if (userRole === 'vendor') {
            const { data: vData } = await supabaseDb.from('vendor_profiles').select('*').eq('id', user.id).maybeSingle();
            setCurrentUser({
                id: user.id,
                role: 'vendor',
                name: vData?.name || meta.full_name || 'فرۆشیار',
                email: user.email
            });
        } else {
            const { data: cData } = await supabaseDb.from('customer_profiles').select('*').eq('id', user.id).maybeSingle();
            setCurrentUser({
                id: user.id,
                role: 'customer',
                name: cData?.name || meta.full_name || 'کڕیار',
                phone: cData?.phone || meta.phone || '',
                address: cData?.address || meta.address || '',
                email: user.email
            });
        }

        await fetchData();
        fetchMessages(user.id);
        setLoading(false);
        triggerToast("بە سەرکەوتوویی چوویتە ژوورەوە!", 'success');
        setShowAuthModal(false);
    };

    useEffect(() => {
        const processSharedLink = async () => {
            if ((!currentUser || currentUser.role === 'customer') && products.length > 0 && !hasProcessedSharedLink) {
                try {
                    const urlParams = new URLSearchParams(window.location.search);
                    const sharedProductId = urlParams.get('product_id');
                    
                    if (sharedProductId) {
                        const product = products.find(p => p.id && p.id.toString() === sharedProductId);
                        if (product) {
                            const pImages = product.image_url ? product.image_url.split(',').filter(u=>u) : [];
                            
                            setCustomerTab('shop');
                            setActiveTab(product.category || 'clothing');
                            
                            setTimeout(() => {
                                setImageModal({ isOpen: true, images: pImages, currentIndex: 0, productName: product.name });
                            }, 500);
                        }
                        
                        window.history.replaceState({}, document.title, window.location.pathname);
                        setHasProcessedSharedLink(true);
                    }
                } catch (error) {
                    console.error("Error processing shared link:", error);
                }
            }
        };

        processSharedLink();
    }, [currentUser, products, hasProcessedSharedLink]);

    useEffect(() => {
        if (currentUser && currentUser.role === 'vendor' && notifications.length > 0) {
            const myNotifs = notifications.filter(n => n.vendor_id === currentUser.id);
            
            if (isInitialNotifLoad.current) {
                isInitialNotifLoad.current = false;
                prevNotifCountRef.current = myNotifs.length;
                return;
            }

            if (myNotifs.length > prevNotifCountRef.current) {
                triggerToast('داواکارییەکی نوێ هەیە', 'order');
                
                try {
                    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                    audio.play();
                } catch(e) { console.log('کێشە لە لێدانی دەنگ', e); }

            }
            prevNotifCountRef.current = myNotifs.length;
        }
    }, [notifications, currentUser]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, activeChat]);

   

    useEffect(() => { 
        if (currentUser) localStorage.setItem('currentUser', JSON.stringify(currentUser)); 
        else localStorage.removeItem('currentUser');
    }, [currentUser]);
    useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
    useEffect(() => { localStorage.setItem('wishlist', JSON.stringify(wishlist)); }, [wishlist]);
    useEffect(() => { localStorage.setItem('adminSettings', JSON.stringify(adminSettings)); }, [adminSettings]);

    const fetchData = async () => {
        try {
            const { data: vendorsData } = await supabaseDb.from('vendor_profiles').select('*');
            if (vendorsData) {
                const vMap = {};
                vendorsData.forEach(v => vMap[v.id] = v);
                setVendorProfiles(vMap);
            }

            const { data: customersData } = await supabaseDb.from('customer_profiles').select('*');
            if (customersData) {
                const cMap = {};
                customersData.forEach(c => cMap[c.id] = c);
                setCustomerProfiles(cMap);
            }

            const { data: productsData } = await supabaseDb.from('products').select('*').order('created_at', { ascending: false });
            if (productsData) setProducts(productsData);

            const { data: bannersData } = await supabaseDb
                .from('banners')
                .select('*')
                .order('created_at', { ascending: false });
            if (bannersData) setBanners(bannersData);

            const { data: categoriesData } = await supabaseDb
                .from('categories')
                .select('*')
                .order('created_at', { ascending: true });
            if (categoriesData && categoriesData.length > 0) setCategories(categoriesData);

            const { data: notifsData } = await supabaseDb.from('notifications').select('*').order('created_at', { ascending: true });
            if (notifsData) setNotifications(notifsData);
            
            const { data: reviewsData } = await supabaseDb.from('reviews').select('*').order('created_at', { ascending: false });
            if (reviewsData) setReviews(reviewsData);

            const { data: ordersData } = await supabaseDb.from('orders').select('*').order('created_at', { ascending: false });
            if (ordersData) setAllOrders(ordersData);

            const { data: settingsData } = await supabaseDb
    .from('app_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

    if (settingsData) {
        setAdminSettings({
            deliveryFee: settingsData.delivery_fee ?? 5000,
            commissionRate: settingsData.commission_rate ?? 5,
            monthlyRentFee: settingsData.monthly_rent_fee ?? 25000,
            freeTrialDays: settingsData.free_trial_days ?? 0,
            adminWhatsapp: settingsData.admin_whatsapp || ''
        });
    }        

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const updateAdminSettings = async (newSettings) => {
        setAdminSettings(newSettings);
        const { error } = await supabaseDb.from('app_settings').upsert({
            id: 1,
            delivery_fee: Number(newSettings.deliveryFee || 0),
            commission_rate: Number(newSettings.commissionRate || 0),
            monthly_rent_fee: Number(newSettings.monthlyRentFee || 0),
            free_trial_days: Number(newSettings.freeTrialDays || 0),
            admin_whatsapp: (newSettings.adminWhatsapp || '').trim()
        });
        if (error) {
            triggerToast('کێشە لە سەیڤکردنی ڕێکخستنەکان: ' + error.message, 'error');
        } else {
            triggerToast('ڕێکخستنەکان بۆ هەموو بەکارهێنەران نوێکرانەوە!', 'success');
        }
    };

    const getVendorRating = (vendorId) => {
        const vendorReviews = reviews.filter(r => r.vendor_id === vendorId);
        if (vendorReviews.length === 0) return null;
        const sum = vendorReviews.reduce((acc, r) => acc + r.rating, 0);
        return (sum / vendorReviews.length).toFixed(1);
    };

    const getProductRating = (productId) => {
        const productReviews = reviews.filter(r => r.product_id === productId);
        if (productReviews.length === 0) return null;
        const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
        return { avg: (sum / productReviews.length).toFixed(1), count: productReviews.length };
    };

   

     
    const logout = async () => { 
        await supabaseDb.auth.signOut(); 
        setCurrentUser(null); 
        setNotifications([]);
        setMessages([]);
        setActiveChat(null);
        isInitialNotifLoad.current = true;
        prevNotifCountRef.current = 0;
        localStorage.removeItem('currentUser');
    };

    const handleBuyClick = (product) => {
        if (product.sizes && product.sizes.trim() !== '') {
            setSizeModal({ isOpen: true, product: product, selectedSize: '' });
        } else {
            addToCart(product, null);
        }
    };

    const toggleWishlist = (e, product) => {
        e.stopPropagation(); 
        const isWishlisted = wishlist.some(item => item.id === product.id);
        if (isWishlisted) {
            setWishlist(wishlist.filter(item => item.id !== product.id));
        } else {
            setWishlist([...wishlist, {id: product.id}]); 
        }
    };

    const handleShare = async (e, product) => {
        e.stopPropagation();
        
        if (!product || !product.id) return;
        
        const productUrl = `${window.location.origin}${window.location.pathname}?product_id=${product.id}`;
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'بازاڕی من',
                    text: `سەیری ئەم کاڵایە بکە: ${product.name}`,
                    url: productUrl
                });
            } catch (error) {
                console.log('کێشە لە شەیرکردن:', error);
            }
        } else {
            try {
                await navigator.clipboard.writeText(`سەیری ئەم کاڵایە بکە: ${product.name} \n ${productUrl}`);
                alert('لینکی کاڵاکە کۆپی کرا بۆ ئەوەی بینێریت بۆ هاوڕێکانت!');
            } catch (err) {
                alert('نەتوانرا کۆپی بکرێت، ئەمەیە لینکەکە: \n' + productUrl);
            }
        }
    };

    const addToCart = (product, size) => {
        const cartItemId = size ? `${product.id}-${size}` : product.id.toString();
        const stock = product.stock || 0;
        
        const totalInCart = cart.filter(item => item.id === product.id).reduce((sum, item) => sum + item.quantity, 0);
        if (totalInCart >= stock) { alert('ببورە، بڕی پێویست لەم کاڵایە نەماوە!'); return; }

        const existing = cart.find(item => (item.cartItemId || item.id.toString()) === cartItemId);
        if (existing) {
            setCart(cart.map(item => (item.cartItemId || item.id.toString()) === cartItemId ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
            setCart([...cart, { ...product, cartItemId, selectedSize: size, quantity: 1 }]);
        }
        
        setSizeModal({ isOpen: false, product: null, selectedSize: '' });
        setIsCartOpen(true); 
    };

    const removeFromCart = (cartItemId) => setCart(cart.filter(item => (item.cartItemId || item.id.toString()) !== cartItemId));
    
    const cartTotal = cart.reduce((sum, item) => sum + (getFinalPrice(item.price, item.discount) * item.quantity), 0);
    
    const uniqueCartVendorIds = [...new Set(cart.map(item => item.vendor_id || 'unknown'))];
    const uniqueVendorsCount = uniqueCartVendorIds.length;
    const baseDeliveryFee = Number(adminSettings?.deliveryFee || 0);
    const deliveryFee = uniqueVendorsCount * baseDeliveryFee;
    const grandTotal = cartTotal + deliveryFee;

    const cartByVendor = uniqueCartVendorIds.map(vId => {
        const items = cart.filter(item => (item.vendor_id || 'unknown') === vId);
        const subtotal = items.reduce((sum, item) => sum + (getFinalPrice(item.price, item.discount) * (item.quantity || 1)), 0);
        return {
            vendorId: vId,
            vendorName: vendorProfiles[vId]?.name || 'دوکان',
            vendorLogo: vendorProfiles[vId]?.logo_url || '',
            items,
            subtotal,
            delivery: baseDeliveryFee
        };
    });

    const openCheckout = () => {
        if (!currentUser) {
            triggerToast('بۆ تەواوکردنی کڕینەکەت، تکایە سەرەتا بچۆ ژوورەوە.', 'error');
            setIsCartOpen(false);
            setShowAuthModal(true);
            return;
        }
        setCheckoutForm({ name: currentUser?.name || '', phone: currentUser?.phone || '', address: currentUser?.address || '' });
        setIsCheckoutOpen(true);
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        if (cart.length === 0) return;
        const newOrder = {
            customer_name: checkoutForm.name,
            customer_phone: checkoutForm.phone,
            customer_address: checkoutForm.address,
            total: grandTotal, 
            items: cart
        };
        
        const { error: orderError } = await supabaseDb.from('orders').insert([newOrder]);
        if (orderError) { alert('هەڵە لە ناردنی داواکاری: ' + orderError.message); return; }

        const vendorSubtotals = {};
        cart.forEach(item => {
            const vId = item.vendor_id || 'unknown';
            const lineTotal = getFinalPrice(item.price, item.discount) * (item.quantity || 1);
            vendorSubtotals[vId] = (vendorSubtotals[vId] || 0) + lineTotal;
        });

        const productGroups = {};
        cart.forEach(item => {
            if (!productGroups[item.id]) productGroups[item.id] = { ...item, totalQty: 0, details: [] };
            productGroups[item.id].totalQty += item.quantity;
            productGroups[item.id].details.push(item);
        });

        for (const productId in productGroups) {
            const group = productGroups[productId];
            const { data: updatedStock, error: stockError } = await supabaseDb.rpc('decrement_product_stock', {
                p_id: String(group.id),
                p_qty: Number(group.totalQty)
            });

            if (stockError) {
                console.error('هەڵە لە کەمکردنەوەی کۆگا:', stockError.message);
                alert('هەڵە لە کەمکردنەوەی کۆگا: ' + stockError.message);
            } else if (updatedStock !== null && updatedStock !== undefined) {
                setProducts(prev =>
                    prev.map(p => (String(p.id) === String(group.id) ? { ...p, stock: updatedStock } : p))
                );
            }
            
            for (const item of group.details) {
                const sizeText = item.selectedSize ? ` (قەبارە: ${item.selectedSize})` : '';
                const itemPrice = getFinalPrice(item.price, item.discount) * item.quantity;
                const vendorOrderSubtotal = vendorSubtotals[item.vendor_id] || itemPrice;
                const vendorGrandTotal = vendorOrderSubtotal + baseDeliveryFee;

                const formattedMessage = `کاڵا: ${item.name || 'بێ ناو'}${sizeText} | بڕ: ${item.quantity} دانە\nنرخی کاڵا: ${Number(itemPrice).toLocaleString()} د.ع\n(کرێی گەیاندنی دوکانەکەت: ${Number(baseDeliveryFee).toLocaleString()} د.ع | کۆی پارەی داواکراو بۆ دوکانەکەت: ${Number(vendorGrandTotal).toLocaleString()} د.ع)`;

                await supabaseDb.from('notifications').insert([{
                    vendor_id: item.vendor_id,
                    customer_id: currentUser.id,
                    product_name: item.name || 'بێ ناو',
                    message: formattedMessage,
                    status: 'new'
                }]);
            }
        }

        setCart([]);
        setIsCheckoutOpen(false);
        setIsCartOpen(false);
        setCustomerTab('orders');
        await fetchData();
        alert('داواکارییەکەت بە سەرکەوتوویی نێردرا!');
    };

    const uploadImageToStorage = async (file) => {
        try {
            const fileExt = file.name.split('.').pop();
            const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
            const filePath = `public/${fileName}`;
            const { error: uploadError } = await supabaseDb.storage.from('store-images').upload(filePath, file);
            if (uploadError) throw uploadError;
            const { data } = supabaseDb.storage.from('store-images').getPublicUrl(filePath);
            return data.publicUrl;
        } catch (error) {
            alert('هەڵە لە بەرزکردنەوەی وێنەکە: ' + error.message);
            return null;
        }
    };
    
    const handleProductImageUpload = async (e, isEditing = false) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;
        
        setUploadingImage(true);
        const uploadedUrls = [];
        
        for (const file of files) {
            const url = await uploadImageToStorage(file);
            if (url) uploadedUrls.push(url);
        }
        
        if (uploadedUrls.length > 0) {
            if (isEditing) {
                const existing = editingProduct.image_url ? editingProduct.image_url.split(',').filter(u=>u) : [];
                setEditingProduct({ ...editingProduct, image_url: [...existing, ...uploadedUrls].join(',') });
            } else {
                const existing = newProduct.image_url ? newProduct.image_url.split(',').filter(u=>u) : [];
                setNewProduct({ ...newProduct, image_url: [...existing, ...uploadedUrls].join(',') });
            }
        }
        
        setUploadingImage(false);
    };

    const removeProductImage = (indexToRemove, isEditing) => {
        if (isEditing) {
            const existing = editingProduct.image_url ? editingProduct.image_url.split(',').filter(u=>u) : [];
            existing.splice(indexToRemove, 1);
            setEditingProduct({ ...editingProduct, image_url: existing.join(',') });
        } else {
            const existing = newProduct.image_url ? newProduct.image_url.split(',').filter(u=>u) : [];
            existing.splice(indexToRemove, 1);
            setNewProduct({ ...newProduct, image_url: existing.join(',') });
        }
    };

    const handleLogoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setUploadingImage(true);
        const imageUrl = await uploadImageToStorage(file);
        if (imageUrl) {
            setVendorProfiles({
                ...vendorProfiles,
                [currentUser.id]: { ...vendorProfiles[currentUser.id], logo_url: imageUrl }
            });
        }
        setUploadingImage(false);
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        if (!isVendorActive(vendorProfiles[currentUser?.id])) {
            triggerToast('بەشداریکردنی مانگانەی دوکانەکەت چالاک نییە یان بەسەرچووە. تکایە نوێی بکەرەوە.', 'error');
            return;
        }
        const product = {
            vendor_id: currentUser.id,
            name: newProduct.name,
            price: parseFloat(newProduct.price || 0),
            discount: parseInt(newProduct.discount || 0),
            stock: parseInt(newProduct.stock || 1),
            category: categories.some(c => c.slug === newProduct.category) ? newProduct.category : (categories[0]?.slug || 'clothing'),
            image_url: newProduct.image_url,
            description: newProduct.description || '',
            sizes: newProduct.sizes
        };

        const { error } = await supabaseDb.from('products').insert([product]);
        if (error) { alert('کێشە لە زیادکردن: ' + error.message); return; }
        
        setNewProduct({ name: '', price: '', discount: 0, category: 'clothing', image_url: '', stock: 1, sizes: '', description: '' });
        setVendorTab('dashboard');
        
        fetchData(); 
    };

    const handleUpdateProduct = async (e) => {
        e.preventDefault();
        const updates = {
            name: editingProduct.name,
            price: parseFloat(editingProduct.price || 0),
            discount: parseInt(editingProduct.discount || 0),
            stock: parseInt(editingProduct.stock || 0),
            category: editingProduct.category,
            image_url: editingProduct.image_url,
            description: editingProduct.description || '',
            sizes: editingProduct.sizes
        };

        const { error } = await supabaseDb.from('products').update(updates).eq('id', editingProduct.id);
        if (error) { alert('کێشە لە نوێکردنەوە: ' + error.message); return; }
        
        setEditingProduct(null);
        
        fetchData();
    };

    const handleDeleteProduct = async (id, imageUrl) => {
        if (!confirm('دڵنیایت لە سڕینەوەی ئەم کاڵایە؟')) return;

        if (imageUrl) {
            const urls = imageUrl.split(',').filter(u => u);
            const filePaths = urls.map(url => {
                const parts = url.split('/store-images/');
                return parts.length > 1 ? parts[1] : null;
            }).filter(Boolean);

            if (filePaths.length > 0) {
                await supabaseDb.storage.from('store-images').remove(filePaths);
            }
        }

        const { error } = await supabaseDb.from('products').delete().eq('id', id);
        if (error) {
            alert('هەڵە ڕوویدا: ' + error.message);
        } else {
            fetchData();
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const profile = vendorProfiles[currentUser.id];
        const { error } = await supabaseDb.from('vendor_profiles').upsert({ id: currentUser.id, name: profile.name, logo_url: profile.logo_url });
        if (error) alert('کێشە: ' + error.message);
        else alert('ڕێکخستنەکانی دوکان سەیڤ کران!');
        await fetchData();
    };

    const handleCustomerProfileUpdate = async (e) => {
        e.preventDefault();
        const updates = { 
            name: customerProfileForm.name, 
            phone: customerProfileForm.phone, 
            address: customerProfileForm.address 
        };
        
        const { error } = await supabaseDb.from('customer_profiles').upsert({ id: currentUser.id, ...updates });
        if (error) { 
            alert('کێشە لە نوێکردنەوە: ' + error.message); 
            return; 
        }
        
        setCurrentUser({ ...currentUser, ...updates });
        alert('زانیارییەکانت بە سەرکەوتوویی سەیڤ کران!');
        fetchData();
    };

    const updateStoreName = (e) => {
        setVendorProfiles({
            ...vendorProfiles,
            [currentUser.id]: { ...vendorProfiles[currentUser.id], name: e.target.value }
        });
    };

    const handleUpdateOrderStatus = async (notifId, newStatus) => {
        const targetNotif = notifications.find(n => n.id === notifId);
        if (!targetNotif) return;

        const oldStatus = targetNotif.status || 'new';
        if (oldStatus === newStatus) return;

        if (newStatus === 'cancelled') {
            if (!confirm('دڵنیایت لە هەڵوەشاندنەوەی ئەم داواکارییە؟ بڕی کاڵاکە دەگەڕێتەوە ناو کۆگا.')) return;
        }

        setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, status: newStatus } : n));
        const { error } = await supabaseDb.from('notifications').update({ status: newStatus }).eq('id', notifId);

        if (error) {
            setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, status: oldStatus } : n));
            triggerToast('کێشە لە نوێکردنەوەی دۆخەکە: ' + error.message, 'error');
            return;
        }

        const product = products.find(p => (p.name || '').trim() === (targetNotif.product_name || '').trim() && p.vendor_id === targetNotif.vendor_id);
        const qtyMatch = targetNotif.message?.match(/(?:بە بڕی|بڕ:)\s*(\d+)\s*دانە/) || targetNotif.message?.match(/(\d+)\s*دانە/);
        const qty = qtyMatch ? parseInt(qtyMatch[1]) : 1;

        if (product && oldStatus !== 'cancelled' && newStatus === 'cancelled') {
            const { data: updatedStock, error: stockErr } = await supabaseDb.rpc('increment_product_stock', {
                p_id: String(product.id),
                p_qty: qty
            });
            if (!stockErr && updatedStock !== null && updatedStock !== undefined) {
                setProducts(prev => prev.map(p => String(p.id) === String(product.id) ? { ...p, stock: updatedStock } : p));
                triggerToast(`داواکارییەکە هەڵوەشایەوە و ${qty} دانە گەڕایەوە ناو کۆگا!`, 'success');
            }
        } else if (product && oldStatus === 'cancelled' && newStatus !== 'cancelled') {
            const { data: updatedStock, error: stockErr } = await supabaseDb.rpc('decrement_product_stock', {
                p_id: String(product.id),
                p_qty: qty
            });
            if (!stockErr && updatedStock !== null && updatedStock !== undefined) {
                setProducts(prev => prev.map(p => String(p.id) === String(product.id) ? { ...p, stock: updatedStock } : p));
                triggerToast(`داواکارییەکە چالاک کرایەوە و ${qty} دانە لە کۆگا کەم کرایەوە.`, 'success');
            }
        }
    };

    const submitReview = async (e) => {
        e.preventDefault();
        if (!newReview.comment.trim()) return alert('تکایە کۆمێنتێک بنووسە!');
        
        const reviewData = {
            product_id: reviewModal.product.id,
            vendor_id: reviewModal.product.vendor_id,
            customer_id: currentUser.id,
            customer_name: currentUser.name,
            rating: newReview.rating,
            comment: newReview.comment
        };

        const { data, error } = await supabaseDb.from('reviews').insert([reviewData]).select();
        
        if (error) {
            alert('کێشە لە ناردنی هەڵسەنگاندنەکە: ' + error.message);
            return;
        }
        
        if (data && data.length > 0) {
            setReviews([data[0], ...reviews]);
        } else {
            fetchData();
        }
        
        setNewReview({ rating: 5, comment: '' });
        setReviewModal({ isOpen: false, product: null });
        alert("سپاس بۆ هەڵسەنگاندنەکەت!");
    };

    const getVendorSubscriptionInfo = (vendor) => {
        if (!vendor) return { isActive: false, status: 'suspended', daysLeft: 0, expiresAt: null };
        if (!vendor.is_approved) return { isActive: false, status: 'suspended', daysLeft: 0, expiresAt: vendor.subscription_expires_at || null };
        if (!vendor.subscription_expires_at) return { isActive: false, status: 'expired', daysLeft: 0, expiresAt: null };

        const expiresDate = new Date(vendor.subscription_expires_at);
        const diffMs = expiresDate.getTime() - Date.now();
        if (diffMs <= 0) return { isActive: false, status: 'expired', daysLeft: 0, expiresAt: expiresDate };

        const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        return {
            isActive: true,
            status: daysLeft <= 5 ? 'expiring_soon' : 'active',
            daysLeft,
            expiresAt: expiresDate
        };
    };

    const isVendorActive = (vendor) => getVendorSubscriptionInfo(vendor).isActive;

    const updateVendorSubscription = async (vendorId, daysInput, mode = 'add') => {
        const vendor = vendorProfiles[vendorId];
        if (!vendor) return;

        const days = parseInt(daysInput, 10);
        if (isNaN(days)) {
            triggerToast('تکایە ژمارەی ڕۆژەکان بە دروستی بنووسە.', 'error');
            return;
        }

        const now = new Date();
        let newExpiryDate;

        if (mode === 'set') {
            newExpiryDate = days <= 0
                ? new Date(now.getTime() - 60000)
                : new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        } else {
            const currentExpiry = vendor.subscription_expires_at ? new Date(vendor.subscription_expires_at) : null;
            const baseDate = currentExpiry && currentExpiry.getTime() > now.getTime() ? currentExpiry : now;
            newExpiryDate = new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
        }

        const shouldApprove = newExpiryDate.getTime() > now.getTime() ? true : vendor.is_approved;
        const isoExpiry = newExpiryDate.toISOString();

        const { error } = await supabaseDb
            .from('vendor_profiles')
            .update({
                subscription_expires_at: isoExpiry,
                is_approved: shouldApprove
            })
            .eq('id', vendorId);

        if (error) {
            triggerToast('کێشە لە نوێکردنەوەی بەشداریکردن: ' + error.message, 'error');
            return;
        }

        setVendorProfiles(prev => ({
            ...prev,
            [vendorId]: {
                ...prev[vendorId],
                subscription_expires_at: isoExpiry,
                is_approved: shouldApprove
            }
        }));

        if (mode === 'set') {
            triggerToast(
                days <= 0 ? `بەشداریکردنی «${vendor.name}» کۆتایی پێهێنرا.` : `ماوەی «${vendor.name}» کرا بە ڕێک ${days} ڕۆژ!`,
                'success'
            );
        } else {
            triggerToast(
                days >= 0 ? `${days} ڕۆژ بۆ «${vendor.name}» زیادکرا!` : `${Math.abs(days)} ڕۆژ لە «${vendor.name}» کەمکرایەوە.`,
                'success'
            );
        }
    };

    const updateVendorAdminNote = async (vendorId, note) => {
        const { error } = await supabaseDb
            .from('vendor_profiles')
            .update({ admin_note: note })
            .eq('id', vendorId);

        if (error) {
            triggerToast('کێشە لە پاشەکەوتکردنی تێبینی: ' + error.message, 'error');
            return;
        }

        setVendorProfiles(prev => ({
            ...prev,
            [vendorId]: { ...prev[vendorId], admin_note: note }
        }));
        triggerToast('تێبینییەکە پاشەکەوت کرا.', 'success');
    };

    const getVendorRentFee = (vendor) => {
        if (vendor && vendor.custom_rent_fee !== null && vendor.custom_rent_fee !== undefined && vendor.custom_rent_fee !== '') {
            return Number(vendor.custom_rent_fee);
        }
        return Number(adminSettings?.monthlyRentFee || 0);
    };

    const updateVendorCustomRent = async (vendorId, feeInput) => {
        const vendor = vendorProfiles[vendorId];
        if (!vendor) return;

        const isReset = feeInput === '' || feeInput === null || feeInput === undefined;
        const finalFee = isReset ? null : Math.max(0, Number(feeInput));

        if (!isReset && isNaN(finalFee)) {
            triggerToast('تکایە نرخەکە بە ژمارە بنووسە.', 'error');
            return;
        }

        const { error } = await supabaseDb
            .from('vendor_profiles')
            .update({ custom_rent_fee: finalFee })
            .eq('id', vendorId);

        if (error) {
            triggerToast('کێشە لە نوێکردنەوەی کرێی تایبەت: ' + error.message, 'error');
            return;
        }

        setVendorProfiles(prev => ({
            ...prev,
            [vendorId]: { ...prev[vendorId], custom_rent_fee: finalFee }
        }));

        triggerToast(
            isReset
                ? `کرێی «${vendor.name}» گەڕایەوە سەر نرخی ئاسایی.`
                : finalFee === 0
                    ? `کرێی «${vendor.name}» کرا بە بێبەرامبەر (تایبەت)!`
                    : `کرێی مانگانەی «${vendor.name}» کرا بە ${finalFee.toLocaleString()} دینار!`,
            'success'
        );
    };

    const toggleVendorApproval = async (vendorId) => {
        const vendor = vendorProfiles[vendorId];
        if (!vendor) return;
        
        const newStatus = !vendor.is_approved;
        const { error } = await supabaseDb
            .from('vendor_profiles')
            .update({ is_approved: newStatus })
            .eq('id', vendorId);
            
        if (error) {
            alert('کێشە لە گۆڕینی دۆخی فرۆشیار: ' + error.message);
            return;
        }
        
        setVendorProfiles({
            ...vendorProfiles,
            [vendorId]: { ...vendor, is_approved: newStatus }
        });
    };

    const startChatWithVendor = (vendorId) => {
        if (!currentUser) {
            triggerToast('بۆ نامەناردن لەگەڵ فرۆشیار، تکایە سەرەتا بچۆ ژوورەوە.', 'error');
            setShowAuthModal(true);
            return;
        }
        const v = vendorProfiles[vendorId];
        if(v) {
            setActiveChat({ id: vendorId, name: v.name || 'دوکانی نەناسراو', role: 'vendor', logo: v.logo_url });
            
            if (currentUser) {
                setMessages(prev => prev.map(m => m.receiver_id === currentUser.id ? { ...m, is_read: true } : m));
                supabaseDb.from('messages').update({ is_read: true }).eq('receiver_id', currentUser.id).eq('is_read', false).then(()=>{});
            }
            
            setCustomerTab('chats');
        }
    };

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;
        
        const actualMessage = newMessage.trim();
        const tempId = 'temp-' + Date.now();
        
        setNewMessage('');
        
        const optimisticMsg = {
            id: tempId,
            sender_id: currentUser.id,
            receiver_id: activeChat.id,
            message: actualMessage,
            created_at: new Date().toISOString()
        };
        setMessages(prev => [...prev, optimisticMsg]);
        
        const { data, error } = await supabaseDb.from('messages').insert([{
            sender_id: currentUser.id,
            receiver_id: activeChat.id,
            message: actualMessage
        }]).select();
        
        if (error) { 
            alert("کێشە لە ناردنی نامە: " + error.message); 
            setMessages(prev => prev.filter(m => m.id !== tempId)); 
            return; 
        }
        
        if (data && data[0]) {
            setMessages(prev => prev.map(m => m.id === tempId ? data[0] : m));
        }
    };

    let totalRevenue = 0;
    let totalItemsSold = 0;
    const productSales = {};

    const myNotifs = notifications.filter(n => n.vendor_id === currentUser?.id);
    const myProducts = products.filter(p => p.vendor_id === currentUser?.id);

    myNotifs.forEach(notif => {
        if (notif.status === 'cancelled') return;
        const qtyMatch = notif.message?.match(/(\d+)\s*دانە/) || notif.message?.match(/(\d+)/);
        const qty = qtyMatch ? parseInt(qtyMatch[1]) : 1;
        totalItemsSold += qty;

        const product = myProducts.find(p => (p.name || '').trim() === (notif.product_name || '').trim());
        const unitPrice = product ? getFinalPrice(product.price, product.discount) : 0;

        if (product) {
            totalRevenue += (unitPrice * qty);
        }

        if (!productSales[notif.product_name]) {
            productSales[notif.product_name] = { 
                qty: 0, 
                image: product?.image_url?.split(',')[0] || null, 
                price: unitPrice 
            };
        }
        productSales[notif.product_name].qty += qty;
    });

    const topSelling = Object.entries(productSales)
        .sort((a, b) => b[1].qty - a[1].qty)
        .slice(0, 5); 

        const categoryProducts = products.filter(p => (activeTab === 'all' || (p.category || '') === activeTab) && isVendorActive(vendorProfiles[p.vendor_id]));
    const searchedProducts = categoryProducts.filter(p => (p.name || '').toLowerCase().includes((searchQuery || '').toLowerCase()));
    const displayedProducts = activeVendorFilter === 'all' 
        ? searchedProducts 
        : searchedProducts.filter(p => p.vendor_id === activeVendorFilter);
    const vendorsInCurrentCategory = [...new Set(categoryProducts.map(p => p.vendor_id))];

    let chatContacts = [];
if (currentUser && currentUser.role !== 'admin') {
    const contactIds = new Set();
    
    // لێرەدا نیشانەی پرسیارمان خستە دوای messages
    messages?.forEach(m => {
        if (m.sender_id === currentUser?.id) contactIds.add(m.receiver_id);
        if (m.receiver_id === currentUser?.id) contactIds.add(m.sender_id);
    });
    
    chatContacts = Array.from(contactIds).map(id => {
        if (currentUser.role === 'customer') {
            // لێرەدا نیشانەی پرسیارمان خستە دوای vendorProfiles
            const v = vendorProfiles?.[id];
            return { id, name: v?.name || 'دوکانی نەناسراو', logo: v?.logo_url, role: 'vendor' };
        } else if (currentUser.role === 'vendor') {
            // لێرەدا نیشانەی پرسیارمان خستە دوای customerProfiles
            const c = customerProfiles?.[id];
            return { id, name: c?.name || 'کڕیار', logo: null, role: 'customer' };
        }
        return { id, name: 'بەکارهێنەر', role: 'unknown' };
    });
}

    const myTotalOrdersCount = notifications.filter(n => n.vendor_id === currentUser?.id).length;
    const unreadOrdersCount = Math.max(0, myTotalOrdersCount - lastViewedNotifCount);
    const unreadMessagesCount = messages.filter(m => m.receiver_id === currentUser?.id && !m.is_read).length;

    const handleAddBanner = async (title, subtitle, imageFile, badgeText = '', buttonText = '', targetCategory = 'all', targetVendorId = '', bannerType = 'main') => {
        if (!imageFile) {
            triggerToast('تکایە وێنەیەک بۆ بانەرەکە هەڵبژێرە.', 'error');
            return false;
        }
        setUploadingImage(true);
        const imageUrl = await uploadImageToStorage(imageFile);
        setUploadingImage(false);
    
        if (!imageUrl) {
            triggerToast('کێشە لە بارکردنی وێنەکە ڕوویدا.', 'error');
            return false;
        }
    
        const { data, error } = await supabaseDb
            .from('banners')
            .insert([{
                title,
                subtitle,
                image_url: imageUrl,
                badge_text: badgeText,
                button_text: buttonText,
                target_category: targetCategory,
                target_vendor_id: targetVendorId || null,
                banner_type: bannerType || 'main'
            }])
            .select()
            .single();
    
        if (error) {
            triggerToast('کێشە لە زیادکردنی بانەر: ' + error.message, 'error');
            return false;
        }
    
        setBanners(prev => [data, ...prev]);
        triggerToast('بانەری ڕیکلام بە سەرکەوتوویی زیادکرا!', 'success');
        return true;
    };
    
    const handleDeleteBanner = async (id) => {
        const { error } = await supabaseDb.from('banners').delete().eq('id', id);
        if (error) {
            triggerToast('کێشە لە سڕینەوەی بانەر.', 'error');
            return;
        }
        setBanners(prev => prev.filter(b => b.id !== id));
        triggerToast('بانەرەکە سڕایەوە.', 'success');
    };

    const handleAddCategory = async (name, icon = 'fa-tag') => {
        const cleanName = (name || '').trim();
        if (!cleanName) {
            triggerToast('تکایە ناوی بەشەکە بنووسە.', 'error');
            return false;
        }
        const slug = 'cat-' + Date.now();
        const { data, error } = await supabaseDb
            .from('categories')
            .insert([{ slug, name: cleanName, icon }])
            .select()
            .single();
    
        if (error) {
            triggerToast('کێشە لە زیادکردنی بەش: ' + error.message, 'error');
            return false;
        }
        setCategories(prev => [...prev, data]);
        triggerToast(`بەشی «${cleanName}» بە سەرکەوتوویی زیادکرا!`, 'success');
        return true;
    };
    
    const handleDeleteCategory = async (cat) => {
        const usedCount = products.filter(p => p.category === cat.slug).length;
        const warning = usedCount > 0
            ? `ئەم بەشە ${usedCount} کاڵای تێدایە! دڵنیایت لە سڕینەوەی بەشی «${cat.name}»؟`
            : `دڵنیایت لە سڕینەوەی بەشی «${cat.name}»؟`;
    
        if (!confirm(warning)) return;
    
        const { error } = await supabaseDb.from('categories').delete().eq('slug', cat.slug);
        if (error) {
            triggerToast('کێشە لە سڕینەوەی بەش: ' + error.message, 'error');
            return;
        }
        setCategories(prev => prev.filter(c => c.slug !== cat.slug));
        if (activeTab === cat.slug) setActiveTab('all');
        triggerToast(`بەشی «${cat.name}» سڕایەوە.`, 'success');
    };

    const appProps = { getVendorSubscriptionInfo, isVendorActive, updateVendorSubscription, updateVendorAdminNote, getVendorRentFee, updateVendorCustomRent, categories, handleAddCategory, handleDeleteCategory, banners, handleAddBanner, handleDeleteBanner, role, setRole, currentUser, setCurrentUser, cart, setCart, wishlist, setWishlist, adminSettings, setAdminSettings, updateAdminSettings, reviews, setReviews, messages, setMessages, activeChat, setActiveChat, newMessage, setNewMessage, chatEndRef, products, setProducts, vendorProfiles, setVendorProfiles, customerProfiles, setCustomerProfiles, notifications, setNotifications, allOrders, setAllOrders, loading, setLoading, uploadingImage, setUploadingImage, authMode, setAuthMode, authType, setAuthType, authForm, setAuthForm, activeTab, setActiveTab, activeVendorFilter, setActiveVendorFilter, searchQuery, setSearchQuery, adminVendorSearch, setAdminVendorSearch, adminCustomerSearch, setAdminCustomerSearch, isCartOpen, setIsCartOpen, isCheckoutOpen, setIsCheckoutOpen, sizeModal, setSizeModal, imageModal, setImageModal, reviewModal, setReviewModal, newReview, setNewReview, vendorTab, setVendorTab, customerTab, setCustomerTab, adminTab, setAdminTab, newProduct, setNewProduct, editingProduct, setEditingProduct, checkoutForm, setCheckoutForm, customerProfileForm, setCustomerProfileForm, toast, setToast, triggerToast, isInitialNotifLoad, prevNotifCountRef, lastViewedNotifCount, setLastViewedNotifCount, hasProcessedSharedLink, setHasProcessedSharedLink, getFinalPrice, fetchMessages, fetchData, getVendorRating, getProductRating, handleRegister, handleLogin, logout, handleBuyClick, toggleWishlist, handleShare, addToCart, removeFromCart, cartTotal, deliveryFee, grandTotal, uniqueVendorsCount, baseDeliveryFee, cartByVendor, openCheckout, handleCheckout, uploadImageToStorage, handleProductImageUpload, removeProductImage, handleLogoUpload, handleAddProduct, handleUpdateProduct, handleDeleteProduct, handleProfileUpdate, handleCustomerProfileUpdate, updateStoreName, handleUpdateOrderStatus, submitReview, toggleVendorApproval, startChatWithVendor, sendMessage, totalRevenue, totalItemsSold, productSales, myNotifs, myProducts, topSelling, categoryProducts, searchedProducts, displayedProducts, vendorsInCurrentCategory, chatContacts, myTotalOrdersCount, unreadOrdersCount, unreadMessagesCount, supabaseDb };

    if (isPasswordRecovery) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col items-center justify-center p-4">
                <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-[0_20px_60px_rgba(37,99,235,0.08)] w-full max-w-md border border-blue-100/60">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <i className="fa-solid fa-key text-3xl"></i>
                        </div>
                        <h2 className="text-xl font-bold text-gray-800">دانانی وشەی نهێنی نوێ</h2>
                        <p className="text-xs text-gray-500 mt-1.5">وشەی نهێنییە نوێیەکەت بنووسە بۆ پاراستنی هەژمارەکەت</p>
                    </div>
    
                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">وشەی نهێنی نوێ</label>
                            <div className="relative">
                                <i className="fa-solid fa-lock absolute right-3.5 top-3.5 text-gray-400"></i>
                                <input
                                    type={showNewPassword ? 'text' : 'password'}
                                    required
                                    minLength={6}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full p-3 pr-10 pl-10 text-sm border border-gray-200 rounded-xl bg-gray-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition"
                                    placeholder="لانیکەم ٦ پیت یان ژمارە"
                                    dir="ltr"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute left-3 top-3 text-gray-400 hover:text-gray-600 transition w-7 h-7 flex items-center justify-center"
                                >
                                    <i className={`fa-solid ${showNewPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                                </button>
                            </div>
                        </div>
    
                        <button
                            type="submit"
                            disabled={updatingPassword}
                            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3.5 rounded-xl transition font-bold text-sm shadow-lg shadow-blue-200 flex justify-center items-center gap-2 disabled:opacity-70"
                        >
                            {updatingPassword ? (
                                <><i className="fa-solid fa-spinner fa-spin"></i> چاوەڕێ بکە...</>
                            ) : (
                                <><i className="fa-solid fa-check"></i> پاشەکەوتکردنی وشەی نهێنی</>
                            )}
                        </button>
    
                        <button
                            type="button"
                            onClick={() => setIsPasswordRecovery(false)}
                            className="w-full text-gray-500 hover:text-gray-800 py-2 text-xs font-bold transition"
                        >
                            پاشگەزبوونەوە
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (!currentUser && showAuthModal) {
        return (
            <Auth 
            authMode={authMode} 
            setAuthMode={setAuthMode} 
            authType={authType} 
            setAuthType={setAuthType} 
            authForm={authForm} 
            setAuthForm={setAuthForm} 
            handleLogin={handleLogin} 
            handleRegister={handleRegister}
            loading={loading} // <--- تەنها ئەمەی بۆ زیاد بکە ئەگەر نیتە
            onClose={() => setShowAuthModal(false)}
            />
        );
    }

    return (
        <div
            className="min-h-screen pb-20 relative overflow-x-clip z-0"
            style={{
                backgroundColor: '#FFFFFF',
                backgroundImage: 'radial-gradient(130% 680px at 50% -60px, #532070 0%, #744094 30%, #B28BC9 58%, #ECE0FB 80%, #FFFFFF 100%)',
                fontFamily: "'Vazirmatn', system-ui, sans-serif"
            }}
        >
            
            {toast.show && (
    <div className={`fixed top-20 left-1/2 -translate-x-1/2 z-[100] bg-white border-b-4 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] p-4 flex items-center gap-4 w-[90%] max-w-sm animate-toast ${
        toast.type === 'error' ? 'border-red-500' : 'border-green-500'
    }`}>
        <div className={`w-12 h-12 rounded-full flex justify-center items-center shrink-0 ${
            toast.type === 'error' ? 'bg-red-50' : 'bg-green-50'
        }`}>
            <i className={`text-xl ${
                toast.type === 'error' 
                    ? 'fa-solid fa-circle-exclamation text-red-600' 
                    : toast.type === 'order' 
                        ? 'fa-solid fa-bell-concierge text-green-600 animate-bounce' 
                        : 'fa-solid fa-circle-check text-green-600'
            }`}></i>
        </div>
        <div className="flex-1">
            <h4 className="font-bold text-gray-900 text-sm mb-0.5">{toast.title}</h4>
            <p className="text-xs text-gray-500 font-medium">{toast.message}</p>
        </div>
        <button onClick={() => setToast(prev => ({ ...prev, show: false }))} className="text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 w-8 h-8 rounded-full flex justify-center items-center transition">
            <i className="fa-solid fa-xmark text-sm"></i>
        </button>
    </div>
)}

<header className="bg-transparent backdrop-blur-md sticky top-0 z-40">
                <div className="max-w-6xl mx-auto px-3.5 sm:px-5 py-3 flex justify-between items-center gap-2">
                    {/* لۆگۆ و ناوی بازاڕ */}
                    <div
                        onClick={() => {
                            if (!currentUser || currentUser?.role === 'customer') {
                                setCustomerTab('shop');
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }
                        }}
                        className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group select-none"
                    >
                        <div className="bg-white/15 group-hover:bg-white/25 backdrop-blur-md border border-white/25 text-white w-10 h-10 rounded-2xl flex items-center justify-center shadow-sm transition">
                            <i className="fa-solid fa-store text-lg text-[#e9d8fd]"></i>
                        </div>
                        <div className="leading-tight">
                            <h1 className="text-base sm:text-xl font-black tracking-tight text-white drop-shadow-sm">
                                بازاڕی من
                            </h1>
                            <p className="text-[10px] text-[#e9d8fd] font-medium hidden sm:block">
                                بازاڕکردنێکی ئارام و متمانەپێکراو
                            </p>
                        </div>
                    </div>

                    {/* تابەکان و دوگمەکان */}
                    <div className="flex items-center gap-1.5 sm:gap-3">
                        {currentUser?.role === 'customer' && (
                            <div className="hidden md:flex bg-white/15 backdrop-blur-md border border-white/20 p-1 rounded-2xl mx-1">
                                <button
                                    onClick={() => setCustomerTab('shop')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                                        customerTab === 'shop'
                                            ? 'bg-white text-[#391053] shadow-sm'
                                            : 'text-white/90 hover:text-white hover:bg-white/15'
                                    }`}
                                >
                                    فرۆشگا
                                </button>

                                <button
                                    onClick={() => setCustomerTab('orders')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                                        customerTab === 'orders'
                                            ? 'bg-white text-[#391053] shadow-sm'
                                            : 'text-white/90 hover:text-white hover:bg-white/15'
                                    }`}
                                >
                                    کڕینەکان
                                </button>

                                <button
                                    onClick={() => setCustomerTab('wishlist')}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                                        customerTab === 'wishlist'
                                            ? 'bg-white text-[#391053] shadow-sm'
                                            : 'text-white/90 hover:text-white hover:bg-white/15'
                                    }`}
                                >
                                    دڵخوازەکان
                                </button>

                                <button
                                    onClick={() => {
                                        setCustomerTab('chats');
                                        if (currentUser) {
                                            setMessages(prev => prev.map(m => m.receiver_id === currentUser.id ? { ...m, is_read: true } : m));
                                            supabaseDb.from('messages').update({ is_read: true }).eq('receiver_id', currentUser.id).eq('is_read', false).then(() => {});
                                        }
                                    }}
                                    className={`relative px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                                        customerTab === 'chats'
                                            ? 'bg-white text-[#391053] shadow-sm'
                                            : 'text-white/90 hover:text-white hover:bg-white/15'
                                    }`}
                                >
                                    نامەکان
                                    {unreadMessagesCount > 0 && (
                                        <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full shadow-sm animate-pulse border border-white">
                                            {unreadMessagesCount}
                                        </span>
                                    )}
                                </button>

                                <button
                                    onClick={() => {
                                        setCustomerTab('settings');
                                        setCustomerProfileForm({
                                            name: currentUser.name || '',
                                            phone: currentUser.phone || '',
                                            address: currentUser.address || ''
                                        });
                                    }}
                                    className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                                        customerTab === 'settings'
                                            ? 'bg-white text-[#391053] shadow-sm'
                                            : 'text-white/90 hover:text-white hover:bg-white/15'
                                    }`}
                                >
                                    ڕێکخستن
                                </button>
                            </div>
                        )}

                        {currentUser?.role === 'customer' && (
                            <button
                                onClick={() => {
                                    setCustomerTab('settings');
                                    setCustomerProfileForm({
                                        name: currentUser.name || '',
                                        phone: currentUser.phone || '',
                                        address: currentUser.address || ''
                                    });
                                }}
                                className={`md:hidden w-9 h-9 rounded-xl flex items-center justify-center border transition ${
                                    customerTab === 'settings'
                                        ? 'bg-white text-[#391053] border-white shadow-sm'
                                        : 'bg-white/15 text-white border-white/25 hover:bg-white/25'
                                }`}
                                title="ڕێکخستنی هەژمار"
                            >
                                <i className="fa-solid fa-user-gear text-sm"></i>
                            </button>
                        )}

                        {(!currentUser || currentUser?.role === 'customer') && (
                            <button
                                onClick={() => setIsCartOpen(true)}
                                className="hidden md:flex relative w-10 h-10 bg-white/15 hover:bg-white/25 border border-white/25 text-white rounded-2xl transition items-center justify-center shadow-sm"
                                title="سەبەتە"
                            >
                                <i className="fa-solid fa-cart-shopping text-base"></i>
                                {cart.length > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 bg-[#c9a8f1] text-[#391053] text-[10px] font-black min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full shadow-sm border-2 border-[#391053]">
                                        {cart.reduce((total, item) => total + (item.quantity || 1), 0)}
                                    </span>
                                )}
                            </button>
                        )}

                        {currentUser ? (
                            <div className="flex items-center gap-2.5 md:border-r md:pr-3 border-white/20">
                                <div className="text-left hidden md:block">
                                    <p className="text-sm font-bold text-white truncate max-w-[120px]">
                                        {currentUser.name || 'بەکارهێنەر'}
                                    </p>
                                    <p className="text-[10px] text-[#e9d8fd] font-medium">
                                        {currentUser.role === 'admin' ? 'بەڕێوەبەر' : currentUser.role === 'vendor' ? 'فرۆشیار' : 'کڕیار'}
                                    </p>
                                </div>
                                <button
                                    onClick={logout}
                                    className="bg-white/15 hover:bg-rose-500 border border-white/25 text-white w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl sm:rounded-2xl transition shadow-sm"
                                    title="چوونەدەرەوە"
                                >
                                    <i className="fa-solid fa-right-from-bracket text-sm sm:text-base"></i>
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setShowAuthModal(true)}
                                className="bg-white hover:bg-[#f3eaff] text-[#391053] px-4 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition shadow-md shadow-black/15 flex items-center gap-2 active:scale-95"
                            >
                                <i className="fa-solid fa-right-to-bracket text-[#5a2675]"></i>
                                <span>چوونەژوورەوە</span>
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 mt-6">
                {loading ? (
                    <div className="flex flex-col justify-center items-center py-32 text-gray-400">
                        <div className="w-16 h-16 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <span className="font-bold text-lg">چاوەڕێ بکە...</span>
                    </div>
                ) : currentUser?.role === 'admin' ? (
                    <AdminDashboard app={appProps} />
                ) : (!currentUser || currentUser?.role === 'customer') ? (
                    <CustomerDashboard
                         supabaseDb={supabaseDb}  app={appProps} />
                ) : (
                    <VendorDashboard app={appProps} />
                )}
            </main>

            {reviewModal.isOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md flex flex-col max-h-[85vh] relative animate-toast-center overflow-hidden">
                        <div className="p-4 sm:p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/80">
                            <h2 className="font-bold text-lg flex items-center gap-2"><i className="fa-solid fa-star text-yellow-500"></i> ڕای کڕیاران</h2>
                            <button onClick={() => setReviewModal({ isOpen: false, product: null })} className="text-gray-400 hover:text-red-500 hover:bg-red-50 transition w-8 h-8 flex justify-center items-center rounded-full">
                                <i className="fa-solid fa-xmark text-xl"></i>
                            </button>
                        </div>
                        
                        <div className="p-4 sm:p-5 flex-1 overflow-y-auto bg-gray-50/30">
                            <div className="flex items-center gap-3 mb-5 p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
                                <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden shrink-0">
                                    {reviewModal.product?.image_url ? (
                                        <img src={reviewModal.product.image_url.split(',')[0]} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center"><i className="fa-solid fa-image text-gray-300"></i></div>
                                    )}
                                </div>
                                <h3 className="text-sm font-bold text-gray-800 truncate">{reviewModal.product?.name}</h3>
                            </div>
                            
                            {reviews.filter(r => r.product_id === reviewModal.product?.id).length === 0 ? (
                                <div className="text-center py-10 text-gray-400 bg-white rounded-2xl border border-dashed border-gray-200">
                                    <i className="fa-regular fa-comment-dots text-5xl mb-3 text-gray-200"></i>
                                    <p className="text-sm font-medium">هێشتا هیچ هەڵسەنگاندنێک نییە.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {reviews.filter(r => r.product_id === reviewModal.product?.id).map(review => (
                                        <div key={review.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm border border-blue-100">
                                                        {review.customer_name?.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-gray-800">{review.customer_name}</p>
                                                        <p className="text-[10px] text-gray-400 font-medium">{new Date(review.created_at).toLocaleDateString('ku-IQ')}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-0.5 text-yellow-400 text-[10px]" dir="ltr">
                                                    {[...Array(5)].map((_, i) => (
                                                        <i key={i} className={`fa-star ${i < review.rating ? 'fa-solid drop-shadow-sm' : 'fa-regular text-gray-200'}`}></i>
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed bg-gray-50/80 p-3 rounded-xl mt-3 border border-gray-100">{review.comment}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {currentUser?.role === 'customer' && (
                            <div className="p-4 sm:p-5 border-t border-gray-100 bg-white shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.02)] relative z-10">
                                <form onSubmit={submitReview}>
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-sm font-bold text-gray-700">ڕای خۆت بنووسە:</p>
                                        <div className="flex gap-1.5 flex-row-reverse">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <i 
                                                    key={star}
                                                    onClick={() => setNewReview({ ...newReview, rating: star })}
                                                    className={`fa-star cursor-pointer text-xl transition-all hover:scale-125 ${star <= newReview.rating ? 'fa-solid text-yellow-400 drop-shadow-sm' : 'fa-regular text-gray-200 hover:text-yellow-200'}`}
                                                ></i>
                                            ))}
                                        </div>
                                    </div>

                                    <textarea 
                                        required
                                        placeholder="بەڕای تۆ ئەم کاڵایە چۆنە؟"
                                        value={newReview.comment}
                                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                        className="w-full p-3.5 border border-gray-200 rounded-xl bg-gray-50 outline-none focus:border-blue-500 focus:bg-white transition text-sm mb-3 h-20 resize-none"
                                    ></textarea>
                                    
                                    <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl hover:bg-blue-700 transition shadow-md shadow-blue-200">
                                        ناردنی هەڵسەنگاندن
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <ImageModal imageModal={imageModal} setImageModal={setImageModal} />

            <SizeModal sizeModal={sizeModal} setSizeModal={setSizeModal} addToCart={addToCart} />

            <CartModal
                isCartOpen={isCartOpen}
                setIsCartOpen={setIsCartOpen}
                cart={cart}
                removeFromCart={removeFromCart}
                getFinalPrice={getFinalPrice}
                cartTotal={cartTotal}
                deliveryFee={deliveryFee}
                grandTotal={grandTotal}
                openCheckout={openCheckout}
                uniqueVendorsCount={uniqueVendorsCount}
                baseDeliveryFee={baseDeliveryFee}
                cartByVendor={cartByVendor}
            />

            <CheckoutModal
                isCheckoutOpen={isCheckoutOpen}
                setIsCheckoutOpen={setIsCheckoutOpen}
                cart={cart}
                cartTotal={cartTotal}
                deliveryFee={deliveryFee}
                grandTotal={grandTotal}
                uniqueVendorsCount={uniqueVendorsCount}
                baseDeliveryFee={baseDeliveryFee}
                cartByVendor={cartByVendor}
                checkoutForm={checkoutForm}
                setCheckoutForm={setCheckoutForm}
                handleCheckout={handleCheckout}
            />


        </div>
    );
}

export default App;
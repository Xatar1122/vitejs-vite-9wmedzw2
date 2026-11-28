import React, { useState } from 'react';
import { supabaseDb } from './supabaseClient';

const Auth = ({ 
    authMode, setAuthMode, 
    authType, setAuthType, 
    authForm, setAuthForm, 
    handleLogin, handleRegister,
    loading,
    onClose
    
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [resetLoading, setResetLoading] = useState(false);
    const [resetStatus, setResetStatus] = useState({ type: '', message: '' });

    // پێوانەکردنی بەهێزی وشەی نهێنی (تەنها لە کاتی دروستکردنی هەژمار)
    const getPasswordStrength = (pwd) => {
        if (!pwd) return { score: 0, label: '', color: 'bg-gray-200', text: 'text-gray-400' };
        let score = 0;
        if (pwd.length >= 6) score++;
        if (pwd.length >= 8 && /[0-9]/.test(pwd)) score++;
        if (/[A-Z]/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score++;

        if (score <= 1) return { score: 1, label: 'لاواز', color: 'bg-red-500', text: 'text-red-500' };
        if (score === 2) return { score: 2, label: 'مامناوەند', color: 'bg-yellow-500', text: 'text-yellow-600' };
        return { score: 3, label: 'بەهێز', color: 'bg-green-500', text: 'text-green-600' };
    };

    const passwordStrength = getPasswordStrength(authForm.password);

    // پشکنینی زانیارییەکان پێش ناردن
    const validateForm = () => {
        const newErrors = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const phoneClean = (authForm.phone || '').replace(/\s+/g, '');
        const iraqPhoneRegex = /^(07[3-9]\d{8}|\+9647[3-9]\d{8})$/;

        if (!authForm.email || !emailRegex.test(authForm.email)) {
            newErrors.email = 'تکایە ئیمێڵێکی دروست بنووسە.';
        }

        if (!authForm.password || authForm.password.length < 6) {
            newErrors.password = 'وشەی نهێنی دەبێت لانیکەم ٦ پیت یان ژمارە بێت.';
        }

        if (authMode === 'register') {
            if (authType === 'vendor' && (!authForm.storeName || authForm.storeName.trim().length < 2)) {
                newErrors.storeName = 'تکایە ناوی دوکانەکەت بنووسە.';
            }
            if (authType === 'customer') {
                if (!authForm.customerName || authForm.customerName.trim().length < 3) {
                    newErrors.customerName = 'تکایە ناوی تەواوت بنووسە.';
                }
                if (!iraqPhoneRegex.test(phoneClean)) {
                    newErrors.phone = 'ژمارەی مۆبایل هەڵەیە (نموونە: 07501234567).';
                }
                if (!authForm.address || authForm.address.trim().length < 4) {
                    newErrors.address = 'تکایە ناونیشانی تەواو بنووسە.';
                }
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const onFormSubmit = (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        if (authMode === 'login') {
            handleLogin(e);
        } else {
            handleRegister(e);
        }
    };

    // ناردنی لینکی گەڕاندنەوەی وشەی نهێنی
    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setResetStatus({ type: '', message: '' });

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!authForm.email || !emailRegex.test(authForm.email)) {
            setResetStatus({ type: 'error', message: 'تکایە ئیمێڵێکی دروست بنووسە.' });
            return;
        }

        setResetLoading(true);
        const { error } = await supabaseDb.auth.resetPasswordForEmail(authForm.email, {
            redirectTo: window.location.origin,
        });
        setResetLoading(false);

        if (error) {
            setResetStatus({ type: 'error', message: 'کێشەیەک ڕوویدا: ' + error.message });
        } else {
            setResetStatus({
                type: 'success',
                message: 'لینکی گۆڕینی وشەی نهێنی بۆ ئیمێڵەکەت نێردرا. تکایە سەردانی ئینبۆکسەکەت بکە.'
            });
        }
    };

    const switchMode = (mode) => {
        setAuthMode(mode);
        setErrors({});
        setResetStatus({ type: '', message: '' });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white/95 backdrop-blur-md p-6 sm:p-8 rounded-3xl shadow-[0_20px_60px_rgba(37,99,235,0.08)] w-full max-w-md border border-blue-100/60">
            {onClose && (
                <button 
                    type="button" 
                    onClick={onClose}
                    className="mb-4 text-xs font-bold text-gray-500 hover:text-blue-600 flex items-center gap-1.5 transition"
                >
                    <i className="fa-solid fa-arrow-right"></i> گەڕانەوە بۆ فرۆشگا
                </button>
            )}  
                {/* سەرپەڕە و لۆگۆ */}
                <div className="text-center mb-6">
                    <div className="w-18 h-18 sm:w-20 sm:h-20 bg-gradient-to-tr from-blue-600 to-indigo-500 text-white rounded-2xl shadow-lg shadow-blue-200 flex items-center justify-center mx-auto mb-4 rotate-3 hover:rotate-0 transition duration-300">
                        <i className="fa-solid fa-store text-3xl sm:text-4xl"></i>
                    </div>
                    <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">بازاڕی من</h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1.5">
                        {authMode === 'forgot'
                            ? 'گەڕاندنەوەی وشەی نهێنی هەژمارەکەت'
                            : authMode === 'verify'
                                ? 'تەواوکردنی تۆمارکردن'
                                : 'بەخێربێیت! بچۆ ژوورەوە یان هەژماری نوێ دروست بکە'}
                    </p>
                </div>

                {/* قۆناغی ڤێریفای کردنی ئیمێڵ */}
                {authMode === 'verify' ? (
                    <div className="text-center py-4">
                        <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-5 border-4 border-green-100 animate-pulse">
                            <i className="fa-solid fa-envelope-open-text text-3xl"></i>
                        </div>
                        <h2 className="text-xl font-bold text-gray-800 mb-3">ئیمێڵەکەت پشتڕاست بکەرەوە</h2>
                        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                            لینکێکی ئەکتیڤکردنمان ناردووە بۆ <br/>
                            <span className="font-bold text-blue-600 inline-block mt-2 text-sm bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-100" dir="ltr">{authForm.email}</span><br/>
                            <span className="block mt-4 text-gray-600 text-xs sm:text-sm">تکایە سەردانی ئینبۆکسی ئیمێڵەکەت بکە و کلیک لە لینکەکە بکە بۆ چالاککردنی هەژمارەکەت.</span>
                        </p>
                        <button 
                            onClick={() => {
                                switchMode('login');
                                setAuthForm({ email: '', password: '', storeName: '', customerName: '', phone: '', address: '' });
                            }} 
                            className="w-full bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 transition font-bold text-sm shadow-md shadow-blue-200 flex justify-center items-center gap-2"
                        >
                            <i className="fa-solid fa-arrow-right"></i> گەڕانەوە بۆ چوونەژوورەوە
                        </button>
                    </div>

                ) : authMode === 'forgot' ? (
                    /* قۆناغی لەبیرچوونەوەی وشەی نهێنی */
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                        <div className="bg-blue-50/70 text-blue-700 p-3.5 rounded-xl text-xs leading-relaxed border border-blue-100 flex items-start gap-2.5">
                            <i className="fa-solid fa-circle-info mt-0.5 text-blue-500"></i>
                            <span>ئیمێڵی هەژمارەکەت بنووسە، لینکێکت بۆ دەنێرین بۆ دانانی وشەی نهێنی نوێ.</span>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-600 mb-1.5">ئیمێڵ</label>
                            <div className="relative">
                                <i className="fa-solid fa-envelope absolute right-3.5 top-3.5 text-gray-400"></i>
                                <input 
                                    type="email" 
                                    value={authForm.email || ''} 
                                    onChange={e => setAuthForm({...authForm, email: e.target.value})} 
                                    className="w-full p-3 pr-10 text-sm border border-gray-200 rounded-xl bg-gray-50 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 transition" 
                                    placeholder="example@gmail.com" 
                                    dir="ltr" 
                                />
                            </div>
                        </div>

                        {resetStatus.message && (
                            <div className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
                                resetStatus.type === 'error' 
                                    ? 'bg-red-50 text-red-600 border border-red-100' 
                                    : 'bg-green-50 text-green-700 border border-green-100'
                            }`}>
                                <i className={`fa-solid ${resetStatus.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`}></i>
                                <span>{resetStatus.message}</span>
                            </div>
                        )}

                        <button 
                            type="submit" 
                            disabled={resetLoading} 
                            className="w-full bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 transition font-bold text-sm shadow-md shadow-blue-200 flex justify-center items-center gap-2"
                        >
                            {resetLoading ? (
                                <><i className="fa-solid fa-spinner fa-spin"></i> خەریکی ناردنە...</>
                            ) : (
                                <><i className="fa-solid fa-paper-plane"></i> ناردنی لینکی گەڕاندنەوە</>
                            )}
                        </button>

                        <button 
                            type="button" 
                            onClick={() => switchMode('login')} 
                            className="w-full text-gray-500 hover:text-gray-800 py-2 text-xs font-bold transition flex justify-center items-center gap-1.5"
                        >
                            <i className="fa-solid fa-arrow-right"></i> گەڕانەوە بۆ چوونەژوورەوە
                        </button>
                    </form>

                ) : (
                    /* فۆڕمی چوونەژوورەوە و هەژماری نوێ */
                    <>
                        <div className="flex bg-gray-100/90 p-1 rounded-2xl mb-5">
                            <button 
                                type="button" 
                                onClick={() => switchMode('login')} 
                                className={`flex-1 font-bold py-2.5 rounded-xl text-xs sm:text-sm transition ${authMode === 'login' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                چوونەژوورەوە
                            </button>
                            <button 
                                type="button" 
                                onClick={() => switchMode('register')} 
                                className={`flex-1 font-bold py-2.5 rounded-xl text-xs sm:text-sm transition ${authMode === 'register' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                هەژماری نوێ
                            </button>
                        </div>
                        
                        {authMode === 'register' && (
                            <div className="grid grid-cols-2 gap-2.5 mb-5">
                                <button 
                                    type="button" 
                                    onClick={() => { setAuthType('customer'); setErrors({}); }} 
                                    className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                                        authType === 'customer' 
                                            ? 'border-blue-500 bg-blue-50/70 text-blue-700' 
                                            : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
                                    }`}
                                >
                                    <i className="fa-solid fa-bag-shopping"></i> من کڕیارم
                                </button>
                                <button 
                                    type="button" 
                                    onClick={() => { setAuthType('vendor'); setErrors({}); }} 
                                    className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                                        authType === 'vendor' 
                                            ? 'border-blue-500 bg-blue-50/70 text-blue-700' 
                                            : 'border-gray-100 bg-gray-50 text-gray-500 hover:border-gray-200'
                                    }`}
                                >
                                    <i className="fa-solid fa-shop"></i> من فرۆشیارم
                                </button>
                            </div>
                        )}

                        <form onSubmit={onFormSubmit} noValidate className="space-y-4">
                            {authMode === 'register' && authType === 'vendor' && (
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">ناوی دوکان</label>
                                    <div className="relative">
                                        <i className="fa-solid fa-shop absolute right-3.5 top-3.5 text-gray-400"></i>
                                        <input 
                                            type="text" 
                                            value={authForm.storeName || ''} 
                                            onChange={e => { setAuthForm({...authForm, storeName: e.target.value}); setErrors({...errors, storeName: ''}); }} 
                                            className={`w-full p-3 pr-10 text-sm border rounded-xl bg-gray-50 outline-none focus:bg-white focus:ring-2 transition ${errors.storeName ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'}`} 
                                            placeholder="ناوی دوکانەکەت" 
                                        />
                                    </div>
                                    {errors.storeName && <p className="text-[11px] text-red-500 font-bold mt-1">{errors.storeName}</p>}
                                </div>
                            )}

                            {authMode === 'register' && authType === 'customer' && (
                                <>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1.5">ناوی سیانی</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-user absolute right-3.5 top-3.5 text-gray-400"></i>
                                            <input 
                                                type="text" 
                                                value={authForm.customerName || ''} 
                                                onChange={e => { setAuthForm({...authForm, customerName: e.target.value}); setErrors({...errors, customerName: ''}); }} 
                                                className={`w-full p-3 pr-10 text-sm border rounded-xl bg-gray-50 outline-none focus:bg-white focus:ring-2 transition ${errors.customerName ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'}`} 
                                                placeholder="ناوی خۆت" 
                                            />
                                        </div>
                                        {errors.customerName && <p className="text-[11px] text-red-500 font-bold mt-1">{errors.customerName}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1.5">ژمارەی تەلەفۆن</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-phone absolute right-3.5 top-3.5 text-gray-400"></i>
                                            <input 
                                                type="tel" 
                                                value={authForm.phone || ''} 
                                                onChange={e => { setAuthForm({...authForm, phone: e.target.value}); setErrors({...errors, phone: ''}); }} 
                                                className={`w-full p-3 pr-10 text-sm border rounded-xl bg-gray-50 outline-none focus:bg-white focus:ring-2 transition ${errors.phone ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'}`} 
                                                placeholder="0750 123 4567" 
                                                dir="ltr" 
                                            />
                                        </div>
                                        {errors.phone && <p className="text-[11px] text-red-500 font-bold mt-1">{errors.phone}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1.5">ناونیشانی تەواو</label>
                                        <div className="relative">
                                            <i className="fa-solid fa-location-dot absolute right-3.5 top-3.5 text-gray-400"></i>
                                            <input 
                                                type="text" 
                                                value={authForm.address || ''} 
                                                onChange={e => { setAuthForm({...authForm, address: e.target.value}); setErrors({...errors, address: ''}); }} 
                                                className={`w-full p-3 pr-10 text-sm border rounded-xl bg-gray-50 outline-none focus:bg-white focus:ring-2 transition ${errors.address ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'}`} 
                                                placeholder="شار، گەڕەک، کۆڵان" 
                                            />
                                        </div>
                                        {errors.address && <p className="text-[11px] text-red-500 font-bold mt-1">{errors.address}</p>}
                                    </div>
                                </>
                            )}
                            
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">ئیمێڵ</label>
                                <div className="relative">
                                    <i className="fa-solid fa-envelope absolute right-3.5 top-3.5 text-gray-400"></i>
                                    <input 
                                        type="email" 
                                        value={authForm.email || ''} 
                                        onChange={e => { setAuthForm({...authForm, email: e.target.value}); setErrors({...errors, email: ''}); }} 
                                        className={`w-full p-3 pr-10 text-sm border rounded-xl bg-gray-50 outline-none focus:bg-white focus:ring-2 transition ${errors.email ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'}`} 
                                        placeholder="example@gmail.com" 
                                        dir="ltr" 
                                    />
                                </div>
                                {errors.email && <p className="text-[11px] text-red-500 font-bold mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="block text-xs font-bold text-gray-600">وشەی نهێنی</label>
                                    {authMode === 'login' && (
                                        <button 
                                            type="button" 
                                            onClick={() => switchMode('forgot')} 
                                            className="text-[11px] font-bold text-blue-600 hover:text-blue-700 hover:underline transition"
                                        >
                                            وشەی نهێنیت لەبیرچووە؟
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <i className="fa-solid fa-lock absolute right-3.5 top-3.5 text-gray-400"></i>
                                    <input 
                                        type={showPassword ? 'text' : 'password'} 
                                        value={authForm.password || ''} 
                                        onChange={e => { setAuthForm({...authForm, password: e.target.value}); setErrors({...errors, password: ''}); }} 
                                        className={`w-full p-3 pr-10 pl-10 text-sm border rounded-xl bg-gray-50 outline-none focus:bg-white focus:ring-2 transition ${errors.password ? 'border-red-400 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'}`} 
                                        placeholder="••••••••" 
                                        dir="ltr" 
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setShowPassword(!showPassword)} 
                                        className="absolute left-3 top-3 text-gray-400 hover:text-gray-600 transition w-7 h-7 flex items-center justify-center rounded-lg"
                                        title={showPassword ? 'شاردنەوە' : 'پیشاندان'}
                                    >
                                        <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'} text-sm`}></i>
                                    </button>
                                </div>
                                {errors.password && <p className="text-[11px] text-red-500 font-bold mt-1">{errors.password}</p>}

                                {/* پێوانەکردنی بەهێزی پاسۆرد لە کاتی تۆمارکردن */}
                                {authMode === 'register' && authForm.password && (
                                    <div className="mt-2">
                                        <div className="flex gap-1.5 h-1.5">
                                            {[1, 2, 3].map(level => (
                                                <div 
                                                    key={level} 
                                                    className={`flex-1 rounded-full transition-all duration-300 ${
                                                        passwordStrength.score >= level ? passwordStrength.color : 'bg-gray-200'
                                                    }`}
                                                ></div>
                                            ))}
                                        </div>
                                        <p className={`text-[10px] font-bold mt-1 ${passwordStrength.text}`}>
                                            ئاستی بەهێزی: {passwordStrength.label}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading} 
                                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3.5 rounded-xl transition font-bold text-sm mt-2 shadow-lg shadow-blue-200 flex justify-center items-center gap-2 disabled:opacity-70"
                            >
                                {loading ? (
                                    <><i className="fa-solid fa-spinner fa-spin"></i> چاوەڕێ بکە...</>
                                ) : (
                                    authMode === 'login' ? (
                                        <><i className="fa-solid fa-right-to-bracket"></i> چوونەژوورەوە</>
                                    ) : (
                                        <><i className="fa-solid fa-user-plus"></i> دروستکردنی هەژمار</>
                                    )
                                )}
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default Auth;
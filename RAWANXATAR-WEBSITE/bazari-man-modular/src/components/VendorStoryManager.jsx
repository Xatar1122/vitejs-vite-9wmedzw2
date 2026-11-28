import React, { useState, useEffect, useRef } from 'react';

const STORAGE_BUCKET = 'store-images'; // ناوی Bucketـی Supabase Storageـەکەت
const MAX_VIDEO_SECONDS = 30;
const MAX_FILE_SIZE_MB = 25;

const isVideoUrl = (url, type) => {
    if (type === 'video') return true;
    return /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(url || '');
};

export default function VendorStoryManager({ supabaseDb, currentUser, vendorProducts = [] }) {
    const [myStories, setMyStories] = useState([]);
    const [mediaUrl, setMediaUrl] = useState('');
    const [mediaType, setMediaType] = useState('image');
    const [caption, setCaption] = useState('');
    const [selectedProductId, setSelectedProductId] = useState('');
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');

    // دۆخەکانی کامێرای ڕاستەوخۆ
    const [cameraOpen, setCameraOpen] = useState(false);
    const [facingMode, setFacingMode] = useState('environment'); // 'environment' = دواوە، 'user' = پێشەوە
    const [isRecording, setIsRecording] = useState(false);
    const [recordSeconds, setRecordSeconds] = useState(0);
    const [cameraError, setCameraError] = useState('');

    const videoPreviewRef = useRef(null);
    const streamRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const recordTimerRef = useRef(null);

    const loadMyStories = async () => {
        if (!supabaseDb || !currentUser?.id) return;
        const { data } = await supabaseDb
            .from('vendor_stories')
            .select('*')
            .eq('vendor_id', String(currentUser.id))
            .gt('expires_at', new Date().toISOString())
            .order('created_at', { ascending: false });

        if (data) setMyStories(data);
    };

    useEffect(() => {
        loadMyStories();
    }, [currentUser?.id]);

    // داخستن و پاککردنەوەی ستریمی کامێرا
    const stopCamera = () => {
        if (recordTimerRef.current) {
            clearInterval(recordTimerRef.current);
            recordTimerRef.current = null;
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            try {
                mediaRecorderRef.current.stop();
            } catch {
                // ignore
            }
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsRecording(false);
        setRecordSeconds(0);
    };

    // کردنەوەی کامێرا کاتێک پەنجەرەی کامێرا چالاک دەکرێت
    useEffect(() => {
        if (!cameraOpen) {
            stopCamera();
            return;
        }

        let isMounted = true;

        const startCamera = async () => {
            stopCamera();
            setCameraError('');

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setCameraError('ئەم براوزەرە پشتگیری کردنەوەی ڕاستەوخۆی کامێرا ناکات؛ دەتوانیت دوگمەی «بارکردن» بەکاربهێنیت.');
                return;
            }

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode },
                    audio: true
                });
                if (!isMounted) {
                    stream.getTracks().forEach(t => t.stop());
                    return;
                }
                streamRef.current = stream;
                if (videoPreviewRef.current) {
                    videoPreviewRef.current.srcObject = stream;
                }
            } catch {
                // هەوڵدانەوە بەبێ مایکرۆفۆن ئەگەر مۆڵەتی دەنگ نەدرا
                try {
                    const stream = await navigator.mediaDevices.getUserMedia({
                        video: { facingMode },
                        audio: false
                    });
                    if (!isMounted) {
                        stream.getTracks().forEach(t => t.stop());
                        return;
                    }
                    streamRef.current = stream;
                    if (videoPreviewRef.current) {
                        videoPreviewRef.current.srcObject = stream;
                    }
                } catch {
                    setCameraError('نەتوانرا کامێرا بکرێتەوە؛ تکایە مۆڵەتی کامێرا بدە یان دڵنیا بە ماڵپەڕەکە بە HTTPS کراوەتەوە.');
                }
            }
        };

        startCamera();

        return () => {
            isMounted = false;
            stopCamera();
        };
    }, [cameraOpen, facingMode]);

    // بارکردنی هەر فایلێک (وێنە یان ڤیدیۆ) بۆ Supabase Storage
    const uploadBlobToStorage = async (fileOrBlob, ext, contentType, typeLabel) => {
        if (!supabaseDb) return;

        if (fileOrBlob.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
            setMsg(`قەبارەی فایلەکە زۆر گەورەیە؛ تکایە کەمتر لە ${MAX_FILE_SIZE_MB} مێگابایت بێت.`);
            return;
        }

        setUploading(true);
        setMsg('');
        try {
          const fileName = `public/story_${currentUser.id}_${Date.now()}.${ext}`;
          const { error: uploadError } = await supabaseDb.storage
              .from(STORAGE_BUCKET)
              .upload(fileName, fileOrBlob, {
                  contentType,
                  upsert: false
              });

          if (uploadError) throw uploadError;

          const { data: urlData } = supabaseDb.storage
              .from(STORAGE_BUCKET)
              .getPublicUrl(fileName);

          setMediaUrl(urlData.publicUrl);
          setMediaType(typeLabel);
          setMsg(typeLabel === 'video' ? 'ڤیدیۆکە بە سەرکەوتوویی ئامادە کرا!' : 'وێنەکە بە سەرکەوتوویی ئامادە کرا!');
      } catch (err) {
          setMsg('هەڵە لە بارکردن: ' + (err?.message || 'بارکردن سەرکەوتوو نەبوو'));
      } finally {
            setUploading(false);
        }
    };

    // هەڵبژاردنی وێنە یان ڤیدیۆ لە مۆبایل/کۆمپیوتەر
    const handleFileUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const isVid = file.type.startsWith('video/');
        const ext = file.name.split('.').pop() || (isVid ? 'mp4' : 'jpg');
        await uploadBlobToStorage(file, ext, file.type, isVid ? 'video' : 'image');
        e.target.value = '';
    };

    // گرتنی وێنە ڕاستەوخۆ لە کامێراوە
    const handleCapturePhoto = () => {
        const videoEl = videoPreviewRef.current;
        if (!videoEl || !videoEl.videoWidth) return;

        const canvas = document.createElement('canvas');
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
            async (blob) => {
                if (!blob) return;
                setCameraOpen(false);
                await uploadBlobToStorage(blob, 'jpg', 'image/jpeg', 'image');
            },
            'image/jpeg',
            0.88
        );
    };

    // دیاریکردنی فۆرماتی گونجاوی ڤیدیۆ بۆ iOS Safari و Chrome
    const getSupportedMimeType = () => {
        if (typeof MediaRecorder === 'undefined') return '';
        const candidates = [
            'video/mp4',
            'video/webm;codecs=vp8,opus',
            'video/webm;codecs=vp9,opus',
            'video/webm'
        ];
        return candidates.find(t => MediaRecorder.isTypeSupported(t)) || '';
    };

    // دەستپێکردنی تۆمارکردنی ڤیدیۆی ڕاستەوخۆ
    const startRecording = () => {
        if (!streamRef.current) return;
        if (typeof MediaRecorder === 'undefined') {
            setCameraError('ئەم براوزەرە پشتگیری ڕیکۆردی ڕاستەوخۆ ناکات؛ دوگمەی «کامێرای مۆبایل» بەکاربهێنە.');
            return;
        }

        const mimeType = getSupportedMimeType();
        chunksRef.current = [];

        try {
            const recorder = mimeType
                ? new MediaRecorder(streamRef.current, { mimeType })
                : new MediaRecorder(streamRef.current);

            recorder.ondataavailable = (ev) => {
                if (ev.data && ev.data.size > 0) {
                    chunksRef.current.push(ev.data);
                }
            };

            recorder.onstop = async () => {
                const finalType = recorder.mimeType || mimeType || 'video/mp4';
                const ext = finalType.includes('webm') ? 'webm' : 'mp4';
                const blob = new Blob(chunksRef.current, { type: finalType });
                setCameraOpen(false);
                if (blob.size > 0) {
                    await uploadBlobToStorage(blob, ext, finalType, 'video');
                }
            };

            mediaRecorderRef.current = recorder;
            recorder.start(250);
            setIsRecording(true);
            setRecordSeconds(0);

            recordTimerRef.current = setInterval(() => {
                setRecordSeconds(prev => {
                    if (prev + 1 >= MAX_VIDEO_SECONDS) {
                        stopRecording();
                        return MAX_VIDEO_SECONDS;
                    }
                    return prev + 1;
                });
            }, 1000);
        } catch {
            setCameraError('نەتوانرا تۆمارکردنی ڤیدیۆ دەست پێ بکات.');
        }
    };

    const stopRecording = () => {
        if (recordTimerRef.current) {
            clearInterval(recordTimerRef.current);
            recordTimerRef.current = null;
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
    };

    const handleProductSelect = (prodId) => {
        setSelectedProductId(prodId);
        if (!mediaUrl && prodId) {
            const found = vendorProducts.find(p => String(p.id) === String(prodId));
            const firstImg = found?.image_url?.split(',').filter(Boolean)[0];
            if (firstImg) {
                setMediaUrl(firstImg);
                setMediaType('image');
            }
        }
    };

    const handlePublishStory = async (e) => {
        e.preventDefault();
        if (!mediaUrl.trim()) {
            setMsg('تکایە وێنە یان ڤیدیۆیەک هەڵبژێرە یان بە کامێرا تۆماری بکە.');
            return;
        }

        setSaving(true);
        setMsg('');

        const detectedType = isVideoUrl(mediaUrl.trim(), mediaType) ? 'video' : 'image';
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        const { error } = await supabaseDb.from('vendor_stories').insert([
            {
                vendor_id: String(currentUser.id),
                image_url: mediaUrl.trim(),
                media_type: detectedType,
                caption: caption.trim() || null,
                product_id: selectedProductId || null,
                expires_at: expiresAt
            }
        ]);

        setSaving(false);

        if (error) {
            setMsg('هەڵەیەک ڕوویدا لە بڵاوکردنەوەی ستۆری.');
        } else {
            setMediaUrl('');
            setMediaType('image');
            setCaption('');
            setSelectedProductId('');
            setMsg('ستۆرییەکەت بۆ ماوەی ٢٤ کاتژمێر بڵاوکرایەوە!');
            loadMyStories();
        }
    };

    const handleDeleteStory = async (storyId) => {
        await supabaseDb.from('vendor_stories').delete().eq('id', storyId);
        setMyStories(prev => prev.filter(s => s.id !== storyId));
    };

    const previewIsVideo = isVideoUrl(mediaUrl, mediaType);

    return (
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#c9a8f1]/40 shadow-[0_6px_24px_rgba(57,16,83,0.06)] mb-6">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-[#391053] to-rose-500 text-white flex items-center justify-center shadow-sm">
                        <i className="fa-solid fa-video"></i>
                    </div>
                    <div>
                        <h3 className="font-extrabold text-[#391053] text-sm sm:text-base">ستۆری ٢٤ کاتژمێری دوکان</h3>
                        <p className="text-[11px] text-slate-500">وێنە، ڤیدیۆ یان تۆماری ڕاستەوخۆی کامێرا بڵاو بکەرەوە</p>
                    </div>
                </div>
                <span className="text-[11px] font-bold bg-[#FAF7FE] text-[#5a2675] px-2.5 py-1 rounded-full">
                    {myStories.length} چالاک
                </span>
            </div>

            <form onSubmit={handlePublishStory} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                    {/* دوگمە خێراکانی کامێرا و بارکردن */}
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            type="button"
                            disabled={uploading}
                            onClick={() => setCameraOpen(true)}
                            className="py-2.5 px-2 rounded-2xl bg-gradient-to-l from-[#391053] to-[#5a2675] text-white text-[11px] font-extrabold flex flex-col items-center justify-center gap-1 shadow-sm hover:opacity-95 active:scale-95 transition"
                        >
                            <i className="fa-solid fa-camera text-sm"></i>
                            <span>کامێرای ڕاستەوخۆ</span>
                        </button>

                        <label className="py-2.5 px-2 rounded-2xl bg-[#FAF7FE] hover:bg-[#EFE6FA] text-[#5a2675] border border-[#c9a8f1]/60 text-[11px] font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition">
                            <i className={`fa-solid ${uploading ? 'fa-spinner fa-spin' : 'fa-photo-film'} text-sm`}></i>
                            <span>وێنە و ڤیدیۆ</span>
                            <input
                                type="file"
                                accept="image/*,video/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </label>

                        {/* ڕیکۆردی خێرای کامێرای مۆبایل (بۆ iOS و Android زۆر خێرایە) */}
                        <label className="py-2.5 px-2 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-extrabold flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 transition">
                            <i className="fa-solid fa-circle-dot text-sm"></i>
                            <span>تۆماری مۆبایل</span>
                            <input
                                type="file"
                                accept="video/*"
                                capture="environment"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            بەستنەوە بە کاڵایەک (بۆ دوگمەی کڕین)
                        </label>
                        <select
                            value={selectedProductId}
                            onChange={(e) => handleProductSelect(e.target.value)}
                            className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-[#FAF7FE] outline-none focus:border-[#5a2675]"
                        >
                            <option value="">— بێ بەستنەوە بە کاڵا —</option>
                            {vendorProducts.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.name} ({Number(p.price).toLocaleString()} د.ع)
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            لینکی وێنە یان ڤیدیۆ (یان لە دوگمەکانی سەرەوە هەڵیبژێرە)
                        </label>
                        <input
                            type="url"
                            value={mediaUrl}
                            onChange={(e) => {
                                const val = e.target.value;
                                setMediaUrl(val);
                                setMediaType(isVideoUrl(val) ? 'video' : 'image');
                            }}
                            placeholder="https://..."
                            dir="ltr"
                            className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white outline-none focus:border-[#5a2675]"
                        />
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            نووسینی سەر ستۆری (ئارەزوومەندانە)
                        </label>
                        <input
                            type="text"
                            maxLength={120}
                            value={caption}
                            onChange={(e) => setCaption(e.target.value)}
                            placeholder="نموونە: کاڵای نوێمان گەیشت!"
                            className="w-full p-2.5 text-xs border border-slate-200 rounded-xl bg-white outline-none focus:border-[#5a2675]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={saving || uploading}
                        className="w-full bg-gradient-to-l from-[#391053] to-[#5a2675] hover:opacity-95 text-white py-2.5 rounded-xl text-xs font-extrabold shadow-md shadow-[#391053]/20 transition active:scale-95 disabled:opacity-60"
                    >
                        {uploading
                            ? 'چاوەڕێ بە، فایلەکە بار دەکرێت...'
                            : saving
                                ? 'بڵاودەکرێتەوە...'
                                : 'بڵاوکردنەوەی ستۆری (٢٤ کاتژمێر)'}
                    </button>

                    {msg && (
                        <p className="text-[11px] font-bold text-[#5a2675] bg-[#FAF7FE] px-3 py-2 rounded-xl">
                            {msg}
                        </p>
                    )}
                </div>

                {/* پێشبینینی وێنە/ڤیدیۆ و ستۆرییە چالاکەکان */}
                <div className="bg-[#FAF7FE] rounded-2xl p-3 border border-[#c9a8f1]/30 flex flex-col justify-between">
                    {mediaUrl ? (
                        <div className="relative h-52 rounded-xl overflow-hidden bg-black mb-2">
                            {previewIsVideo ? (
                                <video
                                    src={mediaUrl}
                                    controls
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <img src={mediaUrl} alt="پێشبینین" className="w-full h-full object-cover" />
                            )}
                            <button
                                type="button"
                                onClick={() => {
                                    setMediaUrl('');
                                    setMediaType('image');
                                }}
                                className="absolute top-2 left-2 w-7 h-7 rounded-full bg-black/60 text-white text-xs flex items-center justify-center hover:bg-rose-500 transition"
                                title="لابردن"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                            {caption && (
                                <span className="absolute bottom-2 inset-x-2 text-center text-[10px] font-bold text-white bg-black/55 px-2 py-1 rounded-lg truncate pointer-events-none">
                                    {caption}
                                </span>
                            )}
                        </div>
                    ) : (
                        <div className="h-40 flex flex-col items-center justify-center text-slate-400 text-xs border border-dashed border-[#c9a8f1] rounded-xl mb-2 text-center px-3">
                            <i className="fa-solid fa-clapperboard text-2xl mb-1.5 text-[#9d72b3]"></i>
                            <span>پێشبینینی وێنە یان ڤیدیۆ لێرە دەردەکەوێت</span>
                        </div>
                    )}

                    {myStories.length > 0 && (
                        <div>
                            <p className="text-[11px] font-bold text-slate-600 mb-1.5">ستۆرییە چالاکەکانت:</p>
                            <div className="flex gap-2 overflow-x-auto pb-1">
                                {myStories.map(st => {
                                    const stIsVideo = isVideoUrl(st.image_url, st.media_type);
                                    return (
                                        <div key={st.id} className="relative w-14 h-20 rounded-xl overflow-hidden shrink-0 border border-white shadow-sm bg-black">
                                            {stIsVideo ? (
                                                <video src={st.image_url} muted playsInline className="w-full h-full object-cover" />
                                            ) : (
                                                <img src={st.image_url} alt="" className="w-full h-full object-cover" />
                                            )}
                                            {stIsVideo && (
                                                <span className="absolute bottom-1 right-1 bg-black/65 text-white text-[8px] px-1 rounded">
                                                    <i className="fa-solid fa-play"></i>
                                                </span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteStory(st.id)}
                                                className="absolute top-1 left-1 w-5 h-5 rounded-full bg-rose-500 text-white text-[9px] flex items-center justify-center shadow"
                                                title="سڕینەوە"
                                            >
                                                <i className="fa-solid fa-trash"></i>
                                            </button>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </form>

            {/* مۆداڵی کامێرای ڕاستەوخۆ (وێنەگرتن + تۆمارکردنی ڤیدیۆ) */}
            {cameraOpen && (
                <div className="fixed inset-0 z-[130] bg-black/95 flex items-center justify-center sm:p-4">
                    <div className="relative w-full h-full sm:w-[390px] sm:h-[86vh] sm:max-h-[740px] sm:rounded-3xl overflow-hidden bg-black flex flex-col border border-white/15">
                        {/* شریتی سەرەوەی کامێرا */}
                        <div className="absolute top-0 inset-x-0 z-20 p-4 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
                            <button
                                type="button"
                                onClick={() => setCameraOpen(false)}
                                className="w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-white/20 transition"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>

                            {isRecording && (
                                <div className="bg-rose-600 text-white text-xs font-black px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                                    <span className="w-2 h-2 rounded-full bg-white"></span>
                                    <span dir="ltr">00:{String(recordSeconds).padStart(2, '0')} / 00:{MAX_VIDEO_SECONDS}</span>
                                </div>
                            )}

                            <button
                                type="button"
                                disabled={isRecording}
                                onClick={() => setFacingMode(prev => (prev === 'environment' ? 'user' : 'environment'))}
                                className="w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-white/20 transition disabled:opacity-40"
                                title="گۆڕینی کامێرا"
                            >
                                <i className="fa-solid fa-camera-rotate"></i>
                            </button>
                        </div>

                        {/* دیمەنی زیندووی کامێرا */}
                        {cameraError ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-white">
                                <i className="fa-solid fa-video-slash text-4xl text-rose-400 mb-3"></i>
                                <p className="text-xs sm:text-sm leading-relaxed text-white/85">{cameraError}</p>
                            </div>
                        ) : (
                            <video
                                ref={videoPreviewRef}
                                autoPlay
                                playsInline
                                muted
                                className={`flex-1 w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                            />
                        )}

                        {/* دوگمەکانی وێنەگرتن و ڕیکۆردی ڤیدیۆ */}
                        {!cameraError && (
                            <div className="absolute bottom-0 inset-x-0 z-20 p-5 pb-7 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-center justify-center gap-6">
                                {!isRecording && (
                                    <button
                                        type="button"
                                        onClick={handleCapturePhoto}
                                        className="flex flex-col items-center gap-1 text-white"
                                    >
                                        <span className="w-14 h-14 rounded-full bg-white text-[#391053] border-4 border-white/40 flex items-center justify-center shadow-lg active:scale-90 transition">
                                            <i className="fa-solid fa-camera text-lg"></i>
                                        </span>
                                        <span className="text-[10px] font-bold">وێنە</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className="flex flex-col items-center gap-1 text-white"
                                >
                                    <span className={`w-16 h-16 rounded-full border-4 border-white flex items-center justify-center shadow-lg active:scale-90 transition ${
                                        isRecording ? 'bg-rose-600' : 'bg-rose-500/90'
                                    }`}>
                                        {isRecording ? (
                                            <span className="w-6 h-6 rounded-md bg-white"></span>
                                        ) : (
                                            <i className="fa-solid fa-video text-lg text-white"></i>
                                        )}
                                    </span>
                                    <span className="text-[10px] font-bold">
                                        {isRecording ? 'وەستاندن و ناردن' : 'ڕیکۆردی ڤیدیۆ'}
                                    </span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
import React, { useState } from 'react';

export default function ChatView({
    chatContacts, activeChat, setActiveChat, messages, currentUser,
    chatEndRef, sendMessage, newMessage, setNewMessage
}) {
    const [contactSearch, setContactSearch] = useState('');

    // دۆزینەوەی دوایین نامە و ژمارەی نامە نەخوێندراوەکان بۆ هەر کەسێک
    const getContactMeta = (contactId) => {
        const contactMsgs = (messages || []).filter(
            m => (m.sender_id === currentUser?.id && m.receiver_id === contactId) ||
                 (m.sender_id === contactId && m.receiver_id === currentUser?.id)
        );
        const lastMsg = contactMsgs.length > 0 ? contactMsgs[contactMsgs.length - 1] : null;
        const unreadCount = contactMsgs.filter(
            m => m.sender_id === contactId && m.receiver_id === currentUser?.id && !m.is_read
        ).length;

        return { lastMsg, unreadCount };
    };

    // ڕیزکردنی لیستەکە بەپێی نوێترین نامە و گەڕان
    const filteredContacts = (chatContacts || [])
        .map(contact => ({ ...contact, ...getContactMeta(contact.id) }))
        .filter(contact => (contact.name || '').toLowerCase().includes(contactSearch.toLowerCase()))
        .sort((a, b) => {
            const timeA = a.lastMsg ? new Date(a.lastMsg.created_at).getTime() : 0;
            const timeB = b.lastMsg ? new Date(b.lastMsg.created_at).getTime() : 0;
            return timeB - timeA;
        });

    const activeMessages = (messages || []).filter(
        m => (m.sender_id === currentUser?.id && m.receiver_id === activeChat?.id) ||
             (m.sender_id === activeChat?.id && m.receiver_id === currentUser?.id)
    );

    return (
        <div className="max-w-5xl mx-auto bg-white rounded-3xl shadow-md border border-gray-100 flex overflow-hidden h-[75vh] min-h-[520px]">
            
            {/* لیستی کەسەکان (Sidebar) */}
            <div className={`w-full sm:w-1/3 border-l border-gray-100 flex flex-col bg-gray-50/40 ${activeChat ? 'hidden sm:flex' : 'flex'}`}>
                <div className="p-4 border-b border-gray-100 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-800 flex items-center gap-2 text-base">
                            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                <i className="fa-solid fa-comments text-sm"></i>
                            </span>
                            لیستی نامەکان
                        </h3>
                        <span className="text-[11px] font-bold bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                            {filteredContacts.length}
                        </span>
                    </div>

                    {/* گەڕان لەناو نامەکان */}
                    <div className="relative">
                        <i className="fa-solid fa-magnifying-glass absolute right-3 top-2.5 text-gray-400 text-xs"></i>
                        <input
                            type="text"
                            value={contactSearch}
                            onChange={(e) => setContactSearch(e.target.value)}
                            placeholder="گەڕان بۆ ناو..."
                            className="w-full pr-8 pl-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 transition"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1.5">
                    {filteredContacts.map(contact => (
                        <button
                            key={contact.id}
                            onClick={() => setActiveChat(contact)}
                            className={`w-full text-right p-3 rounded-2xl transition flex items-center gap-3 border ${
                                activeChat?.id === contact.id
                                    ? 'bg-blue-50/90 border-blue-200 shadow-sm'
                                    : 'bg-white border-transparent hover:border-gray-200 hover:bg-gray-50'
                            }`}
                        >
                            <div className="relative shrink-0">
                                <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center overflow-hidden border border-blue-200 shadow-sm">
                                    {contact.logo ? (
                                        <img src={contact.logo} alt={contact.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <i className={`fa-solid ${contact.role === 'vendor' ? 'fa-store' : 'fa-user'}`}></i>
                                    )}
                                </div>
                                {contact.unreadCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold min-w-[20px] h-5 px-1 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                                        {contact.unreadCount}
                                    </span>
                                )}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-bold text-sm text-gray-800 truncate">{contact.name}</p>
                                    {contact.lastMsg && (
                                        <span className="text-[10px] text-gray-400 shrink-0">
                                            {new Date(contact.lastMsg.created_at).toLocaleTimeString('ku-IQ', { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                </div>
                                <p className={`text-xs truncate mt-1 ${contact.unreadCount > 0 ? 'font-bold text-gray-800' : 'text-gray-400'}`}>
                                    {contact.lastMsg ? (
                                        <>
                                            {contact.lastMsg.sender_id === currentUser?.id && <span className="text-blue-500 ml-1">تۆ:</span>}
                                            {contact.lastMsg.message}
                                        </>
                                    ) : (
                                        contact.role === 'vendor' ? 'فرۆشیار' : 'کڕیار'
                                    )}
                                </p>
                            </div>
                        </button>
                    ))}

                    {filteredContacts.length === 0 && (
                        <div className="text-center p-8 text-gray-400 mt-10">
                            <i className="fa-regular fa-comment-dots text-4xl mb-3 text-gray-300"></i>
                            <p className="text-xs font-bold">
                                {contactSearch ? 'هیچ کەسێک بەم ناوە نەدۆزرایەوە' : 'هیچ نامەیەک نییە'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* بەشی گفتوگۆ (Chat Area) */}
            <div className={`w-full sm:w-2/3 flex flex-col bg-slate-50/70 ${!activeChat ? 'hidden sm:flex' : 'flex'}`}>
                {activeChat ? (
                    <>
                        {/* سەرپەڕەی گفتوگۆ */}
                        <div className="p-3.5 sm:p-4 bg-white border-b border-gray-100 flex items-center gap-3 shadow-sm z-10">
                            <button
                                className="sm:hidden text-gray-500 w-9 h-9 rounded-xl bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition"
                                onClick={() => setActiveChat(null)}
                            >
                                <i className="fa-solid fa-arrow-right"></i>
                            </button>
                            <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                                {activeChat.logo ? (
                                    <img src={activeChat.logo} alt={activeChat.name} className="w-full h-full object-cover" />
                                ) : (
                                    <i className={`fa-solid ${activeChat.role === 'vendor' ? 'fa-store' : 'fa-user'} text-sm`}></i>
                                )}
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-bold text-gray-800 text-sm sm:text-base truncate">{activeChat.name}</h3>
                                <p className="text-[11px] text-gray-400 font-medium">
                                    {activeChat.role === 'vendor' ? 'فرۆشیار' : 'کڕیار'}
                                </p>
                            </div>
                        </div>

                        {/* نامەکان */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 flex flex-col">
                            {activeMessages.length === 0 && (
                                <div className="my-auto text-center text-gray-400 py-10">
                                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-3 shadow-sm border border-gray-100">
                                        <i className="fa-regular fa-paper-plane text-2xl text-blue-300"></i>
                                    </div>
                                    <p className="text-sm font-bold text-gray-500">گفتوگۆ دەست پێ بکە</p>
                                    <p className="text-xs mt-1">یەکەم نامە بنێرە بۆ {activeChat.name}</p>
                                </div>
                            )}

                            {activeMessages.map(m => {
                                const isMe = m.sender_id === currentUser?.id;
                                return (
                                    <div
                                        key={m.id}
                                        className={`max-w-[82%] sm:max-w-[75%] p-3 px-4 rounded-2xl text-sm shadow-sm ${
                                            isMe
                                                ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white self-end rounded-tl-sm'
                                                : 'bg-white border border-gray-100 text-gray-800 self-start rounded-tr-sm'
                                        }`}
                                    >
                                        <p className="leading-relaxed whitespace-pre-line break-words">{m.message}</p>
                                        <div className={`text-[10px] mt-1.5 flex items-center justify-end gap-1.5 ${isMe ? 'text-blue-100/90' : 'text-gray-400'}`}>
                                            <span>
                                                {new Date(m.created_at).toLocaleTimeString('ku-IQ', { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            {isMe && (
                                                <i
                                                    className={`fa-solid ${m.is_read ? 'fa-check-double text-sky-200' : 'fa-check text-blue-200/70'}`}
                                                    title={m.is_read ? 'خوێندراوەتەوە' : 'نێردراوە'}
                                                ></i>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={chatEndRef} />
                        </div>

                        {/* خانەی نووسینی نامە */}
                        <div className="p-3 sm:p-4 bg-white border-t border-gray-100 shadow-[0_-5px_15px_rgba(0,0,0,0.02)]">
                            <form onSubmit={sendMessage} className="flex gap-2 items-center">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="نامەکەت لێرە بنووسە..."
                                    className="flex-1 p-3.5 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition text-sm"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage?.trim()}
                                    className="w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-blue-200 shrink-0"
                                >
                                    <i className="fa-solid fa-paper-plane text-base"></i>
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-slate-50/50 p-6 text-center">
                        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-sm border border-gray-100 mb-4">
                            <i className="fa-regular fa-comments text-5xl text-blue-200"></i>
                        </div>
                        <p className="font-bold text-gray-600 text-lg">نامەیەک هەڵبژێرە</p>
                        <p className="text-xs mt-1 text-gray-400">کلیک لە هەر گفتوگۆیەک بکە بۆ بینینی نامەکان</p>
                    </div>
                )}
            </div>
        </div>
    );
}
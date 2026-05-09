import { useState, useEffect } from "react";
import axios from "../../api/axios";
import { Mail, MailOpen, Trash2, Phone, Clock, RefreshCw, Inbox } from "lucide-react";

export default function ManageMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await axios.get("/contact/admin/messages");
      setMessages(res.data);
    } catch (err) {
      console.error("Messages load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const markRead = async (id) => {
    try {
      await axios.patch(`/contact/admin/messages/${id}/read`);
      setMessages(prev =>
        prev.map(m => m.id === id ? { ...m, is_read: true } : m)
      );
      if (selected?.id === id) setSelected(s => ({ ...s, is_read: true }));
    } catch {}
  };

  const handleOpen = (msg) => {
    setSelected(msg);
    if (!msg.is_read) markRead(msg.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("এই message delete করবেন?")) return;
    setDeleting(id);
    try {
      await axios.delete(`/contact/admin/messages/${id}`);
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch {
      alert("Delete করতে সমস্যা হয়েছে।");
    } finally {
      setDeleting(null);
    }
  };

  const unreadCount = messages.filter(m => !m.is_read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-50 rounded-xl flex items-center justify-center">
            <Inbox size={18} className="text-blue-500" />
          </div>
          <div>
            <h1 className="text-lg font-black text-gray-900">Contact Messages</h1>
            <p className="text-xs text-gray-400">{messages.length} total · {unreadCount} unread</p>
          </div>
          {unreadCount > 0 && (
            <span className="bg-blue-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
              {unreadCount} new
            </span>
          )}
        </div>
        <button
          onClick={fetchMessages}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition"
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      <div className="flex h-[calc(100vh-65px)]">
        {/* Message list */}
        <div className="w-full max-w-sm border-r border-gray-100 bg-white overflow-y-auto flex-shrink-0">
          {loading ? (
            <div className="space-y-1 p-2">
              {[1,2,3,4].map(i => (
                <div key={i} className="animate-pulse p-4 rounded-xl">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 bg-gray-100 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-gray-100 rounded w-3/4" />
                      <div className="h-2.5 bg-gray-50 rounded w-full" />
                      <div className="h-2.5 bg-gray-50 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-gray-500 text-sm font-medium">কোনো message নেই</p>
              <p className="text-gray-400 text-xs mt-1">Contact form থেকে message আসলে এখানে দেখাবে</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {messages.map(msg => (
                <button
                  key={msg.id}
                  onClick={() => handleOpen(msg)}
                  className={`w-full text-left p-3.5 rounded-xl transition-all group ${
                    selected?.id === msg.id
                      ? "bg-blue-50 border border-blue-200"
                      : "hover:bg-gray-50 border border-transparent"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                      !msg.is_read ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-500"
                    }`}>
                      {msg.name[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <span className={`text-sm truncate ${!msg.is_read ? "font-bold text-gray-900" : "font-medium text-gray-700"}`}>
                          {msg.name}
                        </span>
                        <span className="text-[10px] text-gray-400 flex-shrink-0">{msg.created_at?.slice(5, 16)}</span>
                      </div>
                      <p className={`text-xs truncate mb-0.5 ${!msg.is_read ? "text-gray-800 font-medium" : "text-gray-500"}`}>
                        {msg.subject}
                      </p>
                      <p className="text-[11px] text-gray-400 truncate">{msg.message}</p>
                    </div>
                  </div>
                  {!msg.is_read && (
                    <div className="flex justify-end mt-1.5">
                      <span className="w-2 h-2 bg-blue-500 rounded-full" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Message detail */}
        <div className="flex-1 overflow-y-auto">
          {selected ? (
            <div className="max-w-2xl mx-auto p-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Card header */}
                <div className="px-6 py-5 border-b border-gray-100 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-base">
                      {selected.name[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{selected.name}</p>
                      <p className="text-xs text-gray-400">{selected.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {selected.is_read
                      ? <span className="flex items-center gap-1 text-xs text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full border border-gray-100">
                          <MailOpen size={12} /> Read
                        </span>
                      : <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                          <Mail size={12} /> Unread
                        </span>
                    }
                    <button
                      onClick={() => handleDelete(selected.id)}
                      disabled={deleting === selected.id}
                      className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Meta info */}
                <div className="px-6 py-3 bg-gray-50/50 border-b border-gray-100 flex flex-wrap gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} className="text-gray-400" />
                    {selected.created_at}
                  </span>
                  {selected.phone && selected.phone !== "—" && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={12} className="text-gray-400" />
                      {selected.phone}
                    </span>
                  )}
                </div>

                {/* Subject */}
                <div className="px-6 pt-5 pb-2">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-1">Subject</p>
                  <p className="text-base font-bold text-gray-800">{selected.subject}</p>
                </div>

                {/* Message body */}
                <div className="px-6 pt-3 pb-6">
                  <p className="text-[11px] text-gray-400 uppercase tracking-wide font-semibold mb-2">Message</p>
                  <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap border border-gray-100">
                    {selected.message}
                  </div>
                </div>

                {/* Reply button */}
                <div className="px-6 pb-5">
                  <a
                    href={`mailto:${selected.email}?subject=Re: ${selected.subject}`}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-sm"
                  >
                    <Mail size={15} />
                    Reply via Email
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
                <Mail size={28} className="text-gray-300" />
              </div>
              <p className="text-gray-500 font-medium">একটি message select করুন</p>
              <p className="text-gray-400 text-xs mt-1">বাম দিক থেকে message এ click করুন</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
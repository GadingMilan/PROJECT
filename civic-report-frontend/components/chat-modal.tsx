// components/chat-modal.tsx

"use client";

import { useEffect, useState, useRef } from "react";
import { X, Send, User, MessageCircle } from "lucide-react";

interface ChatModalProps {
  partnerId?: number; // Optional: directly chat with this user
  partnerName?: string; // Optional name of partner
  onClose: () => void;
}

export default function ChatModal({ partnerId, partnerName, onClose }: ChatModalProps) {
  const [activePartnerId, setActivePartnerId] = useState<number | null>(partnerId || null);
  const [activePartnerName, setActivePartnerName] = useState<string>(partnerName || "Chat");
  const [conversations, setConversations] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  // Fetch active conversations list
  const fetchConversations = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/messages/conversations", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    }
  };

  // Fetch message thread
  const fetchMessages = async (id: number) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/messages/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activePartnerId) {
      fetchMessages(activePartnerId);

      // Poll messages every 4 seconds for real-time-like feel
      const interval = setInterval(() => {
        fetchMessages(activePartnerId);
      }, 4000);

      return () => clearInterval(interval);
    }
  }, [activePartnerId]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activePartnerId) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          receiverId: activePartnerId,
          content: newMessage,
        }),
      });
      if (res.ok) {
        setNewMessage("");
        fetchMessages(activePartnerId);
        fetchConversations();
      }
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  const handleSelectPartner = (id: number, name: string) => {
    setActivePartnerId(id);
    setActivePartnerName(name);
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
      {/* Backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Container */}
      <div className="relative z-10 flex h-[80vh] w-full max-w-4xl overflow-hidden rounded-[36px] bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition"
        >
          <X size={20} />
        </button>

        <div className="grid h-full w-full grid-cols-1 md:grid-cols-[280px_1fr]">
          
          {/* LEFT: CONVERSATIONS LIST (Sidebar) */}
          <div className="hidden border-r border-slate-150 bg-slate-50 p-6 md:flex flex-col h-full overflow-hidden">
            <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-400">
              Percakapan
            </h3>

            <div className="mt-5 flex-1 overflow-y-auto space-y-3 pr-1">
              {conversations.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400 font-medium">
                  Belum ada chat aktif. Hubungi admin atau pelapor untuk memulai percakapan.
                </div>
              ) : (
                conversations.map((conv) => {
                  const active = conv.id === activePartnerId;
                  return (
                    <button
                      key={conv.id}
                      onClick={() => handleSelectPartner(conv.id, conv.name)}
                      className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                        active
                          ? "bg-slate-900 text-white shadow-md"
                          : "bg-white border border-slate-150 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {conv.avatar ? (
                        <img
                          src={conv.avatar}
                          alt={conv.name}
                          className="h-10 w-10 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className={`flex h-10 w-10 items-center justify-center rounded-full font-bold text-sm uppercase shrink-0 ${
                          active ? "bg-white text-slate-900" : "bg-slate-200 text-slate-700"
                        }`}>
                          {conv.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold truncate">{conv.name}</h4>
                        <p className={`text-xs truncate mt-0.5 ${active ? "text-slate-300" : "text-slate-400"}`}>
                          {conv.role === "admin" ? "Admin" : conv.role === "superadmin" ? "Super Admin" : "Warga"}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* RIGHT: CHAT CONTAINER */}
          <div className="flex flex-col h-full overflow-hidden bg-white">
            
            {/* Header */}
            <div className="border-b border-slate-150 p-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-500">
                <MessageCircle size={20} />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-base leading-tight">
                  {activePartnerName}
                </h3>
                <p className="text-xs text-slate-400 font-semibold mt-0.5">
                  {activePartnerId ? "Ruang Pesan Langsung" : "Pilih percakapan"}
                </p>
              </div>
            </div>

            {/* Messages Stream */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
              {!activePartnerId ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400">
                  <MessageCircle size={48} className="stroke-[1.5]" />
                  <p className="mt-3 text-sm font-medium">Pilih percakapan aktif untuk mulai obrolan</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-sm font-medium">
                  Katakan halo! Mulai percakapan dengan {activePartnerName}.
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwn = msg.senderId === currentUser?.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[70%] rounded-2xl px-5 py-3 text-sm shadow-sm leading-6 ${
                          isOwn
                             ? "bg-slate-900 text-white rounded-tr-none"
                             : "bg-white border border-slate-150 text-slate-800 rounded-tl-none"
                        }`}
                      >
                        <p>{msg.content}</p>
                        <span
                          className={`block text-[9px] mt-1.5 text-right ${
                            isOwn ? "text-slate-400" : "text-slate-450"
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input Form */}
            {activePartnerId && (
              <form onSubmit={handleSendMessage} className="border-t border-slate-150 p-6 flex items-center gap-3 bg-white">
                <input
                  type="text"
                  placeholder="Tulis pesan Anda..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:border-slate-900 text-sm"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition shadow-md disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// app/(user)/notifications/page.tsx

"use client";

import { useEffect, useState } from "react";
import UserNavbar from "@/components/layout/user-navbar";
import ChatModal from "@/components/chat-modal";
import {
  BellRing,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  MessageSquareMore,
} from "lucide-react";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [stats, setStats] = useState({ resolved: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  // Chat integration states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatPartner, setChatPartner] = useState<{ id: number; name: string } | null>(null);

  const loadData = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return;
    const parsedUser = JSON.parse(storedUser);
    const token = localStorage.getItem("token");

    // Fetch Notifications
    fetch("http://localhost:5000/api/notifications", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((r) => r.json())
      .then((data) => {
        setNotifications(data);
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });

    // Fetch Stats
    fetch(`http://localhost:5000/api/reports/stats?citizenId=${parsedUser.id}`)
      .then((r) => r.json())
      .then((data) => setStats(data))
      .catch((e) => console.error(e));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:5000/api/notifications/read-all", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        alert("Semua notifikasi ditandai sebagai dibaca!");
        loadData();
      }
    } catch (error) {
      console.error(error);
      alert("Error marking notifications as read");
    }
  };

  const getNotifIcon = (type: string) => {
    switch (type) {
      case "success":
        return CheckCircle2;
      case "message":
        return MessageSquareMore;
      case "review":
        return Clock3;
      case "alert":
      default:
        return AlertTriangle;
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] pb-10">
      <UserNavbar />

      <section className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">
              Pusat Aktivitas
            </p>

            <h1 className="mt-4 text-5xl font-black tracking-tight text-slate-900">
              Notifikasi
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-500">
              Tetap dapatkan informasi tentang laporan sipil, pembaruan kotamadya,
              dan pengumuman infrastruktur penting.
            </p>
          </div>

          <button
            onClick={handleMarkAllRead}
            className="rounded-2xl border border-slate-200 bg-white px-6 py-4 font-medium text-slate-700 shadow-sm hover:bg-slate-100 cursor-pointer"
          >
            Tandai semua telah dibaca
          </button>
        </div>

        {/* Summary */}
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Notifikasi
                </p>

                <h2 className="mt-4 text-5xl font-black text-slate-900">
                  {notifications.length}
                </h2>
              </div>

              <div className="rounded-2xl bg-blue-100 p-4 text-blue-700">
                <BellRing size={28} />
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Laporan Selesai
                </p>

                <h2 className="mt-4 text-5xl font-black text-slate-900">
                  {stats.resolved}
                </h2>
              </div>

              <div className="rounded-2xl bg-green-100 p-4 text-green-700">
                <CheckCircle2 size={28} />
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Menunggu Peninjauan
                </p>

                <h2 className="mt-4 text-5xl font-black text-slate-900">
                  {stats.pending}
                </h2>
              </div>

              <div className="rounded-2xl bg-yellow-100 p-4 text-yellow-700">
                <Clock3 size={28} />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        {loading ? (
          <div className="mt-10 text-center py-10 text-slate-500 font-semibold">
            Memuat notifikasi...
          </div>
        ) : notifications.length === 0 ? (
          <div className="mt-10 text-center py-16 rounded-[36px] border border-dashed border-slate-200 bg-white text-slate-400 font-semibold">
            Belum ada notifikasi baru.
          </div>
        ) : (
          <div className="mt-10 space-y-6">
            {notifications.map((notification) => {
              const Icon = getNotifIcon(notification.type);
              const isMessage = notification.type === "message";

              return (
                <div
                  key={notification.id}
                  onClick={() => {
                    if (isMessage && notification.senderId) {
                      setChatPartner({
                        id: notification.senderId,
                        name: notification.senderName || "Admin",
                      });
                      setIsChatOpen(true);
                    }
                  }}
                  className={`rounded-[32px] border border-slate-200 p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${
                    isMessage ? "cursor-pointer hover:border-slate-400" : ""
                  } ${
                    notification.read ? "bg-white opacity-80" : "bg-white font-semibold"
                  }`}
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                    {/* Icon */}
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
                        notification.type === "success"
                          ? "bg-green-100 text-green-700"
                          : notification.type === "message"
                          ? "bg-blue-100 text-blue-700"
                          : notification.type === "review"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      <Icon size={28} />
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                          {notification.title}
                          {isMessage && (
                            <span className="text-xs bg-indigo-100 text-indigo-600 font-bold px-2 py-0.5 rounded-md">
                              Klik untuk Membalas
                            </span>
                          )}
                        </h2>

                        <span className="text-sm font-medium text-slate-400">
                          {notification.time}
                        </span>
                      </div>

                      <p className="mt-4 max-w-3xl leading-8 text-slate-500 font-normal">
                        {notification.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* CHAT MODAL OVERLAY */}
      {isChatOpen && chatPartner && (
        <ChatModal
          partnerId={chatPartner.id}
          partnerName={chatPartner.name}
          onClose={() => {
            setIsChatOpen(false);
            setChatPartner(null);
          }}
        />
      )}
    </main>
  );
}

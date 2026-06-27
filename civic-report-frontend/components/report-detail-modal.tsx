// components/report-detail-modal.tsx

"use client";

import { useEffect, useState } from "react";
import { X, Heart, MessageSquare, Send, MapPinned, Clock3, User, MessageCircle } from "lucide-react";
import ChatModal from "./chat-modal";

interface ReportDetailModalProps {
  reportId: string;
  onClose: () => void;
}

export default function ReportDetailModal({ reportId, onClose }: ReportDetailModalProps) {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Likes & Comments State
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  // Admin Overlay Modals State
  const [showReporterProfile, setShowReporterProfile] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }

    const fetchReportDetails = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers: any = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        // Fetch report info
        const res = await fetch(`http://localhost:5000/api/reports/${reportId}`, { headers });
        if (res.ok) {
          const data = await res.json();
          setReport(data);

          // If approved, load likes & comments
          if (data.status === "Approved") {
            const userId = storedUser ? JSON.parse(storedUser).id : null;
            const likeRes = await fetch(`http://localhost:5000/api/reports/${reportId}/likes${userId ? `?userId=${userId}` : ""}`);
            if (likeRes.ok) {
              const likeData = await likeRes.json();
              setLiked(likeData.liked);
              setLikeCount(likeData.likeCount);
            }

            const commentRes = await fetch(`http://localhost:5000/api/reports/${reportId}/comments`);
            if (commentRes.ok) {
              const commentData = await commentRes.json();
              setComments(commentData);
            }
          }
        }
      } catch (err) {
        console.error("Error loading report details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReportDetails();
  }, [reportId]);

  const handleLike = async () => {
    if (!currentUser) {
      alert("Anda harus masuk log untuk menyukai laporan ini");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/reports/${reportId}/like`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setLiked(data.liked);
        setLikeCount(data.likeCount);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    if (!currentUser) {
      alert("Anda harus masuk log untuk berkomentar");
      return;
    }

    try {
      setSubmittingComment(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/reports/${reportId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: newComment }),
      });
      if (res.ok) {
        setNewComment("");
        // Reload comments
        const commentRes = await fetch(`http://localhost:5000/api/reports/${reportId}/comments`);
        if (commentRes.ok) {
          const commentData = await commentRes.json();
          setComments(commentData);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 backdrop-blur-sm">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!report) return null;

  const isApproved = report.status === "Approved";
  const isAdminOrSuper = currentUser?.role === "admin" || currentUser?.role === "superadmin";

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />

      {/* Container */}
      <div className="relative z-10 flex h-[90vh] w-full max-w-5xl overflow-hidden rounded-[36px] bg-white shadow-2xl animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-6 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 transition"
        >
          <X size={20} />
        </button>

        {/* Layout Grid: Left Details (Scrollable), Right Comments (Fixed/Scrollable, only if Approved) */}
        <div className={`grid h-full w-full ${isApproved ? "lg:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"}`}>
          
          {/* LEFT: REPORT DETAILS */}
          <div className="overflow-y-auto p-8 lg:p-10">
            {/* Header / Category */}
            <div>
              <span className="rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-bold tracking-[0.1em] text-indigo-600 uppercase">
                {report.category === "Infrastructure" ? "Infrastruktur" :
                 report.category === "Public Safety" ? "Keamanan Publik" :
                 report.category === "Sanitation" ? "Sanitasi" :
                 report.category === "Transportation" ? "Transportasi" :
                 report.category === "Utilities" ? "Layanan Publik" :
                 report.category === "Disaster / Emergency" ? "Bencana / Darurat" :
                 report.category === "Urgent Cases" ? "Kasus Mendesak" : report.category}
              </span>
              
              <h1 className="mt-4 text-4xl font-black text-slate-900 leading-tight">
                {report.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Clock3 size={15} />
                  {new Date(report.createdAt).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPinned size={15} />
                  {report.location}
                </span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  report.status === "Approved" ? "bg-green-100 text-green-700" :
                  report.status === "Pending" ? "bg-yellow-100 text-yellow-700" : "bg-red-100 text-red-700"
                }`}>
                  {report.status === "Approved" ? "Disetujui" :
                   report.status === "Pending" ? "Tertunda" :
                   report.status === "Resolved" ? "Selesai" :
                   report.status === "Rejected" ? "Ditolak" : report.status}
                </span>
              </div>
            </div>

            {/* Image */}
            <div className="mt-8 overflow-hidden rounded-3xl border border-slate-100 bg-slate-50 h-[300px] relative">
              {report.image ? (
                <img
                  src={report.image}
                  alt={report.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-400">
                  <MapPinned size={64} />
                </div>
              )}
            </div>

            {/* Description */}
            <div className="mt-8">
              <h3 className="font-bold text-slate-900 text-lg">Detail Deskripsi</h3>
              <p className="mt-3 leading-8 text-slate-650 text-[15px] whitespace-pre-line">
                {report.description}
              </p>
            </div>

            {/* Reporter details */}
            <div className="mt-8 border-t border-slate-100 pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {report.citizenAvatar ? (
                    <img
                      src={report.citizenAvatar}
                      alt={report.citizenName}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white font-bold text-lg uppercase">
                      {report.citizenName?.charAt(0) || "W"}
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Pelapor</p>
                    <h4 className="font-bold text-slate-900">{report.citizenName}</h4>
                  </div>
                </div>

                {/* Admin Actions */}
                {isAdminOrSuper && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowReporterProfile(true)}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                    >
                      <User size={14} />
                      Profil Pelapor
                    </button>
                    <button
                      onClick={() => setIsChatOpen(true)}
                      className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition shadow-md cursor-pointer"
                    >
                      <MessageCircle size={14} />
                      Hubungi Pelapor
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: LIKES & COMMENTS (Only if approved) */}
          {isApproved && (
            <div className="flex flex-col border-t border-slate-150 bg-slate-50/50 lg:border-l lg:border-t-0 h-full overflow-hidden">
              {/* Interaction Bar */}
              <div className="flex items-center justify-between border-b border-slate-150 p-6 bg-white">
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleLike}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl transition shadow-sm ${
                      liked ? "bg-red-50 text-red-500 border border-red-200" : "bg-slate-50 text-slate-500 border border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <Heart size={20} fill={liked ? "currentColor" : "none"} />
                  </button>
                  <div>
                    <span className="font-black text-slate-900 text-lg">{likeCount}</span>
                    <p className="text-xs text-slate-500 font-semibold">Suka</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-500">
                    <MessageSquare size={20} />
                  </div>
                  <div>
                    <span className="font-black text-slate-900 text-lg">{comments.length}</span>
                    <p className="text-xs text-slate-500 font-semibold">Komentar</p>
                  </div>
                </div>
              </div>

              {/* Comments List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {comments.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 font-medium text-sm">
                    Belum ada komentar. Jadilah yang pertama berkomentar!
                  </div>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      {comment.userAvatar ? (
                        <img
                          src={comment.userAvatar}
                          alt={comment.userName}
                          className="h-10 w-10 rounded-full object-cover shrink-0"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white font-bold text-sm uppercase shrink-0">
                          {comment.userName?.charAt(0) || "W"}
                        </div>
                      )}
                      <div className="flex-1 rounded-2xl bg-white border border-slate-150 p-4 shadow-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-sm">{comment.userName}</span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-1.5 text-slate-650 text-sm leading-6">{comment.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Write Comment Form */}
              <form onSubmit={handleCommentSubmit} className="border-t border-slate-150 p-6 bg-white flex items-center gap-3">
                <input
                  type="text"
                  placeholder={currentUser ? "Tulis komentar..." : "Masuk log untuk berkomentar"}
                  disabled={!currentUser || submittingComment}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 outline-none focus:border-slate-900 text-sm"
                />
                <button
                  type="submit"
                  disabled={!currentUser || submittingComment || !newComment.trim()}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition shadow-md disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* OVERLAY: REPORTER PROFILE MODAL */}
      {showReporterProfile && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowReporterProfile(false)} />
          <div className="relative z-10 w-full max-w-md rounded-[32px] bg-white p-7 shadow-2xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowReporterProfile(false)}
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={18} />
            </button>
            <div className="flex flex-col items-center border-b border-slate-100 pb-5 text-center">
              {report.citizenAvatar ? (
                <img
                  src={report.citizenAvatar}
                  alt={report.citizenName}
                  className="h-24 w-24 rounded-full object-cover shadow-md"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-slate-900 text-3xl font-black text-white">
                  {report.citizenName?.charAt(0).toUpperCase()}
                </div>
              )}
              <h3 className="mt-3 text-2xl font-black text-slate-900">{report.citizenName}</h3>
              <p className="text-xs text-indigo-500 font-bold uppercase tracking-wider mt-1">Pelapor Warga</p>
            </div>
            <div className="mt-5 space-y-3.5">
              <div className="grid grid-cols-[100px_1fr] gap-3 text-sm py-1 border-b border-slate-50">
                <span className="font-bold text-slate-400">Email</span>
                <span className="text-slate-800">{report.citizenEmail || "Belum diatur"}</span>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-3 text-sm py-1 border-b border-slate-50">
                <span className="font-bold text-slate-400">NIK</span>
                <span className="text-slate-800">{report.citizenNik || "Belum diatur"}</span>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-3 text-sm py-1 border-b border-slate-50">
                <span className="font-bold text-slate-400">Telepon</span>
                <span className="text-slate-800">{report.citizenPhone || "Belum diatur"}</span>
              </div>
              <div className="grid grid-cols-[100px_1fr] gap-3 text-sm py-1 border-b border-slate-50">
                <span className="font-bold text-slate-400">Alamat</span>
                <span className="text-slate-800">{report.citizenAddress || "Belum diatur"}</span>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowReporterProfile(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-650 hover:bg-slate-50 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* OVERLAY: PRIVATE CHAT MODAL */}
      {isChatOpen && (
        <ChatModal
          partnerId={report.citizenId}
          partnerName={report.citizenName}
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </div>
  );
}

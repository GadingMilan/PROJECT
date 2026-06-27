// components/layout/user-navbar.tsx

"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Map,
  Bell,
  Search,
  MessageSquareMore,
} from "lucide-react";
import ReportDetailModal from "../report-detail-modal";
import ChatModal from "../chat-modal";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export default function UserNavbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [search, setSearch] = useState<string>("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const loadUser = () => {
    const storedUser = window.localStorage.getItem("user");
    if (storedUser) {
      const parsedData = JSON.parse(storedUser) as Record<string, unknown>;
      const validUser: User = {
        id: Number(parsedData.id),
        name: String(parsedData.name),
        email: String(parsedData.email),
        role: String(parsedData.role),
        avatar: parsedData.avatar ? String(parsedData.avatar) : undefined,
      };
      setUser(validUser);
    }
  };

  useEffect(() => {
    loadUser();
    window.addEventListener("profile_updated", loadUser);
    window.addEventListener("user-updated", loadUser);
    return () => {
      window.removeEventListener("profile_updated", loadUser);
      window.removeEventListener("user-updated", loadUser);
    };
  }, []);

  // Fetch search results
  useEffect(() => {
    if (search.trim().length === 0) {
      setSearchResults([]);
      return;
    }

    const fetchSearchResults = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`http://localhost:5000/api/reports?status=Approved&search=${encodeURIComponent(search)}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.slice(0, 5));
        }
      } catch (err) {
        console.error("Error searching reports:", err);
      }
    };

    const delayDebounce = setTimeout(fetchSearchResults, 300);
    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1700px] items-center justify-between px-8 py-3">
        {/* LOGO */}
        <Link href="/dashboard" className="flex items-center">
          <h1 className="text-2xl font-black tracking-tight text-slate-900">
            CivicReport
          </h1>
        </Link>

        {/* MENU */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <Link
            href="/dashboard"
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${pathname === "/dashboard"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
              }`}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </Link>

          <Link
            href="/my-reports"
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${pathname === "/my-reports"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
              }`}
          >
            <FileText size={15} />
            My Reports
          </Link>

          <Link
            href="/maps"
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${pathname === "/maps"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
              }`}
          >
            <Map size={15} />
            Maps
          </Link>

          <Link
            href="/notifications"
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${pathname === "/notifications"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
              }`}
          >
            <Bell size={15} />
            Notifications
          </Link>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-3">
          {/* SEARCH */}
          <div className="relative hidden lg:block">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <Search size={15} className="text-slate-400" />
              <input
                type="text"
                placeholder="Search approved reports..."
                value={search}
                onChange={handleSearchChange}
                className="w-[180px] bg-transparent text-xs outline-none text-slate-800"
              />
              {search.length > 0 && (
                <button
                  onClick={() => setSearch("")}
                  className="text-xs text-slate-400 hover:text-slate-650"
                >
                  Clear
                </button>
              )}
            </div>

            {/* SEARCH RESULTS DROPDOWN */}
            {search.length > 0 && (
              <div className="absolute right-0 top-12 w-[320px] rounded-2xl border border-slate-250 bg-white p-3 shadow-2xl animate-in fade-in duration-200">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-2">
                  Search Results
                </p>
                <div className="space-y-2 max-h-[250px] overflow-y-auto">
                  {searchResults.length === 0 ? (
                    <p className="text-xs text-slate-400 p-2 text-center">No approved reports found</p>
                  ) : (
                    searchResults.map((report) => (
                      <div
                        key={report.id}
                        onClick={() => {
                          setSelectedReportId(report.id);
                          setSearch("");
                        }}
                        className="rounded-xl border border-slate-100 p-2.5 transition hover:bg-slate-50 cursor-pointer"
                      >
                        <h3 className="text-xs font-bold text-slate-950 truncate">
                          {report.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] text-slate-450 truncate">
                          {report.location}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* PROFILE */}
          <Link
            href="/profile"
            className={`flex items-center gap-3 rounded-2xl border px-3 py-2 transition shadow-sm ${pathname === "/profile"
              ? "border-slate-950 bg-slate-950 text-white"
              : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="h-7.5 w-7.5 rounded-full object-cover"
              />
            ) : (
              <div className={`flex h-7.5 w-7.5 items-center justify-center rounded-full text-xs font-bold uppercase ${pathname === "/profile" ? "bg-white text-slate-900" : "bg-slate-900 text-white"
                }`}>
                {user?.name?.charAt(0) ?? "G"}
              </div>
            )}

            <div className="hidden text-left sm:block">
              <h3 className="text-xs font-bold">
                {user?.name ?? "Guest"}
              </h3>
            </div>
          </Link>
        </div>
      </div>

      {/* REPORT DETAIL MODAL POPUP */}
      {selectedReportId && (
        <ReportDetailModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
        />
      )}

      {/* GLOBAL CHAT MODAL */}
      {isChatOpen && (
        <ChatModal
          onClose={() => setIsChatOpen(false)}
        />
      )}
    </nav>
  );
}
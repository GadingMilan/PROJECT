// components/layout/admin-navbar.tsx

"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardCheck,
  FileText,
  MapPinned,
  Shield,
  Search,
} from "lucide-react";
import ReportDetailModal from "../report-detail-modal";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

const menus = [
  {
    title: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Request Reports",
    href: "/admin/request-reports",
    icon: ClipboardCheck,
  },
  {
    title: "Reports",
    href: "/admin/reports",
    icon: FileText,
  },
  {
    title: "Maps",
    href: "/admin/maps",
    icon: MapPinned,
  },
];

export default function AdminNavbar() {
  const pathname = usePathname();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  const loadAdmin = () => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setAdmin(JSON.parse(storedUser));
    }
  };

  useEffect(() => {
    loadAdmin();
    window.addEventListener("profile_updated", loadAdmin);
    window.addEventListener("user-updated", loadAdmin);
    return () => {
      window.removeEventListener("profile_updated", loadAdmin);
      window.removeEventListener("user-updated", loadAdmin);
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
        console.error("Error searching approved reports:", err);
      }
    };

    const delayDebounce = setTimeout(fetchSearchResults, 300);
    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[90px] max-w-[1700px] items-center justify-between px-8">
        {/* LEFT */}
        <div className="flex items-center gap-10">
          {/* Logo */}
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-900 text-white shadow-xl">
              <Shield size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-black text-slate-900">
                Civic Admin
              </h1>

              <p className="text-sm text-slate-500">
                Municipality Panel
              </p>
            </div>
          </div>

          {/* MENUS */}
          <nav className="hidden items-center gap-2 xl:flex">
            {menus.map((menu) => {
              const Icon = menu.icon;

              const active = pathname === menu.href;

              return (
                <Link
                  key={menu.href}
                  href={menu.href}
                  className={`flex items-center gap-3 rounded-2xl px-5 py-3 font-semibold transition-all duration-200 ${
                    active
                      ? "bg-slate-900 text-white shadow-lg"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={18} />

                  {menu.title}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-4">
          {/* SEARCH */}
          <div className="relative hidden w-[260px] items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 lg:flex">
            <Search size={18} className="text-slate-400" />

            <input
              type="text"
              placeholder="Search approved reports..."
              value={search}
              onChange={handleSearchChange}
              className="w-full bg-transparent text-sm outline-none text-slate-800"
            />

            {/* SEARCH RESULTS DROPDOWN */}
            {search.length > 0 && (
              <div className="absolute right-0 top-16 w-[320px] rounded-2xl border border-slate-250 bg-white p-3 shadow-2xl animate-in fade-in duration-200">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-455 text-slate-400 px-2 pb-2">
                  Search Results (Approved)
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
                        className="rounded-xl border border-slate-100 p-2.5 transition hover:bg-slate-50 cursor-pointer text-left"
                      >
                        <h3 className="text-xs font-bold text-slate-950 truncate">
                          {report.title}
                        </h3>
                        <p className="mt-0.5 text-[10px] text-slate-500 truncate">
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
            href="/admin/profile"
            className={`flex items-center gap-4 rounded-2xl border px-4 py-3 transition ${
              pathname === "/admin/profile"
                ? "border-slate-900 bg-slate-900 text-white shadow-lg"
                : "border-slate-200 bg-white hover:bg-slate-100 shadow-sm"
            }`}
          >
            {admin?.avatar ? (
              <img
                src={admin.avatar}
                alt={admin.name}
                className="h-11 w-11 rounded-full object-cover shadow-sm"
              />
            ) : (
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full font-bold ${
                  pathname === "/admin/profile"
                    ? "bg-white text-slate-900"
                    : "bg-slate-900 text-white"
                }`}
              >
                {admin?.name?.charAt(0) || "A"}
              </div>
            )}

            <div className="hidden text-left lg:block">
              <h2 className="text-sm font-bold">
                {admin?.name || "Admin Account"}
              </h2>

              <p
                className={`text-xs ${
                  pathname === "/admin/profile"
                    ? "text-slate-300"
                    : "text-slate-500"
                }`}
              >
                {admin?.role === "superadmin" ? "Super Administrator" : "Municipality Admin"}
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* DETAILED MODAL POPUP */}
      {selectedReportId && (
        <ReportDetailModal
          reportId={selectedReportId}
          onClose={() => setSelectedReportId(null)}
        />
      )}
    </header>
  );
}
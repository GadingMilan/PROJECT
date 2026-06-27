"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  UserCog,
} from "lucide-react";

const menus = [
  {
    label: "Dashboard",
    href: "/super-admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Admin Management",
    href: "/super-admin/admin-management",
    icon: UserCog,
  },
  {
    label: "User Management",
    href: "/super-admin/user-management",
    icon: Users,
  },
];

export default function SuperAdminNavbar() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = () => {
      const stored = localStorage.getItem("user");
      if (stored) {
        try {
          setUser(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    };

    loadUser();

    window.addEventListener("user-updated", loadUser);
    window.addEventListener("storage", loadUser);
    return () => {
      window.removeEventListener("user-updated", loadUser);
      window.removeEventListener("storage", loadUser);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[80px] max-w-[1700px] items-center justify-between px-8">
        {/* LEFT */}
        <div className="flex items-center gap-8">
          {/* LOGO */}
          <Link
            href="/super-admin/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xl">
              <ShieldCheck size={20} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                CivicReport
              </h1>

              <p className="text-[11px] font-semibold text-slate-500">
                Super Admin Panel
              </p>
            </div>
          </Link>

          {/* MENU */}
          <nav className="flex items-center gap-2">
            {menus.map((menu) => {
              const Icon = menu.icon;

              const active = pathname === menu.href;

              return (
                <Link
                  key={menu.href}
                  href={menu.href}
                  className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-semibold transition-all duration-300 ${
                    active
                      ? "bg-slate-900 text-white shadow-md"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon size={16} />

                  {menu.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* PROFILE */}
        <Link
          href="/super-admin/profile"
          className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm transition hover:shadow-md"
        >
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt="Avatar"
              className="h-10 w-10 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-black text-white">
              {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
            </div>
          )}

          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {user?.name || "Super Admin"}
            </h2>

            <p className="text-[11px] text-slate-500">
              Full Platform Access
            </p>
          </div>
        </Link>
      </div>
    </header>
  );
}
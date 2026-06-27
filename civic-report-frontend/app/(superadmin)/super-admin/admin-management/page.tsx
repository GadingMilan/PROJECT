// app/(superadmin)/super-admin/admin-management/page.tsx

"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const fetchAdmins = async (query = "") => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/superadmin/admins?search=${encodeURIComponent(query)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setAdmins(data);
      }
    } catch (e) {
      console.error("Error fetching admins:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchAdmins(search);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name || !email || !password) {
      setError("All fields are required");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/superadmin/admins", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to create admin");
      }
      setIsModalOpen(false);
      setName("");
      setEmail("");
      setPassword("");
      fetchAdmins(search);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleRemoveAdmin = async (id: number) => {
    if (!confirm("Are you sure you want to remove this administrator?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/superadmin/admins/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        fetchAdmins(search);
      } else {
        const data = await res.json();
        alert(data.message || "Failed to remove admin");
      }
    } catch (e) {
      console.error("Error removing admin:", e);
    }
  };

  const handlePermissions = (adminName: string) => {
    alert(`Administrator ${adminName} has full staff and moderation access. Custom role assignment is managed by the system policy.`);
  };

  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
            Staff Control
          </p>

          <h1 className="mt-2 text-3xl font-black text-slate-900">
            Admin Management
          </h1>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
            Manage municipality administrators, permissions,
            moderation access, and workforce accounts.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-slate-800 self-start xl:self-auto"
        >
          <Plus size={16} />
          Add New Admin
        </button>
      </div>

      {/* SEARCH */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
          <Search size={16} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search administrators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-xs text-slate-850"
          />
        </div>
      </div>

      {/* ADMIN LIST */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : admins.length === 0 ? (
          <div className="text-center py-8 rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs text-slate-500 font-medium">No administrators found.</p>
          </div>
        ) : (
          admins.map((admin) => (
            <div
              key={admin.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-lg font-black text-white shadow-md">
                  {admin.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <h2 className="text-lg font-black text-slate-900 leading-tight">
                    {admin.name}
                  </h2>

                  <p className="text-xs text-slate-500 mt-0.5">
                    {admin.email}
                  </p>

                  <div className="mt-2 flex items-center gap-2">
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700">
                      {admin.role.charAt(0).toUpperCase() + admin.role.slice(1)}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        admin.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {admin.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handlePermissions(admin.name)}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <ShieldCheck size={14} />
                  Permissions
                </button>

                <button
                  onClick={() => handleRemoveAdmin(admin.id)}
                  className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 size={14} />
                  Remove
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* POPUP MODAL: ADD NEW ADMIN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setIsModalOpen(false)}
          />

          {/* FORM CONTAINER */}
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={16} />
            </button>

            <div>
              <h2 className="text-xl font-black text-slate-900">Add New Admin</h2>
              <p className="mt-1 text-xs text-slate-500">
                Create a new administrator account with staff permissions.
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Jonathan Admin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="e.g. admin@civic.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Enter secure password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white transition-all text-slate-800"
                  required
                />
              </div>

              <div className="mt-6 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-650 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-slate-800 transition"
                >
                  Save Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
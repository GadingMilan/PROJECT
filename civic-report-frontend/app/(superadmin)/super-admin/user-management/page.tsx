// app/(superadmin)/super-admin/user-management/page.tsx

"use client";

import { useState, useEffect } from "react";
import {
  Ban,
  Search,
  Trash2,
  User,
  X,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

export default function UserManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<any>(null); // State for profile modal

  const fetchUsers = async (query = "") => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/superadmin/users?search=${encodeURIComponent(query)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error("Error fetching users:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchUsers(search);
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleBanToggle = async (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === "Banned" ? "Active" : "Banned";
    const confirmMessage = currentStatus === "Banned"
      ? "Are you sure you want to unban this citizen? They will be able to log in again."
      : "Are you sure you want to ban this citizen? Banned accounts are blocked from logging in.";
    
    if (!confirm(confirmMessage)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/superadmin/users/${userId}/ban`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchUsers(search);
        if (selectedUser && selectedUser.id === userId) {
          setSelectedUser({ ...selectedUser, status: newStatus });
        }
      } else {
        const data = await res.json();
        alert(data.message || "Failed to update user status");
      }
    } catch (e) {
      console.error("Error toggling ban:", e);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Are you sure you want to permanently delete this citizen account? This action cannot be undone.")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/superadmin/users/${userId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        fetchUsers(search);
        setSelectedUser(null);
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete user");
      }
    } catch (e) {
      console.error("Error deleting user:", e);
    }
  };

  return (
    <section className="mx-auto max-w-7xl">
      {/* HEADER */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-500">
          User Monitoring
        </p>

        <h1 className="mt-2 text-3xl font-black text-slate-900">
          User Management
        </h1>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
          Manage citizen accounts, moderation status,
          restrictions, and platform access.
        </p>
      </div>

      {/* SEARCH */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
          <Search size={16} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search users by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-xs text-slate-800"
          />
        </div>
      </div>

      {/* USERS LIST */}
      <div className="mt-6 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="h-6 w-6 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-8 rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-xs text-slate-500 font-medium">No citizens found.</p>
          </div>
        ) : (
          users.map((user) => {
            const isBanned = user.status === "Banned";

            return (
              <div
                key={user.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:flex-row xl:items-center xl:justify-between"
              >
                <div className="flex items-center gap-4">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="h-12 w-12 rounded-xl object-cover shadow-md border border-slate-200"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-lg font-black text-white shadow-md">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div>
                    <h2 className="text-lg font-black text-slate-900 leading-tight">
                      {user.name}
                    </h2>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {user.email}
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        user.status === "Active"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {user.status}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* BAN / UNBAN TOGGLE */}
                  <button
                    onClick={() => handleBanToggle(user.id, user.status)}
                    className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white shadow-md transition ${
                      isBanned
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-yellow-500 hover:bg-yellow-600"
                    }`}
                  >
                    <Ban size={14} />
                    {isBanned ? "Unban" : "Ban"}
                  </button>

                  {/* VIEW PROFILE */}
                  <button
                    onClick={() => setSelectedUser(user)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <User size={14} />
                    View Profile
                  </button>

                  {/* DELETE: ONLY IF BANNED */}
                  <button
                    onClick={() => handleDeleteUser(user.id)}
                    disabled={!isBanned}
                    className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      isBanned
                        ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
                        : "border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed opacity-50"
                    }`}
                    title={isBanned ? "Delete account" : "You must ban the user first before deleting"}
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* POPUP MODAL: CITIZEN PROFILE DETAIL */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          {/* BACKDROP */}
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setSelectedUser(null)}
          />

          {/* DETAIL CONTAINER */}
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={16} />
            </button>

            {/* AVATAR AND HEADER */}
            <div className="flex flex-col items-center border-b border-slate-100 pb-4 text-center">
              {selectedUser.avatar ? (
                <img
                  src={selectedUser.avatar}
                  alt={selectedUser.name}
                  className="h-20 w-20 rounded-full object-cover shadow-md border border-slate-200"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-2xl font-black text-white shadow-md">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
              )}

              <h2 className="mt-3 text-xl font-black text-slate-900">
                {selectedUser.name}
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                Citizen Account
              </p>

              <div className="mt-2.5 flex gap-2">
                <span
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    selectedUser.status === "Active"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {selectedUser.status === "Active" ? (
                    <ShieldCheck size={12} />
                  ) : (
                    <ShieldAlert size={12} />
                  )}
                  {selectedUser.status}
                </span>
              </div>
            </div>

            {/* DETAILS */}
            <div className="mt-4 space-y-2 text-xs">
              <div className="grid grid-cols-[100px_1fr] gap-3 py-1.5 border-b border-slate-50">
                <span className="font-bold text-slate-500">Email</span>
                <span className="text-slate-800 break-all">{selectedUser.email}</span>
              </div>

              <div className="grid grid-cols-[100px_1fr] gap-3 py-1.5 border-b border-slate-50">
                <span className="font-bold text-slate-500">NIK</span>
                <span className="text-slate-800">{selectedUser.nik || "Not configured"}</span>
              </div>

              <div className="grid grid-cols-[100px_1fr] gap-3 py-1.5 border-b border-slate-50">
                <span className="font-bold text-slate-500">Phone</span>
                <span className="text-slate-800">{selectedUser.phone || "Not configured"}</span>
              </div>

              <div className="grid grid-cols-[100px_1fr] gap-3 py-1.5 border-b border-slate-50">
                <span className="font-bold text-slate-500">Address</span>
                <span className="text-slate-800">{selectedUser.address || "Not configured"}</span>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="mt-6 flex justify-end gap-2.5">
              {selectedUser.status === "Banned" && (
                <button
                  onClick={() => {
                    handleDeleteUser(selectedUser.id);
                  }}
                  className="mr-auto flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-650 hover:bg-red-100 transition"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => {
                  handleBanToggle(selectedUser.id, selectedUser.status);
                }}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition ${
                  selectedUser.status === "Banned"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-yellow-500 hover:bg-yellow-600"
                }`}
              >
                <Ban size={14} />
                {selectedUser.status === "Banned" ? "Unban" : "Ban"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
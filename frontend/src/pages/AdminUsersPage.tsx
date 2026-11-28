import React, { useEffect, useState } from "react";
import { adminApi } from "../services/api";
import { User, UserRole } from "../types";
import { Users, Search, Shield, CheckCircle, XCircle, ArrowRight, Filter } from "lucide-react";

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const fetchUsers = () => {
    setLoading(true);
    const params: any = {};
    if (search) params.search = search;
    if (roleFilter) params.role = roleFilter;

    adminApi
      .getUsers(params)
      .then((res) => {
        setUsers(res.data.users || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleToggleActive = async (userToUpdate: User) => {
    try {
      await adminApi.updateUser(userToUpdate.id, {
        isActive: !userToUpdate.isActive,
      });
      setActionMsg(`User ${userToUpdate.fullName} status updated.`);
      fetchUsers();
    } catch (err: any) {
      alert("Failed to update user.");
    }
  };

  const handleChangeRole = async (userToUpdate: User, newRole: string) => {
    try {
      await adminApi.updateUser(userToUpdate.id, {
        role: newRole,
      });
      setActionMsg(`User ${userToUpdate.fullName} role updated to ${newRole}.`);
      fetchUsers();
    } catch (err: any) {
      alert("Failed to update role.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            System User Management & Access Control
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage system permissions, registrar accounts, and decentralized wallet bindings.
          </p>
        </div>
      </div>

      {actionMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between">
          <span>{actionMsg}</span>
          <button onClick={() => setActionMsg(null)} className="font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Search and Filters */}
      <div className="civic-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchUsers()}
            placeholder="Search by name, email, or wallet address..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium"
          >
            <option value="">All Roles</option>
            <option value={UserRole.ADMIN}>Admin</option>
            <option value={UserRole.REGISTRAR}>Registrar</option>
            <option value={UserRole.LANDOWNER}>Landowner</option>
            <option value={UserRole.BUYER}>Buyer</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="civic-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading user accounts...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">User</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold">Ethereum Wallet</th>
                  <th className="px-6 py-3 font-semibold">Jurisdiction</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">{u.fullName}</div>
                      <div className="text-[11px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-6 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleChangeRole(u, e.target.value)}
                        className="px-2 py-1 rounded border border-slate-200 text-xs font-semibold bg-white"
                      >
                        <option value={UserRole.LANDOWNER}>LANDOWNER</option>
                        <option value={UserRole.BUYER}>BUYER</option>
                        <option value={UserRole.REGISTRAR}>REGISTRAR</option>
                        <option value={UserRole.ADMIN}>ADMIN</option>
                      </select>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[11px] text-slate-600 truncate max-w-[150px]">
                      {u.walletAddress || "Generating..."}
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{u.jurisdiction || "Karnataka"}</td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-rose-50 text-rose-700 border border-rose-200"
                        }`}
                      >
                        {u.isActive ? "ACTIVE" : "SUSPENDED"}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => handleToggleActive(u)}
                        className={`px-2.5 py-1 rounded text-xs font-semibold border ${
                          u.isActive
                            ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                            : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                        }`}
                      >
                        {u.isActive ? "Suspend" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

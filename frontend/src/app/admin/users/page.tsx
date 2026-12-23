"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { User } from "@/lib/types";

const ROLE_BADGE: Record<string, string> = {
  admin: "bg-danger text-white",
  user: "bg-primary text-white",
};

const STATUS_BADGE: Record<string, string> = {
  active: "bg-success text-white",
  inactive: "bg-secondary text-white",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    api.users
      .list(roleFilter ? { role: roleFilter } : {})
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Gagal memuat pengguna"),
      )
      .finally(() => setLoading(false));
  }, [roleFilter]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) load();
    });
    return () => {
      active = false;
    };
  }, [load]);

  async function toggleStatus(u: User) {
    const newStatus = u.status === "active" ? "inactive" : "active";
    setActionId(u.id);
    try {
      await api.users.update(u.id, { status: newStatus });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah status");
    } finally {
      setActionId(null);
    }
  }

  async function promoteToAdmin(u: User) {
    if (!confirm(`Jadikan ${u.full_name || u.email} sebagai admin?`)) return;
    setActionId(u.id);
    try {
      await api.users.update(u.id, { role: "admin" });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah role");
    } finally {
      setActionId(null);
    }
  }

  async function demoteToUser(u: User) {
    if (!confirm(`Turunkan ${u.full_name || u.email} ke role user?`)) return;
    setActionId(u.id);
    try {
      await api.users.update(u.id, { role: "user" });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengubah role");
    } finally {
      setActionId(null);
    }
  }

  async function deleteUser(u: User) {
    if (
      !confirm(
        `Hapus akun ${u.full_name || u.email}? Tindakan ini tidak bisa dibatalkan.`,
      )
    )
      return;
    setActionId(u.id);
    try {
      await api.users.remove(u.id);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus pengguna");
    } finally {
      setActionId(null);
    }
  }

  return (
    <>
      <h1 className="section-title">Kelola Pengguna</h1>

      {/* Filter role */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        {[
          ["", "Semua"],
          ["user", "User"],
          ["admin", "Admin"],
        ].map(([val, label]) => (
          <button
            key={val || "all"}
            type="button"
            className={`btn btn-sm rounded-pill px-3 ${
              roleFilter === val ? "btn-primary" : "btn-outline-secondary"
            }`}
            onClick={() => setRoleFilter(val)}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary rounded-pill px-3 ms-auto"
          onClick={load}
        >
          <i className="bi bi-arrow-clockwise" /> Refresh
        </button>
      </div>

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError("")}
          />
        </div>
      )}

      {loading ? (
        <div className="loading-block"><div className="spinner-ring" /><span>Memuat pengguna...</span></div>
      ) : users.length === 0 ? (
        <div className="admin-card">
          <div className="empty-state">
            <div className="empty-state-icon"><i className="bi bi-people" /></div>
            <div className="empty-state-title">Belum Ada Pengguna</div>
            <div className="empty-state-sub">Belum ada pengguna yang terdaftar.</div>
          </div>
        </div>
      ) : (
        <div className="table-responsive admin-card p-0">
          <table className="table table-sm table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Universitas</th>
                <th>Role</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="fw-semibold" style={{ fontSize: "0.85rem" }}>
                    {u.full_name || u.name || "—"}
                  </td>
                  <td style={{ fontSize: "0.82rem" }}>{u.email}</td>
                  <td style={{ fontSize: "0.82rem" }}>{u.university || "—"}</td>
                  <td>
                    <span
                      className={`badge ${ROLE_BADGE[u.role ?? "user"] ?? "bg-secondary"}`}
                      style={{ fontSize: "0.72rem" }}
                    >
                      {u.role ?? "user"}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge ${STATUS_BADGE[u.status ?? "active"] ?? "bg-secondary"}`}
                      style={{ fontSize: "0.72rem" }}
                    >
                      {u.status ?? "active"}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex gap-1 flex-wrap">
                      {/* Toggle aktif/nonaktif */}
                      <button
                        type="button"
                        className={`btn btn-sm py-0 px-2 ${
                          u.status === "inactive"
                            ? "btn-outline-success"
                            : "btn-outline-warning"
                        }`}
                        style={{ fontSize: "0.75rem" }}
                        disabled={actionId === u.id}
                        title={
                          u.status === "inactive"
                            ? "Aktifkan akun"
                            : "Nonaktifkan akun"
                        }
                        onClick={() => toggleStatus(u)}
                      >
                        {actionId === u.id
                          ? "..."
                          : u.status === "inactive"
                            ? "Aktifkan"
                            : "Nonaktifkan"}
                      </button>

                      {/* Ubah role */}
                      {u.role !== "admin" ? (
                        <button
                          type="button"
                          className="btn btn-outline-primary btn-sm py-0 px-2"
                          style={{ fontSize: "0.75rem" }}
                          disabled={actionId === u.id}
                          title="Jadikan admin"
                          onClick={() => promoteToAdmin(u)}
                        >
                          Jadikan Admin
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm py-0 px-2"
                          style={{ fontSize: "0.75rem" }}
                          disabled={actionId === u.id}
                          title="Turunkan ke user"
                          onClick={() => demoteToUser(u)}
                        >
                          Jadikan User
                        </button>
                      )}

                      {/* Hapus */}
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm py-0 px-2"
                        style={{ fontSize: "0.75rem" }}
                        disabled={actionId === u.id}
                        title="Hapus akun"
                        onClick={() => deleteUser(u)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

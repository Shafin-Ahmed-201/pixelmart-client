"use client";

// Users — admin can change role/status or delete (server protects the last admin).
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiPatch, apiDelete, errorMessage } from "@/lib/api";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Confirmation dialog state for block/unblock and delete.
  const [deleting, setDeleting] = useState<UserRow | null>(null);
  const [statusChange, setStatusChange] = useState<{ user: UserRow; next: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ users: UserRow[]; totalPages: number }>(`/api/users?page=${page}&limit=10`)
      .then((d) => {
        if (!alive) return;
        setUsers(d.users);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, reload]);

  async function patch(id: string, body: { role?: string; status?: string }) {
    try {
      await apiPatch(`/api/users/${id}`, body);
      toast.success(
        body.role ? `Role changed to ${body.role}` : body.status === "blocked" ? "User blocked" : "User unblocked"
      );
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e)); // e.g. "Cannot demote the last active admin"
    }
  }

  async function deleteUser() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiDelete(`/api/users/${deleting.id}`);
      toast.success("User deleted");
      setDeleting(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Block / unblock asks first — the select only changes after you confirm.
  async function confirmStatusChange() {
    if (!statusChange) return;
    setBusy(true);
    try {
      await apiPatch(`/api/users/${statusChange.user.id}`, { status: statusChange.next });
      toast.success(statusChange.next === "blocked" ? "User blocked" : "User unblocked");
      setStatusChange(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e)); // e.g. "Cannot block the last active admin"
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
  // `null` means "still fetching" — never flash the empty state before the first response.
  if (users === null) return <TableSkeleton rows={6} columns={6} />;
  if (users.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No users found.</p>;

  const blocking = statusChange?.next === "blocked";
  const targetName = statusChange?.user.name ?? "";

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Users</h1>
        <p className="mt-1 text-sm text-body">Role &amp; access control for every account.</p>
      </div>
      <TableWrap>
        <thead>
          <tr><Th>Name</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Joined</Th><Th>Actions</Th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <Td className="font-semibold text-ink">{u.name}</Td>
              <Td className="font-mono text-xs">{u.email}</Td>
              <Td>
                <select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  onChange={(e) => patch(u.id, { role: e.target.value })}
                  className="h-9 rounded-md border border-line bg-card px-2 text-sm text-ink"
                >
                  <option value="buyer">buyer</option>
                  <option value="seller">seller</option>
                  <option value="admin">admin</option>
                </select>
              </Td>
              <Td>
                <select
                  aria-label={`Status for ${u.name}`}
                  value={u.status}
                  onChange={(e) => setStatusChange({ user: u, next: e.target.value })}
                  className="h-9 rounded-md border border-line bg-card px-2 text-sm text-ink"
                >
                  <option value="active">active</option>
                  <option value="blocked">blocked</option>
                </select>
              </Td>
              <Td><StatusBadge status={u.status} /> <span className="ml-1 font-mono text-xs text-body">{new Date(u.createdAt).toLocaleDateString()}</span></Td>
              <Td>
                <Button variant="destructive" size="sm" onClick={() => setDeleting(u)}>Delete</Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />

      {/* Block / unblock confirmation */}
      <ConfirmModal
        isOpen={statusChange !== null}
        title={blocking ? `Block ${targetName}?` : `Unblock ${targetName}?`}
        message={
          blocking
            ? "Their account will be blocked and they will lose access to PixelMart until you unblock it."
            : `${targetName} will be able to use PixelMart again.`
        }
        confirmText={blocking ? "Block user" : "Unblock user"}
        variant={blocking ? "danger" : "default"}
        isLoading={busy}
        onConfirm={() => void confirmStatusChange()}
        onCancel={() => setStatusChange(null)}
      />

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={deleting !== null}
        title="Delete this user permanently?"
        message={`${deleting?.name ?? ""} (${deleting?.email ?? ""}) and their account data will be removed. This cannot be undone.`}
        confirmText="Delete user"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void deleteUser()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}

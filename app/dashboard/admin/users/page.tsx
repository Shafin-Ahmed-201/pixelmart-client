"use client";

// Users — admin can change role/status or delete (server protects the last admin).
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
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
  const [users, setUsers] = useState<UserRow[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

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

  async function remove(id: string) {
    if (!confirm("Delete this user permanently?")) return;
    try {
      await apiDelete(`/api/users/${id}`);
      toast.success("User deleted");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
  if (users.length === 0) return <p className="text-muted-foreground">No users found.</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Users</h1>
      <TableWrap>
        <thead className="bg-muted/50">
          <tr><Th>Name</Th><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Joined</Th><Th>Actions</Th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-t">
              <Td className="font-medium">{u.name}</Td>
              <Td>{u.email}</Td>
              <Td>
                <select
                  aria-label={`Role for ${u.name}`}
                  value={u.role}
                  onChange={(e) => patch(u.id, { role: e.target.value })}
                  className="h-8 rounded-md border bg-background px-2 text-sm"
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
                  onChange={(e) => patch(u.id, { status: e.target.value })}
                  className="h-8 rounded-md border bg-background px-2 text-sm"
                >
                  <option value="active">active</option>
                  <option value="blocked">blocked</option>
                </select>
              </Td>
              <Td><StatusBadge status={u.status} /> <span className="ml-1 text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</span></Td>
              <Td>
                <Button variant="destructive" size="sm" onClick={() => remove(u.id)}>Delete</Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}

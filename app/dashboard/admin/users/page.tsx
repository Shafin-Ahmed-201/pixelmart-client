// Users — admin can change role/status or delete (server protects the last admin).
//
// Server Component: the heading is static, so it ships in the HTML; only the
// moderation table (fetch, selects, dialogs) stays a client widget below.
import AdminUsers from "@/components/dashboard/admin-users";

export default function AdminUsersPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Users</h1>
        <p className="mt-1 text-sm text-body">Role &amp; access control for every account.</p>
      </div>
      <AdminUsers />
    </div>
  );
}

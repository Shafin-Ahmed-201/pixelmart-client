// Orders — admin view only. Status cannot be changed manually (Stripe verifies payments).
// Server Component: the heading row shares its state with the table's status filter,
// so the whole panel stays one client widget.
import AdminOrders from "@/components/dashboard/admin-orders";

export default function AdminOrdersPage() {
  return <AdminOrders />;
}

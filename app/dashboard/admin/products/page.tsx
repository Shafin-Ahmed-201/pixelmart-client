// Products — moderate: approve / reject (reason required) / feature / delete.
// Server Component: the heading row shares its state with the table's status filter,
// so the whole panel stays one client widget.
import AdminProducts from "@/components/dashboard/admin-products";

export default function AdminProductsPage() {
  return <AdminProducts />;
}

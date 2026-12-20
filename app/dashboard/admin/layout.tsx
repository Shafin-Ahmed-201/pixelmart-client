import DashboardLayout from "@/components/dashboard-layout";
import { LayoutDashboard, Users, Store, Package, ShoppingCart, CreditCard, Tag, Star, User } from "lucide-react";

const links = [
  { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/dashboard/admin/users", label: "Users", icon: <Users className="h-4 w-4" /> },
  { href: "/dashboard/admin/sellers", label: "Sellers", icon: <Store className="h-4 w-4" /> },
  { href: "/dashboard/admin/products", label: "Products", icon: <Package className="h-4 w-4" /> },
  { href: "/dashboard/admin/orders", label: "Orders", icon: <ShoppingCart className="h-4 w-4" /> },
  { href: "/dashboard/admin/payments", label: "Payments", icon: <CreditCard className="h-4 w-4" /> },
  { href: "/dashboard/admin/coupons", label: "Coupons", icon: <Tag className="h-4 w-4" /> },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: <Star className="h-4 w-4" /> },
  { href: "/dashboard/admin/profile", label: "Profile", icon: <User className="h-4 w-4" /> },
];

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout role="admin" links={links} title="Admin dashboard">
      {children}
    </DashboardLayout>
  );
}

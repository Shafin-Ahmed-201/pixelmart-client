import DashboardLayout from "@/components/dashboard-layout";
import { LayoutDashboard, Package, Plus, ShoppingCart, Wallet, Star, User } from "lucide-react";

const links = [
  { href: "/dashboard/seller", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/dashboard/seller/products/new", label: "Add product", icon: <Plus className="h-4 w-4" /> },
  { href: "/dashboard/seller/products", label: "My products", icon: <Package className="h-4 w-4" /> },
  { href: "/dashboard/seller/sales", label: "Sales", icon: <ShoppingCart className="h-4 w-4" /> },
  { href: "/dashboard/seller/earnings", label: "Earnings", icon: <Wallet className="h-4 w-4" /> },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: <Star className="h-4 w-4" /> },
  { href: "/dashboard/seller/profile", label: "Profile", icon: <User className="h-4 w-4" /> },
];

export default function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout role="seller" links={links} title="Seller dashboard">
      {children}
    </DashboardLayout>
  );
}

import DashboardLayout from "@/components/dashboard-layout";
import { LayoutDashboard, Package, Heart, Star, User } from "lucide-react";

const links = [
  { href: "/dashboard/buyer", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: "/dashboard/buyer/orders", label: "Purchases", icon: <Package className="h-4 w-4" /> },
  { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: <Heart className="h-4 w-4" /> },
  { href: "/dashboard/buyer/reviews", label: "Reviews", icon: <Star className="h-4 w-4" /> },
  { href: "/dashboard/buyer/profile", label: "Profile", icon: <User className="h-4 w-4" /> },
];

export default function BuyerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardLayout role="buyer" links={links} title="Buyer dashboard">
      {children}
    </DashboardLayout>
  );
}

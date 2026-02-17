import { Link, useLocation } from "wouter";
import { LayoutGrid, Package, History, ShoppingCart, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "POS", icon: LayoutGrid },
    { href: "/products", label: "Inventory", icon: Package },
    { href: "/purchasing", label: "Purchasing", icon: Truck },
    { href: "/orders", label: "Orders", icon: History },
  ];

  return (
    <div className="w-64 border-r bg-card flex flex-col h-full sticky top-0">
      <div className="p-6 border-b flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <ShoppingCart className="w-5 h-5 text-primary-foreground" />
        </div>
        <h1 className="font-display font-bold text-xl tracking-tight">SwiftPOS</h1>
      </div>

      <nav className="p-4 space-y-1 flex-1">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          return (
            <Link key={link.href} href={link.href} className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}>
                <Icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground")} />
                {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
          <p className="text-xs font-medium opacity-80">Support</p>
          <p className="text-sm font-semibold mt-1">Need Help?</p>
          <p className="text-xs mt-2 opacity-80">Contact admin support for assistance.</p>
        </div>
      </div>
    </div>
  );
}

import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  PieChart,
  Banknote,
  PiggyBank,
  Receipt,
  Bell,
  Settings,
  Menu,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const sidebarItems = [
  { name: "ড্যাশবোর্ড", icon: LayoutDashboard, href: "/" },
  { name: "সদস্য ব্যবস্থাপনা", icon: Users, href: "/members" },
  { name: "শেয়ার ব্যবস্থাপনা", icon: PieChart, href: "/shares" },
  { name: "ঋণ ব্যবস্থাপনা", icon: Banknote, href: "/loans" },
  { name: "সঞ্চয় ও আমানত", icon: PiggyBank, href: "/savings" },
  { name: "হিসাব ও লেনদেন", icon: Receipt, href: "/transactions" },
  { name: "নোটিশ বোর্ড", icon: Bell, href: "/notices" },
  { name: "সেটিংস", icon: Settings, href: "/settings" },
];

export function Sidebar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card border-r border-border/50 shadow-sm">
      <div className="p-6 border-b border-border/50">
        <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
            <Banknote className="h-5 w-5" />
          </div>
          ফ্রেন্ডস ড্রিম সমবায়
        </h1>
        <p className="text-xs text-muted-foreground mt-2 pl-10">
          সমবায় ব্যবস্থাপনা সিস্টেম
        </p>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {sidebarItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer select-none",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
                )}
                onClick={() => setOpen(false)}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5",
                    isActive
                      ? "text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                />
                {item.name}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-6 border-t border-border/50">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
            A
          </div>
          <div>
            <p className="text-sm font-medium">অ্যাডমিন</p>
            <p className="text-xs text-muted-foreground">সুপার অ্যাডমিন</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 h-screen sticky top-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <div className="lg:hidden p-4 flex items-center justify-between bg-card border-b shadow-sm">
        <div className="flex items-center gap-2 font-bold text-primary text-xl">
          <Banknote className="h-6 w-6" /> ই-সমবায়
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80">
            <SidebarContent />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Upload, Files, Settings, Menu, LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { createClient } from "@/lib/supabase-client";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/files", label: "Files", icon: Files },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{
    email?: string;
    user_metadata?: { name?: string; avatar_url?: string };
  } | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  const initials = user?.user_metadata?.name
    ? user.user_metadata.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || "U";

  const isPublicPage = pathname === "/" || pathname.startsWith("/f/") || pathname === "/login" || pathname === "/signup";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-12 max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-3">
          {!isPublicPage && (
            <Sheet>
              <SheetTrigger className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-accent md:hidden">
                <Menu className="h-4 w-4" />
              </SheetTrigger>
              <SheetContent side="left" className="w-56 bg-background border-border">
                <div className="mt-6 flex flex-col gap-1">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <Button variant={pathname === item.href ? "secondary" : "ghost"} className="w-full justify-start gap-2 text-sm">
                        <item.icon className="h-3.5 w-3.5" />
                        {item.label}
                      </Button>
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          )}
          <Link href="/" className="text-sm font-semibold tracking-tight">
            File<span className="text-primary">Drop</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {user && !isPublicPage ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex h-7 w-7 items-center justify-center rounded-full ring-1 ring-border hover:ring-primary/30 transition-all">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={user.user_metadata?.avatar_url} alt="" />
                  <AvatarFallback className="bg-primary/10 text-[10px] font-medium text-primary">{initials}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">{user.user_metadata?.name || "User"}</p>
                  <p className="text-xs text-muted-foreground">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <Link href="/dashboard"><DropdownMenuItem className="cursor-pointer text-sm"><LayoutDashboard className="mr-2 h-3.5 w-3.5" />Dashboard</DropdownMenuItem></Link>
                <Link href="/settings"><DropdownMenuItem className="cursor-pointer text-sm"><Settings className="mr-2 h-3.5 w-3.5" />Settings</DropdownMenuItem></Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-sm text-destructive"><LogOut className="mr-2 h-3.5 w-3.5" />Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link href="/login"><Button variant="ghost" size="sm" className="text-xs">Log in</Button></Link>
              <Link href="/signup"><Button size="sm" className="rounded-full text-xs">Sign up</Button></Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

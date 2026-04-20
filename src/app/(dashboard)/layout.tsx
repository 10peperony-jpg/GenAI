"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { NeonSpinner } from "@/components/galactic/NeonSpinner";
import { Starfield } from "@/components/galactic/Starfield";
import { MessageSquare, Image as ImageIcon, HardDrive, Settings, LogOut, Hexagon } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      if (u) {
        setUser(u);
      } else {
        router.push("/login");
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-galactic-space flex items-center justify-center">
        <NeonSpinner size="lg" />
      </div>
    );
  }

  const navItems = [
    { label: "AI Chat", icon: MessageSquare, href: "/dashboard/chat" },
    { label: "Image Generation", icon: ImageIcon, href: "/dashboard/imagegen" },
    { label: "Storage", icon: HardDrive, href: "/dashboard/storage" },
    { label: "Settings", icon: Settings, href: "/dashboard/settings" },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-galactic-space">
        <Starfield />
        
        {/* Futuristic Sidebar */}
        <Sidebar className="border-r border-galactic-cyan/10 bg-galactic-space/80 backdrop-blur-xl">
          <SidebarHeader className="p-6">
            <Link href="/" className="flex items-center gap-3 font-headline text-xl text-white group">
              <Hexagon className="w-8 h-8 text-galactic-cyan group-hover:rotate-90 transition-transform duration-500 fill-galactic-cyan/20" />
              <span className="neon-text-cyan tracking-wider">GenAI</span>
            </Link>
          </SidebarHeader>
          <SidebarContent className="px-3">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={pathname === item.href}
                    className={`h-12 transition-all duration-300 rounded-lg mb-2 font-headline uppercase tracking-widest text-xs
                      ${pathname === item.href 
                        ? "bg-galactic-cyan text-galactic-space neon-border-cyan shadow-lg shadow-galactic-cyan/20" 
                        : "text-white/60 hover:text-galactic-cyan hover:bg-galactic-cyan/5"
                      }`}
                  >
                    <Link href={item.href}>
                      <item.icon className={`w-5 h-5 mr-3 ${pathname === item.href ? 'text-galactic-space' : 'text-galactic-cyan/70'}`} />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="p-6">
            <Button 
              variant="ghost" 
              onClick={() => signOut(auth)}
              className="w-full justify-start text-galactic-magenta hover:text-white hover:bg-galactic-magenta/10 font-headline uppercase text-xs tracking-widest h-12"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Sign Out
            </Button>
          </SidebarFooter>
        </Sidebar>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
          <header className="h-16 border-b border-galactic-cyan/10 flex items-center justify-between px-6 bg-galactic-space/50 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-galactic-cyan" />
              <h2 className="font-headline text-xs tracking-widest text-galactic-cyan/60 uppercase">
                {navItems.find(i => i.href === pathname)?.label || "Dashboard"}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <span className="font-headline text-[10px] text-white tracking-widest uppercase">{user?.displayName}</span>
                <span className="font-body text-[10px] text-white/40">{user?.email}</span>
              </div>
              <Avatar className="h-9 w-9 border border-galactic-cyan/30 ring-2 ring-galactic-cyan/10 shadow-lg shadow-galactic-cyan/20">
                <AvatarImage src={user?.photoURL || ""} />
                <AvatarFallback className="bg-galactic-cyan/20 text-galactic-cyan font-headline">
                  {user?.displayName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
            {children}
          </div>

          {/* Mobile Tab Bar (Hidden on Desktop) */}
          <div className="md:hidden h-16 border-t border-galactic-cyan/10 bg-galactic-space/90 backdrop-blur-xl flex items-center justify-around px-2">
            {navItems.map((item) => (
              <Link 
                key={item.href} 
                href={item.href} 
                className={`flex flex-col items-center gap-1 ${pathname === item.href ? 'text-galactic-cyan' : 'text-white/40'}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[8px] font-headline tracking-tighter uppercase">{item.label.split(' ')[0]}</span>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}

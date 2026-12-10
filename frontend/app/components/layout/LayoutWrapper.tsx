"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import MobileNav from "./MobileNav";

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  if (isLanding) {
    return (
      <div className="min-h-screen flex flex-col bg-[#faf9f6] text-[#18181b]">
        <main className="flex-1">{children}</main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#faf9f6] text-[#18181b]">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <div className="flex-1 flex flex-col min-w-0 md:pl-20 lg:pl-56">
        <TopBar />
        <main className="flex-1 min-w-0 pt-20 pb-24 md:pb-10 px-4 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <MobileNav />
    </div>
  );
}

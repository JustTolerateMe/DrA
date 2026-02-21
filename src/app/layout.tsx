'use client';

import React, { useState, useEffect } from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Sidebar } from "@/components/Sidebar";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('dra-sidebar-collapsed') === 'true';
    setIsCollapsed(saved);

    const handleToggle = (e: any) => {
      setIsCollapsed(e.detail);
    };

    window.addEventListener('sidebar-toggle', handleToggle);
    return () => window.removeEventListener('sidebar-toggle', handleToggle);
  }, []);

  return (
    <html lang="en">
      <body className={cn(inter.className, "antialiased")}>
        <ThemeProvider>
          <div className="flex">
            <Sidebar />
            <main className={cn(
              "flex-1 min-h-screen transition-all duration-300",
              isCollapsed ? "ml-20" : "ml-64"
            )}>
              {children}
            </main>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ExamTrack",
  description: "Enterprise Exam Preparation Platform",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import { getSession } from "@/lib/auth";
import User from "@/models/User";
import dbConnect from "@/lib/mongodb";

import { ThemeProvider } from "@/components/ThemeProvider";
import { AOSInit } from "@/components/AOSInit";
import NetworkStatus from "@/components/NetworkStatus";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let user = null;
  let disabledNavItems: string[] = [];

  const session = await getSession();
  if (session?.userId) {
    try {
      await dbConnect();
      user = await User.findById(session.userId).lean();
      if (user?.role === 'student') {
        let faculty = null;
        if (user.assignedFacultyId) {
          faculty = await User.findById(user.assignedFacultyId).lean();
        } else if (user.section) {
          faculty = await User.findOne({ 
            role: 'faculty', 
            sectionsTaught: user.section 
          }).lean();
        }
        
        if (faculty?.disabledStudentNavItems) {
          disabledNavItems = faculty.disabledStudentNavItems;
        }
      }
    } catch (err) {
      console.error("[RootLayout] Failed to load session user:", err);
      user = null;
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AOSInit />
        <NetworkStatus />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <DashboardLayout 
            user={user ? { name: user.name, email: user.email, section: user.section, batch: user.batch } : null}
            disabledNavItems={disabledNavItems}
          >
            {children}
          </DashboardLayout>
        </ThemeProvider>
      </body>
    </html>
  );
}

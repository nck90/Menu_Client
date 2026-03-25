import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Menu Decider",
  description: "Swipe to find the perfect restaurant together.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased bg-slate-950 text-slate-50 min-h-screen flex justify-center overflow-x-hidden">
        {/* Background Gradient Orbs */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-brand/10 rounded-full blur-[120px] animate-float" />
          <div className="absolute bottom-[10%] right-[-10%] w-[35%] h-[35%] opacity-50 bg-orange-500/10 rounded-full blur-[100px]" style={{ animationDelay: '1.5s' }} />
        </div>

        {/* Responsive Mobile Container */}
        <main className="w-full max-w-md min-h-screen relative flex flex-col z-10 bg-slate-950/40 backdrop-blur-sm sm:shadow-2xl sm:border-x sm:border-white/5">
          {children}
        </main>
      </body>
    </html>
  );
}

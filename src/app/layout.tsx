import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { TooltipProvider } from "@/components/ui/tooltip";

export const metadata: Metadata = {
  title: "WeWork",
  description: "Human resource management workspace — WeWork by Chromatics AI LLC.",
  icons: {
    icon: "https://www.wework.com/favicon.ico",
  },
  metadataBase: new URL("https://www.wework-chromatics.vercel.app"),
  openGraph: {
    images: [
      {
        url: "https://www.wework.com/favicon.ico",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-dvh flex-col font-sans">
        <AuthProvider>
          <TooltipProvider delay={0}>
            <div className="flex min-h-0 flex-1 flex-col">{children}</div>
          </TooltipProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

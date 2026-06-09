import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Post — Share Your Thoughts",
    template: "%s | Post",
  },
  description:
    "Post is the Gen Z microblogging platform. Share threads, follow creators, and discover what's happening right now.",
  keywords: ["post", "threads", "microblogging", "gen z", "social media"],
  openGraph: {
    title: "Post — Share Your Thoughts",
    description: "The Gen Z microblogging platform.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import AppNav from "./components/AppNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Personal Scheduler",
  description: "Manage tasks, fixed events, routines, locations, and timeline.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={{
          margin: 0,
          background: "#f3f4f6",
          minHeight: "100vh",
        }}
      >
        <main
          style={{
            maxWidth: "1100px",
            margin: "0 auto",
            padding: "32px 20px 48px",
          }}
        >
          <div style={{ marginBottom: "24px" }}>
            <h1
              style={{
                margin: 0,
                fontSize: "32px",
                fontWeight: 700,
                color: "#111827",
              }}
            >
              Personal Scheduler
            </h1>
            <p
              style={{
                marginTop: "8px",
                color: "#6b7280",
                fontSize: "15px",
              }}
            >
              Manage tasks, fixed events, routines, locations, and your daily timeline.
            </p>
          </div>

          <AppNav />

          <div style={{ marginTop: "24px" }}>{children}</div>
        </main>
      </body>
    </html>
  );
}
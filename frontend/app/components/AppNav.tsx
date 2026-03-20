"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/tasks", label: "Tasks" },
  { href: "/fixed-events", label: "Fixed Events" },
  { href: "/routines", label: "Routines" },
  { href: "/locations", label: "Locations" },
];

export default function AppNav() {
  const pathname = usePathname();

  return (
    <nav
      style={{
        display: "flex",
        gap: "12px",
        flexWrap: "wrap",
        padding: "12px",
        borderRadius: "16px",
        background: "#ffffff",
        border: "1px solid #e5e7eb",
      }}
    >
      {links.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            style={{
              padding: "10px 14px",
              borderRadius: "10px",
              textDecoration: "none",
              fontWeight: 600,
              fontSize: "14px",
              color: active ? "#111827" : "#4b5563",
              background: active ? "#e5e7eb" : "transparent",
            }}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
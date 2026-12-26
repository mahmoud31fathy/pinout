"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["/admin", "Overview"], ["/admin/orders", "Orders"], ["/admin/parts", "Parts"], ["/admin/stock", "Stock"]] as const;

export function AdminNav() {
  const path = usePathname();
  return (
    <nav aria-label="Store desk" className="bg-ink text-white">
      <ul className="page flex gap-1 overflow-x-auto">
        {links.map(([href, label]) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return <li key={href}><Link href={href} aria-current={active ? "page" : undefined} className={`block px-4 py-3 font-semibold outline-offset-[-3px] ${active ? "bg-white text-ink" : "hover:bg-white/15"}`}>{label}</Link></li>;
        })}
      </ul>
    </nav>
  );
}

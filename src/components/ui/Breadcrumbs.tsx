import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex items-center flex-wrap gap-1.5 text-xs sm:text-sm text-slate-500">
      <Link
        href="/"
        className="inline-flex items-center gap-1 hover:text-[#1E88E5] transition-colors"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Beranda</span>
      </Link>
      {items.map((item, idx) => (
        <span key={idx} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-[#1E88E5] transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#0F294A] line-clamp-1">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

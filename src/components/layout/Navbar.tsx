import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ThemeSwitcher } from "@/components/ui/ThemeSwitcher";
import { MobileNav } from "@/components/layout/MobileNav";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 glass-header theme-transition">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          aria-label="Beranda bikin.in"
          className="flex items-center shrink-0"
        >
          <BrandLogo />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <ThemeSwitcher />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}

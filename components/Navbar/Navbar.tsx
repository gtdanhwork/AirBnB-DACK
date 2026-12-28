"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SearchBar from "@/components/SearchBar/SearchBar";

const navTabs = [
  { href: "/", label: "Nơi ở", active: true },
  { href: "/rooms", label: "Trải nghiệm", active: false },
  { href: "/rooms", label: "Trải nghiệm trực tuyến", active: false },
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className={`z-40 py-4 ${
        isHome
          ? "relative bg-black text-white"
          : "sticky top-0 border-b border-gray-200 bg-white text-neutral-900"
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6">
        {/* Logo */}
        <Link
          href="/"
          className={`order-1 flex items-center gap-2 text-xl font-bold tracking-tight ${
            isHome ? "text-white" : "text-[#FF385C]"
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 448 512"
            className="h-7 w-7 fill-current"
            aria-hidden="true"
          >
            <path d="M224.5 373.1c-25.2-31.7-40.1-59.4-45-83.2-22.5-88 112.6-88 90.1 0-5.4 24.2-20.3 52-45 83.2l-.1 0zm138.2 73.2c-42.1 18.3-83.7-10.9-119.3-50.5 103.9-130.1 46.1-200-18.8-200-54.9 0-85.2 46.5-73.3 100.5 6.9 29.2 25.2 62.4 54.4 99.5-32.5 36-60.5 52.7-85.2 54.9-50 7.4-89.1-41.1-71.3-91.1 15.1-39.2 111.7-231.2 115.9-241.6 15.8-30.1 25.6-57.4 59.4-57.4 32.3 0 43.4 25.9 60.4 59.9 36 70.6 89.4 177.5 114.8 239.1 13.2 33.1-1.4 71.3-37 86.6zm47-136.1c-128.9-274.3-136-278.2-185.1-278.2-45.5 0-64.9 31.7-84.7 72.8-106.2 212.3-116.4 242.4-117.3 245-25.2 69.3 26.7 130.2 89.6 130.2 21.7 0 60.6-6.1 112.4-62.4 58.7 63.8 101.3 62.4 112.4 62.4 62.9 .1 114.9-60.9 89.6-130.2 0-3.9-16.8-38.9-16.8-39.6l0 0z" />
          </svg>
          <span>airbnb</span>
        </Link>

        {/* Trang chủ: 3 tab điều hướng */}
        {isHome ? (
          <nav aria-label="Main navigation" className="order-2 hidden items-center gap-7 md:flex">
            {navTabs.map((tab) => (
              <Link
                key={tab.label}
                href={tab.href}
                className={`border-b-2 pb-1.5 text-sm font-medium transition-colors ${
                  tab.active
                    ? "border-white text-white"
                    : "border-transparent text-gray-300 hover:text-white"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </nav>
        ) : (
          /* Trang /rooms và trang con: SearchBar thu gọn */
          <div className="order-3 w-full md:order-2 md:max-w-lg md:flex-1">
            <Suspense fallback={<div className="h-11 w-full rounded-full bg-gray-100" />}>
              <SearchBar variant="navbar" />
            </Suspense>
          </div>
        )}

        {/* Cụm User bên phải */}
        <div className="relative order-2 flex items-center gap-4 md:order-3" ref={menuRef}>
          <a
            href="#!"
            onClick={(e) => e.preventDefault()}
            className={`hidden text-sm font-medium transition-colors sm:block ${
              isHome ? "text-white hover:text-gray-300" : "text-neutral-800 hover:text-black"
            }`}
          >
            {isHome ? "Đón tiếp khách" : "Trở thành chủ nhà"}
          </a>

          <button
            type="button"
            aria-label="Ngôn ngữ và khu vực"
            className={`hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full transition sm:flex ${
              isHome ? "text-white hover:bg-white/10" : "text-neutral-700 hover:bg-gray-100"
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Menu tài khoản"
            className={`flex cursor-pointer items-center gap-2.5 rounded-full bg-white py-1.5 pl-3 pr-1.5 text-neutral-800 transition hover:shadow-md ${
              isHome ? "" : "border border-gray-300"
            }`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-500 text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z" />
              </svg>
            </span>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-12 z-50 w-52 rounded-xl border border-gray-100 bg-white py-2 text-sm text-neutral-800 shadow-2xl">
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 font-semibold hover:bg-gray-100"
              >
                Sign In (Đăng ký)
              </Link>
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 hover:bg-gray-100"
              >
                Join (Đăng nhập)
              </Link>
              <div className="my-1.5 h-px bg-gray-200" />
              <Link
                href="/profile"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2.5 hover:bg-gray-100"
              >
                Tài khoản
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
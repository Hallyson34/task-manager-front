"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, Menu } from "lucide-react";
import { Logo } from "@/app/components/ui";
import {
  useScrollY,
  useScrollToSection,
  useMobileMenu,
  useScreenSize,
} from "../../../hooks";
import { navItems } from "../../../data";
import type { NavItem } from "@/types";

function navItemKey(item: NavItem) {
  return item.href ?? item.sectionId ?? item.label;
}

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const scrollY = useScrollY();
  const scrollToSection = useScrollToSection();
  const {
    isOpen: isMenuOpen,
    toggle: toggleMenu,
    close: closeMenu,
  } = useMobileMenu();
  const size = useScreenSize();

  const handleNavClick = (sectionId: string) => {
    scrollToSection(sectionId);
    closeMenu();
  };

  const navLinkClass =
    "relative group hover:text-green-500 transition-colors duration-500 cursor-pointer pb-1 inline-block";

  const positionClass = isHome
    ? "sticky top-0 w-full"
    : "fixed top-0 w-full";

  return (
    <header
      className={`${positionClass} z-50 transition-all duration-300 ${
        scrollY > 50
          ? "bg-black/75 backdrop-blur-sm shadow-lg shadow-green-500/10"
          : "bg-transparent"
      }`}
    >
      <nav className="container mx-auto px-4 md:pr-8 py-3 md:py-4 flex items-center justify-between">
        {isHome ? (
          <Logo size={size} onClick={() => handleNavClick("home")} />
        ) : (
          <Link
            href="/"
            className="inline-flex items-center"
            aria-label="Sema Veículos — início"
          >
            <Logo size={size} />
          </Link>
        )}

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-4 lg:space-x-8">
          {navItems.map((item) => {
            if (item.href) {
              return (
                <Link key={navItemKey(item)} href={item.href} className={navLinkClass}>
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 group-hover:w-full transition-all duration-500 ease-out" />
                </Link>
              );
            }
            const sid = item.sectionId!;
            return isHome ? (
              <button
                key={navItemKey(item)}
                type="button"
                onClick={() => handleNavClick(sid)}
                className={navLinkClass}
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 group-hover:w-full transition-all duration-500 ease-out" />
              </button>
            ) : (
              <Link key={navItemKey(item)} href={`/#${sid}`} className={navLinkClass}>
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 group-hover:w-full transition-all duration-500 ease-out" />
              </Link>
            );
          })}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMenu}
          className="md:hidden text-green-500"
          aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
        >
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-black/98 backdrop-blur-sm border-t border-green-500/20">
          <div className="container mx-auto px-4 py-6 flex flex-col space-y-4">
            {navItems.map((item) => {
              if (item.href) {
                return (
                  <Link
                    key={navItemKey(item)}
                    href={item.href}
                    onClick={closeMenu}
                    className="relative group text-left hover:text-green-500 transition-colors duration-300 cursor-pointer pb-2"
                  >
                    {item.label}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 group-hover:w-full transition-all duration-300 ease-out" />
                  </Link>
                );
              }
              const sid = item.sectionId!;
              return isHome ? (
                <button
                  key={navItemKey(item)}
                  type="button"
                  onClick={() => handleNavClick(sid)}
                  className="relative group text-left hover:text-green-500 transition-colors duration-300 cursor-pointer pb-2"
                >
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 group-hover:w-full transition-all duration-300 ease-out" />
                </button>
              ) : (
                <Link
                  key={navItemKey(item)}
                  href={`/#${sid}`}
                  onClick={closeMenu}
                  className="relative group text-left hover:text-green-500 transition-colors duration-300 cursor-pointer pb-2"
                >
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-400 group-hover:w-full transition-all duration-300 ease-out" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

"use client"
import { useState } from "react";
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { Container } from "@/components/ui/container";
import { Menu, X, ChevronDown } from "lucide-react";

const navItems = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
  {
    name: "Resources",
    href: "#",
    children: [
      { name: "Terms of Service", href: "/terms" },
      { name: "Privacy Policy", href: "/privacy" },
    ],
  },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <header className="bg-background/80 backdrop-blur-xl sticky top-0 z-50 border-b border-proxymarket-500/10">
      <Container>
        <nav className="flex items-center justify-between py-4">
          <div className="flex lg:flex-1">
            <Logo className="h-8 w-auto" />
          </div>

          <div className="flex lg:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center text-gray-400 hover:text-white transition-colors"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className="sr-only">
                {mobileMenuOpen ? "Close menu" : "Open menu"}
              </span>
              {mobileMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="hidden lg:flex lg:gap-x-8 items-center">
            {navItems.map((item) => (
              <div key={item.name} className="relative">
                {item.children ? (
                  <div>
                    <button
                      onClick={() => toggleDropdown(item.name)}
                      className="flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-white transition-colors py-2"
                    >
                      {item.name}
                      <ChevronDown className="h-4 w-4 transition-transform duration-200"
                        style={{ transform: openDropdown === item.name ? 'rotate(180deg)' : 'rotate(0)' }}
                      />
                    </button>
                    {openDropdown === item.name && (
                      <div className="absolute top-full left-0 mt-1 w-48 rounded-md bg-dark-300/90 backdrop-blur-xl border border-proxymarket-500/10 shadow-lg shadow-black/20">
                        <div className="py-1">
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              className="block px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-proxymarket-500/10 transition-colors"
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    href={item.href}
                    className="text-sm font-medium text-gray-400 hover:text-white transition-colors"
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="hidden lg:flex lg:flex-1 lg:justify-end lg:gap-x-4">
            <Button variant="outline" size="sm"
              className="border-proxymarket-500/20 hover:bg-proxymarket-500/10 transition-all duration-300"
              asChild
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button size="sm"
              className="bg-proxymarket-500 hover:bg-proxymarket-600 text-white transition-all duration-300 hover:scale-105"
              asChild
            >
              <Link href="/register">Register</Link>
            </Button>
          </div>
        </nav>

        {/* Mobile menu with improved styling */}
        {mobileMenuOpen && (
          <div className="lg:hidden">
            <div className="space-y-1 px-2 pb-3 pt-2">
              {navItems.map((item) => (
                <div key={item.name} className="py-1">
                  {item.children ? (
                    <div>
                      <button
                        onClick={() => toggleDropdown(item.name)}
                        className="flex w-full items-center justify-between text-base font-medium text-gray-400 hover:text-white transition-colors py-2"
                      >
                        {item.name}
                        <ChevronDown className="h-4 w-4 transition-transform duration-200"
                          style={{ transform: openDropdown === item.name ? 'rotate(180deg)' : 'rotate(0)' }}
                        />
                      </button>
                      {openDropdown === item.name && (
                        <div className="ml-4 space-y-1 mt-1">
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              className="block py-2 text-sm text-gray-400 hover:text-white transition-colors"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link
                      href={item.href}
                      className="block text-base font-medium text-gray-400 hover:text-white transition-colors py-2"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {item.name}
                    </Link>
                  )}
                </div>
              ))}
              <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-proxymarket-500/10">
                <Button variant="outline"
                  className="w-full border-proxymarket-500/20 hover:bg-proxymarket-500/10 transition-all duration-300"
                  asChild
                >
                  <Link href="/login" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                </Button>
                <Button
                  className="w-full bg-proxymarket-500 hover:bg-proxymarket-600 text-white transition-all duration-300"
                  asChild
                >
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>Register</Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}

'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { Container } from '@/components/ui/container';
import { Menu, X, ChevronDown } from 'lucide-react';
import { logout } from '../lib/api-clients/auth';

// Use the useAuth hook instead of directly accessing AuthContext
import { useAuth } from '@/context/AuthContext';

const navItems = [
  { name: 'Home', href: '/' },
  { name: 'Pricing', href: '/#pricing' },
  { name: 'Features', href: '/#features' },
  { name: 'Faq', href: '/#faq' },
];

export function Navbar() {
  // Use the useAuth hook with fallback
  const auth = useAuth();
  const { user } = auth;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isLoggedin, setLogin] = useState(false);

  useEffect(() => {
    if (user) {
      setLogin(true);
    }
  }, [user]);

  const toggleDropdown = (name) => {
    setOpenDropdown(openDropdown === name ? null : name);
  };

  return (
    <header className='bg-[#212a39] sticky top-0 z-50 border-b border-[#bf3c1f]/20'>
      <Container>
        <nav className='flex items-center justify-between py-4'>
          <div className='flex lg:flex-1'>
            <Logo className='h-8 w-auto' />
          </div>

          <div className='flex lg:hidden'>
            <button
              type='button'
              className='inline-flex items-center justify-center text-[#959ba8] hover:text-[#bf3c1f] transition-colors'
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <span className='sr-only'>
                {mobileMenuOpen ? 'Close menu' : 'Open menu'}
              </span>
              {mobileMenuOpen ? (
                <X className='h-6 w-6' aria-hidden='true' />
              ) : (
                <Menu className='h-6 w-6' aria-hidden='true' />
              )}
            </button>
          </div>

          <div className='hidden lg:flex lg:gap-x-8 items-center'>
            {navItems.map((item) => (
              <div key={item.name} className='relative'>
                {item.children ? (
                  <div>
                    <button
                      onClick={() => toggleDropdown(item.name)}
                      className='flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-proxymarket-500 transition-colors py-2'
                    >
                      {item.name}
                      <ChevronDown
                        className='h-4 w-4 transition-transform duration-200'
                        style={{
                          transform:
                            openDropdown === item.name
                              ? 'rotate(180deg)'
                              : 'rotate(0)',
                        }}
                      />
                    </button>
                    {openDropdown === item.name && (
                      <div className='absolute top-full left-0 mt-1 w-48 rounded-md bg-[#0f1629] border border-proxymarket-500/20 shadow-lg shadow-black/20'>
                        <div className='py-1'>
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              href={child.href}
                              className='block px-4 py-2 text-sm text-gray-400 hover:text-proxymarket-500 hover:bg-proxymarket-500/10 transition-colors'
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
                    className='text-sm font-medium text-gray-400 hover:text-proxymarket-500 transition-colors'
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
          </div>

          {isLoggedin && (
          <div className='hidden lg:flex lg:flex-1 lg:justify-end lg:gap-x-4'>
              <Link href={user?.isAdmin ? '/admin' : '/dashboard'}>
                <Button
                  className='bg-[#bf3c1f] cursor-pointer text-[#f8fafc] hover:bg-[#1a1e2b] border-none transition-colors duration-200 px-4 py-2 rounded-md'
                  variant='secondary'
                >
                  {user?.isAdmin ? 'Admin' : 'Dashboard'}
                </Button>
              </Link>
              {/* <button
                className='bg-[#1a1e2b] text-[#f8fafc] cursor-pointer hover:bg-[#bf3c1f] border-none transition-colors duration-200 px-4 py-2 rounded-md'
                onClick={() => {
                  logout();
                  setLogin(false);
                }}
              >
                Logout
              </button> */}
            </div>
          )}

          {!isLoggedin && (
            <div className='hidden lg:flex lg:flex-1 lg:justify-end lg:gap-x-4'>
              <Button
                variant='secondary'
                className='bg-[#1a1e2b] text-[#f8fafc] hover:bg-[#bf3c1f] border-none transition-colors duration-200'
                asChild
              >
                <Link href='/login'>Login</Link>
              </Button>
              <Button
                className='bg-[#bf3c1f] hover:bg-[#bf3c1f]/90 text-[#f8fafc] transition-colors duration-200'
                asChild
              >
                <Link href='/register'>Get Started</Link>
              </Button>
            </div>
          )}
        </nav>

        {/* Mobile menu with improved styling */}
        {mobileMenuOpen && (
          <div className='lg:hidden'>
            <div className='fixed inset-0 z-50'>
              <div className='fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-[#212a39] px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-[#bf3c1f]/10'>
                <div className='flex items-center justify-between'>
                  <Logo className='h-8 w-auto' />
                  <button
                    type='button'
                    className='rounded-md text-[#959ba8] hover:text-[#bf3c1f]'
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span className='sr-only'>Close menu</span>
                    <X className='h-6 w-6' aria-hidden='true' />
                  </button>
                </div>
                <div className='mt-6 flow-root'>
                  <div className='-my-6 divide-y divide-[#bf3c1f]/10'>
                    <div className='space-y-2 py-6'>
                      {navItems.map((item) => (
                        <Link
                          key={item.name}
                          href={item.href}
                          className='block px-3 py-2 text-base font-semibold leading-7 text-[#959ba8] hover:text-[#f8fafc]'
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                    <div className='py-6 space-y-4'>
                      <Button
                        variant='secondary'
                        className='w-full bg-[#1a1e2b] text-[#f8fafc] hover:bg-[#bf3c1f] border-none transition-colors duration-200'
                        asChild
                      >
                        <Link href='/login'>Login</Link>
                      </Button>
                      <Button
                        className='w-full bg-[#bf3c1f] hover:bg-[#bf3c1f]/90 text-[#f8fafc] transition-colors duration-200'
                        asChild
                      >
                        <Link href='/register'>Get Started</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}

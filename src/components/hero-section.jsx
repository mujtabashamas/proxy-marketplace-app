'use client';

import { Button } from '@/components/ui/button';
import { Container } from '@/components/ui/container';
import {
  ArrowRight,
  Shield,
  Globe,
  Zap,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Twitter,
  MessageSquare,
  Radio,
  Instagram,
  Youtube,
  Facebook,
  Linkedin,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

export function HeroSection() {
  const socialPlatforms = [
    {
      name: 'Telegram',
      icon: <MessageCircle className='w-5 h-5' />,
      url: 'https://t.me/your_channel',
      color: '#0088cc',
    },
    {
      name: 'Twitter',
      icon: <Twitter className='w-5 h-5' />,
      url: 'https://twitter.com/your_page',
      color: '#1DA1F2',
    },
    {
      name: 'Discord',
      icon: <MessageSquare className='w-5 h-5' />,
      url: 'https://discord.gg/your_page',
      color: '#5865F2',
    },
    {
      name: 'Reddit',
      icon: <Radio className='w-5 h-5' />,
      url: 'https://reddit.com/r/your_page',
      color: '#FF4500',
    },
    {
      name: 'Instagram',
      icon: <Instagram className='w-5 h-5' />,
      url: 'https://instagram.com/your_page',
      color: '#E1306C',
    },
    {
      name: 'YouTube',
      icon: <Youtube className='w-5 h-5' />,
      url: 'https://youtube.com/your_page',
      color: '#FF0000',
    },
    {
      name: 'Facebook',
      icon: <Facebook className='w-5 h-5' />,
      url: 'https://facebook.com/your_page',
      color: '#1877F2',
    },
    {
      name: 'LinkedIn',
      icon: <Linkedin className='w-5 h-5' />,
      url: 'https://linkedin.com/company/your_page',
      color: '#0A66C2',
    },
  ];

  // Create a ref for the scrolling container
  const scrollContainerRef = useRef(null);

  // Set up the animation effect
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    // Clone the items for infinite scroll effect
    const originalItems = Array.from(scrollContainer.children);
    originalItems.forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      scrollContainer.appendChild(clone);
    });

    // Animation variables
    let animationId;
    let scrollPosition = 0;
    const speed = 0.5; // pixels per frame

    // Animation function - changed to right to left motion
    const animate = () => {
      scrollPosition += speed;
      const maxScroll = scrollContainer.scrollWidth / 2;

      // Reset position when first set of items is fully scrolled
      if (scrollPosition >= maxScroll) {
        scrollPosition = 0;
      }

      // Changed to positive value for right-to-left motion
      scrollContainer.style.transform = `translateX(-${scrollPosition}px)`;
      animationId = requestAnimationFrame(animate);
    };

    // Start the animation
    animationId = requestAnimationFrame(animate);

    // Pause animation on hover
    const pauseAnimation = () => {
      cancelAnimationFrame(animationId);
    };

    const resumeAnimation = () => {
      animationId = requestAnimationFrame(animate);
    };

    scrollContainer.addEventListener('mouseenter', pauseAnimation);
    scrollContainer.addEventListener('mouseleave', resumeAnimation);

    // Clean up
    return () => {
      cancelAnimationFrame(animationId);
      scrollContainer.removeEventListener('mouseenter', pauseAnimation);
      scrollContainer.removeEventListener('mouseleave', resumeAnimation);
    };
  }, []);

  return (
    <>
      <section className='relative min-h-[100vh] py-12 lg:py-20 overflow-hidden bg-gradient-to-r from-[#ff8c69]/40 to-[#1a1e2b]'>
        {/* Simple background pattern */}
        <div className='absolute inset-0 grid-pattern opacity-[0.05]'></div>

        <Container className='relative z-10 mt-4 lg:mt-8'>
          <div className='flex flex-col lg:flex-row items-center gap-8 mt-0 lg:mt-4'>
            <div className='flex-1'>
              <div className='max-w-xl'>
                <h1 className='text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight text-[#f8fafc]'>
                  Premium, Reliable &{' '}
                  <span className='text-[#bf3c1f]'>Secure</span>
                  <br />
                  <span className='text-[#bf3c1f]'>5G Mobile Proxies</span>
                </h1>
                <p className='mt-6 text-xl text-white leading-relaxed'>
                  Secure, high-performance proxy solutions for businesses and
                  individuals with global coverage and 24/7 support.
                </p>

                <div className='mt-8 flex flex-wrap gap-4'>
                  <Button
                    size='lg'
                    className='bg-[#bf3c1f] hover:bg-[#a83519] text-[#f8fafc] transition-all duration-200 h-11 px-6'
                    asChild
                  >
                    <Link href='/register'>
                      Buy Proxies <ArrowRight className='ml-2.5 h-5 w-5' />
                    </Link>
                  </Button>
                  <Button
                    size='lg'
                    variant='secondary'
                    className='bg-[#12151c] hover:bg-[#bf3c1f] text-[#f8fafc] border-none transition-all duration-200 h-11 px-6'
                    asChild
                  >
                    <Link href='#features'>Learn More</Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Hero image - smaller and centered */}
            <div className='flex-1 flex justify-center lg:justify-end'>
              <div className='relative w-full max-w-[320px] -mt-4'>
                <img
                  src='/lovable-uploads/123.png'
                  alt='PROXYMARKET'
                  className='w-full h-auto animate-float drop-shadow-2xl rounded-xl border border-[#bf3c1f]/30'
                />
              </div>
            </div>
          </div>

          {/* Feature cards - more compact, single row on desktop */}
          <div className='mt-16 lg:mt-24'>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
              {[
                {
                  icon: (
                    <Shield className='h-5 w-5 text-[#bf3c1f] group-hover:text-white transition-colors' />
                  ),
                  text: 'Secure & Anonymous',
                  description: 'End-to-end encryption',
                },
                {
                  icon: (
                    <Globe className='h-5 w-5 text-[#bf3c1f] group-hover:text-white transition-colors' />
                  ),
                  text: 'Global Coverage',
                  description: '200+ locations',
                },
                {
                  icon: (
                    <Zap className='h-5 w-5 text-[#bf3c1f] group-hover:text-white transition-colors' />
                  ),
                  text: 'High Speed',
                  description: 'Up to 1Gbps',
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className='group flex flex-col p-6 rounded-xl bg-gradient-to-br from-[#181d28]/100 to-[#23293a]/60 hover:bg-[#bf3c1f] transition-all duration-300 min-h-[140px] border border-[#2a3142] hover:border-[#bf3c1f]/30'
                >
                  <div className='flex items-center gap-3 mb-2'>
                    <div className='shrink-0 p-2.5 rounded-lg bg-[#1f2635] group-hover:bg-white/10 transition-all duration-300'>
                      {item.icon}
                    </div>
                    <h3 className='text-[#f8fafc] font-semibold text-lg group-hover:text-white transition-colors'>
                      {item.text}
                    </h3>
                  </div>
                  <p className='text-[#b4bac7] text-base group-hover:text-white/90 transition-colors pl-[52px] -mt-1'>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Social Platforms Ticker - icons only, not clickable, single row, scrollable, icon and text side by side with more spacing */}
          <div className='mt-16 lg:mt-20'>
            <div className='relative w-full max-w-7xl mx-auto overflow-hidden rounded-xl shadow-2xl bg-gradient-to-br from-[#181d28]/90 to-[#1e2330]/90 backdrop-blur-sm p-3 border border-[#2a3142]'>
              <div className='overflow-hidden'>
                <div
                  ref={scrollContainerRef}
                  className='flex flex-nowrap items-center gap-x-10 px-2'
                  style={{ willChange: 'transform', minHeight:90 }}
                >
                  {socialPlatforms.map((platform, index) => (
                    <div
                      key={index}
                      className='flex items-center min-w-[160px] gap-4 px-3'
                      style={{ color: platform.color }}
                    >
                      <div
                        className='flex items-center justify-center w-12 h-12 rounded-full shadow-md'
                        style={{ backgroundColor: `${platform.color}20` }}
                      >
                        {platform.icon}
                      </div>
                      <span className='font-semibold text-lg text-center whitespace-nowrap'>
                        {platform.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Floating Telegram Icon - smaller and less obtrusive */}
      <a
        href='https://t.me/your_channel'
        target='_blank'
        rel='noopener noreferrer'
        className='fixed bottom-5 right-5 z-50 p-2 rounded-full bg-[#0088cc] hover:bg-[#0077b5] transition-all duration-300 shadow-lg hover:shadow-xl'
        aria-label='Join us on Telegram'
      >
        <svg
          className='w-5 h-5 text-white'
          fill='currentColor'
          viewBox='0 0 24 24'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path d='M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.535.223l.19-2.694 4.904-4.43c.213-.19-.047-.295-.327-.105L9.32 13.617l-2.53-.786c-.55-.172-.56-.557.127-.824l9.873-3.801c.456-.204.856.11.104.015z' />
        </svg>
      </a>
    </>
  );
}

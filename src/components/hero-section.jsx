import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRight, Shield, Globe, Zap } from "lucide-react";
import Link from 'next/link';

export function HeroSection() {
  return (
    <>
      <section className="relative min-h-screen py-16 overflow-hidden bg-gradient-to-r from-[#ff8c69]/40 to-[#1a1e2b]">
        {/* Simple background pattern */}
        <div className="absolute inset-0 grid-pattern opacity-[0.05]"></div>

        <Container className="relative z-10">
          <div className="flex flex-col lg:flex-row items-start gap-12">
            <div className="flex-1">
              <div className="max-w-2xl">
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-[1.2] text-[#f8fafc]">
                  Premium, Reliable & {" "}
                  <span className="text-[#bf3c1f]">
                    Secure
                  </span>
                  <br />
                  <span className="text-[#bf3c1f]">
                    5G Mobile Proxies
                  </span>
                </h1>
                <p className="mt-6 text-xl text-white leading-relaxed">
                  Secure, high-performance proxy solutions for businesses and individuals with global coverage and 24/7 support.
                </p>

                <div className="mt-8 flex flex-wrap gap-5">
                  <Button
                    size="lg"
                    className="bg-[#bf3c1f] hover:bg-[#a83519] text-[#f8fafc] transition-all duration-200 h-12 px-8"
                    asChild
                  >
                    <Link href="/register">
                      Buy Proxies <ArrowRight className="ml-2.5 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-[#12151c] hover:bg-[#bf3c1f] text-[#f8fafc] border-none transition-all duration-200 h-12 px-8"
                    asChild
                  >
                    <Link href="#features">Learn More</Link>
                  </Button>
                </div>
              </div>
            </div>

            {/* Hero image - Moved higher */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[450px] -mt-10">
                <img
                  src="/lovable-uploads/123.png"
                  alt="PROXYMARKET"
                  className="w-full h-auto animate-float drop-shadow-2xl"
                />
              </div>
            </div>
          </div>

          {/* Feature cards moved up */}
          <div className="mt-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-50">
              {[
                {
                  icon: <Shield className="h-6 w-6 text-[#bf3c1f] group-hover:text-white transition-colors" />,
                  text: "Secure & Anonymous",
                  description: "End-to-end encryption"
                },
                {
                  icon: <Globe className="h-6 w-6 text-[#bf3c1f] group-hover:text-white transition-colors" />,
                  text: "Global Coverage",
                  description: "200+ locations"
                },
                {
                  icon: <Zap className="h-6 w-6 text-[#bf3c1f] group-hover:text-white transition-colors" />,
                  text: "High Speed",
                  description: "Up to 1Gbps"
                }
              ].map((item, index) => (
                <div
                  key={index}
                  className="group flex flex-col p-6 rounded-xl bg-[#12151c] hover:bg-[#bf3c1f] transition-all duration-300"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="shrink-0 p-3 rounded-lg bg-[#242d3d] transition-colors">
                      {item.icon}
                    </div>
                    <h3 className="text-[#f8fafc] font-semibold text-lg group-hover:text-white transition-colors">{item.text}</h3>
                  </div>
                  <p className="text-[#959ba8] text-base group-hover:text-white/90 transition-colors pl-[60px]">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* Floating Telegram Icon */}
      <a
        href="https://t.me/your_channel"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-50 p-4 rounded-full bg-[#0088cc] hover:bg-[#0077b5] transition-all duration-300 shadow-lg hover:shadow-xl"
        aria-label="Join us on Telegram"
      >
        <svg
          className="w-6 h-6 text-white"
          fill="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.535.223l.19-2.694 4.904-4.43c.213-.19-.047-.295-.327-.105L9.32 13.617l-2.53-.786c-.55-.172-.56-.557.127-.824l9.873-3.801c.456-.204.856.11.104.015z"/>
        </svg>
      </a>
    </>
  );
}

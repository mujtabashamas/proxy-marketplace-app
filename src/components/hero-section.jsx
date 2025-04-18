
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ArrowRight, Shield, Globe, Zap } from "lucide-react";
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative py-20 overflow-hidden bg-black">
      {/* Enhanced background pattern with multiple layers */}
      <div className="absolute inset-0 grid-pattern opacity-[0.03]"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-dark-100/50 via-dark-200/80 to-dark-300"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-proxymarket-500/10 via-transparent to-transparent"></div>

      <Container className="relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
              Fast, Reliable & {" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-proxymarket-500 via-proxymarket-400 to-proxymarket-500">
                Anonymous
              </span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-100 to-gray-300">
                Proxies
              </span>
            </h1>
            <p className="mt-6 text-lg text-gray-400 max-w-xl leading-relaxed">
              Secure, high-performance proxy solutions for businesses and individuals with global coverage and 24/7 support.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Button
                size="lg"
                className="bg-proxymarket-500 hover:bg-proxymarket-600 text-white transition-all duration-300 hover:scale-105 shadow-lg shadow-proxymarket-500/20"
                asChild
              >
                <Link href="/register">
                  Buy Proxies <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-proxymarket-500/20 hover:bg-proxymarket-500/10 transition-all duration-300 backdrop-blur-sm"
                asChild
              >
                <Link href="#features">Learn More</Link>
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {[
                {
                  icon: <Shield className="h-6 w-6 text-proxymarket-500" />,
                  text: "Secure & Anonymous",
                  description: "End-to-end encryption"
                },
                {
                  icon: <Globe className="h-6 w-6 text-proxymarket-500" />,
                  text: "Global Coverage",
                  description: "200+ locations"
                },
                {
                  icon: <Zap className="h-6 w-6 text-proxymarket-500" />,
                  text: "High Speed",
                  description: "Up to 1Gbps"
                }
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col items-center sm:items-start gap-2 p-4 rounded-lg bg-dark-400/50 backdrop-blur-sm border border-white/5 hover:border-proxymarket-500/20 transition-all duration-300"
                >
                  <div className="flex items-center gap-2">
                    {item.icon}
                    <span className="text-sm font-medium text-gray-300">{item.text}</span>
                  </div>
                  <span className="text-xs text-gray-500">{item.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Enhanced hero image with multiple glows */}
          <div className="flex-1 flex justify-center">
            <div className="relative">
              <div className="absolute inset-0 bg-proxymarket-500/10 blur-[100px] rounded-full"></div>
              <div className="absolute inset-0 bg-blue-500/5 blur-[120px] rounded-full transform rotate-45"></div>
              <div className="absolute inset-0 bg-proxymarket-500/5 blur-[80px] rounded-full animate-pulse"></div>
              <img
                src="/lovable-uploads/00000000-0000-0000-0000-000000000000.png"
                alt="PROXYMARKET"
                className="relative z-10 w-[500px] max-w-full animate-float drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

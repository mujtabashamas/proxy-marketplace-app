import { Logo } from "@/components/logo";
import { Container } from "@/components/ui/container";
import Link from 'next/link';
import { Twitter, Facebook, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#212a39] border-t border-[#bf3c1f]/20 py-12">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Logo className="h-12 w-auto mb-4" />
            <p className="text-[#959ba8] max-w-md">
              PROXYMARKET provides high-quality 5G mobile proxies for businesses and individuals. Access the web securely and anonymously with our reliable proxy services.
            </p>
            <div className="flex space-x-4 mt-6">
              <a href="#" aria-label="Twitter" className="text-[#bf3c1f] hover:text-[#a83519] transition-colors">
                <Twitter size={24} />
              </a>
              <a href="#" aria-label="Facebook" className="text-[#bf3c1f] hover:text-[#a83519] transition-colors">
                <Facebook size={24} />
              </a>
              <a href="#" aria-label="Instagram" className="text-[#bf3c1f] hover:text-[#a83519] transition-colors">
                <Instagram size={24} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4 text-[#f8fafc]">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-[#959ba8] hover:text-[#bf3c1f]">Home</Link></li>
              <li><Link href="/privacy" className="text-[#959ba8] hover:text-[#bf3c1f]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-[#959ba8] hover:text-[#bf3c1f]">Terms & Conditions</Link></li>
              <li><Link href="/contact" className="text-[#959ba8] hover:text-[#bf3c1f]">Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8">
          {/* Gradient separator line */}
          <div className="h-[2px] bg-gradient-to-r from-[#bf3c1f]/20 via-[#bf3c1f] to-[#bf3c1f]/20 mb-8"></div>

          <p className="text-[#959ba8] text-center">
            &copy; {new Date().getFullYear()} PROXYMARKET. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}

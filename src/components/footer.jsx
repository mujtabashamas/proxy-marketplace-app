
import { Logo } from "@/components/logo";
import { Container } from "@/components/ui/container";
import Link from 'next/link';
import { Github, Twitter, Facebook, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-dark-300/90 border-t border-white/5 py-12">
      <Container>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Logo className="h-12 w-auto mb-4" />
            <p className="text-gray-400 max-w-md">
              PROXYMARKET provides high-quality 5G mobile proxies for businesses and individuals. Access the web securely and anonymously with our reliable proxy services.
            </p>
            <div className="flex space-x-4 mt-6">
              <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-proxymarket-500">
                <Twitter size={24} />
              </a>
              <a href="#" aria-label="Facebook" className="text-gray-400 hover:text-proxymarket-500">
                <Facebook size={24} />
              </a>
              <a href="#" aria-label="Instagram" className="text-gray-400 hover:text-proxymarket-500">
                <Instagram size={24} />
              </a>
              <a href="#" aria-label="Github" className="text-gray-400 hover:text-proxymarket-500">
                <Github size={24} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4">Pages</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-400 hover:text-proxymarket-500">Home</Link></li>
              <li><Link href="/about" className="text-gray-400 hover:text-proxymarket-500">About</Link></li>
              <li><Link href="/contact" className="text-gray-400 hover:text-proxymarket-500">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold text-lg mb-4">Legal</h3>
            <ul className="space-y-2">
              <li><Link href="/privacy" className="text-gray-400 hover:text-proxymarket-500">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-gray-400 hover:text-proxymarket-500">Terms of Service</Link></li>
            </ul>

            <h3 className="font-bold text-lg mb-2 mt-6">Account</h3>
            <ul className="space-y-2">
              <li><Link href="/login" className="text-gray-400 hover:text-proxymarket-500">Login</Link></li>
              <li><Link href="/register" className="text-gray-400 hover:text-proxymarket-500">Register</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5 text-center">
          <p className="text-gray-500">
            &copy; {new Date().getFullYear()} PROXYMARKET. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}

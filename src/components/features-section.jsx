
import { Container } from "@/components/ui/container";
import { Shield, Globe, Zap, Clock, RefreshCw, BarChart } from "lucide-react";

const features = [
  {
    icon: <Shield className="h-8 w-8 text-proxymarket-500" />,
    title: "Secure & Anonymous",
    description: "Complete privacy with encrypted connections and zero logging policy",
  },
  {
    icon: <Globe className="h-8 w-8 text-proxymarket-500" />,
    title: "Global Coverage",
    description: "Access from over 100+ locations worldwide with our extensive network",
  },
  {
    icon: <Zap className="h-8 w-8 text-proxymarket-500" />,
    title: "High Speed",
    description: "Lightning-fast 5G mobile proxies with minimal latency for smooth browsing",
  },
  {
    icon: <Clock className="h-8 w-8 text-proxymarket-500" />,
    title: "24/7 Support",
    description: "Our dedicated team is available around the clock to solve any issues",
  },
  {
    icon: <RefreshCw className="h-8 w-8 text-proxymarket-500" />,
    title: "Rotating IPs",
    description: "Automatic IP rotation options to maximize anonymity and avoid detection",
  },
  {
    icon: <BarChart className="h-8 w-8 text-proxymarket-500" />,
    title: "Usage Analytics",
    description: "Comprehensive dashboard with detailed usage statistics and logs",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-dark-200">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="gradient-text">Feature-Rich</span> Proxy Solutions
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Our proxies are packed with features designed to provide the best experience for our customers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-dark-300 rounded-xl p-8 border border-white/5 hover:border-proxymarket-500/50 transition-colors duration-300 card-shadow"
            >
              <div className="bg-dark-400 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
              <p className="text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

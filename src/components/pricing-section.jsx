
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Check } from "lucide-react";
import Link from 'next/link';

const plans = [
  {
    name: "Starter",
    price: 19.99,
    description: "Perfect for individuals and small projects",
    features: [
      "5 Concurrent Connections",
      "10 Locations",
      "100GB Bandwidth",
      "Basic Support",
      "HTTP/SOCKS5 Protocols",
      "IP Rotation (Daily)"
    ],
    cta: "Get Started",
    highlighted: false
  },
  {
    name: "Pro",
    price: 49.99,
    description: "Best choice for businesses and teams",
    features: [
      "25 Concurrent Connections",
      "50+ Locations",
      "500GB Bandwidth",
      "Priority Support",
      "HTTP/SOCKS5/HTTPS Protocols",
      "IP Rotation (Hourly)",
      "Advanced Dashboard",
      "API Access"
    ],
    cta: "Get Pro",
    highlighted: true
  },
  {
    name: "Enterprise",
    price: 119.99,
    description: "For large companies with high demands",
    features: [
      "Unlimited Connections",
      "100+ Locations",
      "2TB Bandwidth",
      "24/7 Dedicated Support",
      "All Protocols Supported",
      "Custom IP Rotation",
      "Advanced Dashboard",
      "Full API Access",
      "Dedicated IPs",
      "Custom Solutions"
    ],
    cta: "Contact Sales",
    highlighted: false
  }
];

export function PricingSection() {
  return (
    <section id="pricing" className="py-24 bg-dark-300">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Simple, <span className="gradient-text">Transparent</span> Pricing
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Choose the perfect plan for your needs. No hidden fees or surprises.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <div
              key={index}
              className={`rounded-xl overflow-hidden card-shadow ${plan.highlighted
                  ? "border-2 border-proxymarket-500 relative"
                  : "border border-white/10"
                }`}
            >
              {plan.highlighted && (
                <div className="absolute top-0 right-0 mt-4 mr-4">
                  <span className="gradient-bg px-3 py-1 rounded-full text-xs font-semibold uppercase">
                    Most Popular
                  </span>
                </div>
              )}

              <div className={`p-8 ${plan.highlighted ? "bg-dark-200" : "bg-dark-300"}`}>
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-gray-400 mb-4">{plan.description}</p>
                <div className="flex items-end mb-6">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-gray-400 ml-2">/month</span>
                </div>

                <Button
                  className={`w-full ${plan.highlighted ? "gradient-bg" : ""}`}
                  variant={plan.highlighted ? "default" : "outline"}
                  asChild
                >
                  <Link href="/register">{plan.cta}</Link>
                </Button>
              </div>

              <div className={`p-8 bg-dark-400 border-t ${plan.highlighted ? "border-t-proxymarket-500/50" : "border-t-white/5"}`}>
                <ul className="space-y-4">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <Check className="h-5 w-5 text-proxymarket-500 mr-2 shrink-0 mt-0.5" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

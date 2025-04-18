
import { Container } from "@/components/ui/container";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Alex Johnson",
    role: "Marketing Manager",
    company: "GrowthLabs",
    content: "PROXYMARKET has been a game-changer for our marketing campaigns. The reliable connections and global coverage have significantly improved our data collection.",
    stars: 5
  },
  {
    name: "Sarah Chen",
    role: "E-commerce Consultant",
    company: "ShopifyPlus",
    content: "After trying several proxy providers, PROXYMARKET stands out for its exceptional speed and customer support. Their 5G proxies are truly top-notch.",
    stars: 5
  },
  {
    name: "Michael Rodriguez",
    role: "Security Analyst",
    company: "SecureNetworks",
    content: "The anonymity and security features of PROXYMARKET exceed industry standards. We've integrated their solutions across our entire security infrastructure.",
    stars: 4
  }
];

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-dark-300">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            What Our <span className="gradient-text">Customers</span> Say
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Trusted by businesses worldwide for reliable proxy solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index}
              className="bg-dark-400 rounded-xl p-8 border border-white/5 hover:border-proxymarket-500/50 transition-colors duration-300 card-shadow"
            >
              {/* Stars */}
              <div className="flex mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i}
                    className={`h-5 w-5 ${i < testimonial.stars ? "text-proxymarket-500 fill-proxymarket-500" : "text-gray-600"}`}
                  />
                ))}
              </div>
              
              <p className="text-gray-300 mb-6">"{testimonial.content}"</p>
              
              <div>
                <p className="font-bold">{testimonial.name}</p>
                <p className="text-gray-400 text-sm">{testimonial.role}, {testimonial.company}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

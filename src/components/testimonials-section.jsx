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
    stars: 5
  }
];

export function TestimonialsSection() {
  return (
    <section className="py-24 bg-[#1a1e2b]">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            What Our <span className="text-[#bf3c1f]">Customers</span> Say
          </h2>
          <p className="text-xl text-[#959ba8] max-w-2xl mx-auto">
            Trusted by businesses worldwide for reliable proxy solutions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="bg-[#12151c] rounded-xl p-8 border border-[#242d3d] hover:border-[#bf3c1f]/50 transition-all duration-300 hover:scale-[1.02] flex flex-col h-full"
            >
              {/* Stars */}
              <div className="flex mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 text-[#bf3c1f] fill-[#bf3c1f]"
                  />
                ))}
              </div>

              <p className="text-[#f8fafc] flex-grow">"{testimonial.content}"</p>

              {/* Orange separator line */}
              <div className="h-[1px] w-full bg-gradient-to-r from-[#bf3c1f] via-[#bf3c1f] to-[#bf3c1f]/10 my-6"></div>

              <div>
                <p className="font-semibold text-[#f8fafc] mb-1">{testimonial.name}</p>
                <p className="text-[#959ba8] text-sm">{testimonial.role}, {testimonial.company}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

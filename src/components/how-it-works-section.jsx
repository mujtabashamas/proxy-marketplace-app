
import { Container } from "@/components/ui/container";
import { MousePointer, CreditCard, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: <MousePointer className="h-8 w-8 text-proxymarket-500" />,
    title: "Select Your Plan",
    description: "Choose the proxy plan that best suits your needs and requirements."
  },
  {
    icon: <CreditCard className="h-8 w-8 text-proxymarket-500" />,
    title: "Complete Purchase",
    description: "Quickly and securely pay for your plan with multiple payment options."
  },
  {
    icon: <BarChart3 className="h-8 w-8 text-proxymarket-500" />,
    title: "Manage & Use",
    description: "Access your proxies through our intuitive dashboard and start browsing."
  }
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-dark-200">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            How It <span className="gradient-text">Works</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Get started with PROXYMARKET in three simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center">
              <div className="relative">
                <div className="bg-dark-300 border border-white/10 w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-6 relative z-10">
                  {step.icon}
                </div>
                
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-10 left-[60%] w-full h-[2px] bg-gradient-to-r from-proxymarket-500 to-transparent" />
                )}
                
                {/* Step number */}
                <div className="absolute top-0 right-0 transform translate-x-1/3 -translate-y-1/3 bg-proxymarket-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-gray-400">{step.description}</p>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-gray-300 text-lg">
            Need help getting started? Our support team is available 24/7.
          </p>
        </div>
      </Container>
    </section>
  );
}

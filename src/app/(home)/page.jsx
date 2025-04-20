import { HeroSection } from "@/components/hero-section";
import { FeaturesSection } from "@/components/features-section";
import { PricingSection } from "@/components/pricing-section";
import { HowItWorksSection } from "@/components/how-it-works-section";
import { TestimonialsSection } from "@/components/testimonials-section";
import { FAQSection } from "@/components/faq-section";

const Page = () => {
  return (
    <div className="bg-[#1a1e2b]">
      <div className="bg-[#1a1e2b]">
        <HeroSection />
      </div>
      <div className="bg-[#12151c]">
        <FeaturesSection />
      </div>
      <div className="bg-[#12151c]">
        <HowItWorksSection />
      </div>
      <div className="bg-[#1a1e2b]">
        <PricingSection />
      </div>
      <div className="bg-[#1a1e2b]">
        <TestimonialsSection />
      </div>
      <div className="bg-[#12151c]">
        <FAQSection />
      </div>
    </div>
  );
};

export default Page;

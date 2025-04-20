"use client"
import { useState } from "react";
import { Container } from "@/components/ui/container";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What are 5G mobile proxies?",
    answer: "5G mobile proxies are IP addresses assigned by mobile carriers that use the latest 5G technology. They offer high speeds, reliability, and are less likely to be detected or blocked compared to datacenter proxies."
  },
  {
    question: "How do I connect to your proxies?",
    answer: "After purchasing a plan, you'll receive access to our dashboard where you can find your proxy credentials. You can then configure your browser, software, or applications to use these proxies with the provided connection details."
  },
  {
    question: "Do you offer a free trial?",
    answer: "Yes, we offer a limited free trial for new customers to test our service. Contact our support team to set up your trial account."
  },
  {
    question: "Can I get dedicated IPs?",
    answer: "Yes, dedicated IPs are available with our Enterprise plan. You'll have exclusive access to specific IP addresses that no other customers will use."
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept credit/debit cards, PayPal, Bitcoin, and other cryptocurrencies for maximum privacy and convenience."
  },
  {
    question: "Do you have a refund policy?",
    answer: "Yes, we offer a 7-day money-back guarantee if you're not satisfied with our services. Some restrictions may apply."
  }
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-24 bg-dark-200">
      <Container>
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Find answers to the most common questions about our services.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className={`mb-4 border rounded-lg overflow-hidden ${openIndex === index
                ? "border-proxymarket-500/50 bg-[#1a1e2b]"
                : "border-white/5 bg-[#242d3d]"
                }`}
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="flex justify-between items-center w-full p-6 text-left"
              >
                <span className="text-lg font-medium">{faq.question}</span>
                <ChevronDown
                  className={`h-5 w-5 text-proxymarket-500 transition-transform ${openIndex === index ? "transform rotate-180" : ""
                    }`}
                />
              </button>

              {openIndex === index && (
                <div className="p-6 pt-0 text-gray-300">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section >
  );
}

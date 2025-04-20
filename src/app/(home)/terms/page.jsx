import { Container } from "@/components/ui/container";

const Terms = () => {
  return (
    <>
      {/* Hero */}
      <section className="py-16 bg-[#1a1e2b]">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[#f8fafc]">
              Terms of <span className="text-[#bf3c1f]">Service</span>
            </h1>
            <p className="text-xl text-[#959ba8]">
              Last updated: April 15, 2023
            </p>
          </div>
        </Container>
      </section>

      {/* Terms of Service Content */}
      <section className="py-16 bg-[#12151c]">
        <Container>
          <div className="max-w-4xl mx-auto bg-[#1a1e2b] rounded-xl p-8 border border-[#242d3d]">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Introduction</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  These Terms of Service ("Terms") govern your use of the PROXYMARKET website and proxy services (the "Service") operated by PROXYMARKET ("we", "our", or "us").
                </p>
                <p className="text-[#959ba8] leading-relaxed">
                  By accessing or using the Service, you agree to be bound by these Terms. If you disagree with any part of the Terms, then you may not access the Service.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Accounts</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.
                </p>
                <p className="text-[#959ba8] leading-relaxed">
                  You are responsible for safeguarding the password you use to access the Service and for any activities or actions under your password.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Subscription and Payments</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  Some features of the Service require a subscription. You agree to pay the fees for the selected subscription plan.
                </p>
                <p className="text-[#959ba8] leading-relaxed">
                  Subscriptions are automatically renewed unless canceled before the renewal date. You may cancel your subscription at any time through your account settings.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Acceptable Use</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  You agree to use the Service only for lawful purposes and in accordance with these Terms. You agree not to use the Service:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-[#959ba8]">
                  <li>In any way that violates any applicable federal, state, local, or international law or regulation</li>
                  <li>For the purpose of exploiting, harming, or attempting to exploit or harm minors in any way</li>
                  <li>To send unsolicited advertising or promotional material, or any other form of spam</li>
                  <li>To engage in any activity that disrupts, damages, or gains unauthorized access to any service, network, or data</li>
                  <li>To distribute malware or other harmful software</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Service Limitations</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We do not guarantee that the Service will be available at all times. We reserve the right to suspend or terminate the Service without notice.
                </p>
                <p className="text-[#959ba8] leading-relaxed">
                  We may impose limits on bandwidth usage, connection time, and other features of the Service based on your subscription plan.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Intellectual Property</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  The Service and its original content, features, and functionality are and will remain the exclusive property of PROXYMARKET and its licensors.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Termination</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We may terminate or suspend your account immediately, without prior notice, for any reason, including if you breach the Terms.
                </p>
                <p className="text-[#959ba8] leading-relaxed">
                  Upon termination, your right to use the Service will immediately cease. All provisions of the Terms that by their nature should survive termination shall survive.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Limitation of Liability</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  In no event shall PROXYMARKET, its directors, employees, partners, agents, suppliers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or other intangible losses.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Changes to Terms</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We reserve the right to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days' notice prior to any new terms taking effect.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Governing Law</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  These Terms shall be governed and construed in accordance with the laws of the United States, without regard to its conflict of law provisions.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">Contact Us</h2>
                <p className="text-[#959ba8] leading-relaxed">
                  If you have any questions about these Terms, please contact us at{" "}
                  <a href="mailto:legal@example.com" className="text-[#bf3c1f] hover:text-[#a83519] transition-colors">
                    legal@example.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
};

export default Terms;

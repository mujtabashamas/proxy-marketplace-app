import { Container } from "@/components/ui/container";

const Terms = () => {
  return (
    <>
      {/* Hero */}
      <section className="py-16 bg-dark-300">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Terms of <span className="gradient-text">Service</span>
            </h1>
            <p className="text-xl text-gray-300">
              Last updated: April 15, 2023
            </p>
          </div>
        </Container>
      </section>

      {/* Terms of Service Content */}
      <section className="py-16 bg-dark-200">
        <Container>
          <div className="max-w-4xl mx-auto bg-dark-300 rounded-xl p-8 border border-white/5 card-shadow">
            <div className="prose prose-lg prose-invert max-w-none">
              <h2>Introduction</h2>
              <p>
                These Terms of Service ("Terms") govern your use of the PROXYMARKET website and proxy services (the "Service") operated by PROXYMARKET ("we", "our", or "us").
              </p>
              <p>
                By accessing or using the Service, you agree to be bound by these Terms. If you disagree with any part of the Terms, then you may not access the Service.
              </p>

              <h2>Accounts</h2>
              <p>
                When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account.
              </p>
              <p>
                You are responsible for safeguarding the password you use to access the Service and for any activities or actions under your password.
              </p>

              <h2>Subscription and Payments</h2>
              <p>
                Some features of the Service require a subscription. You agree to pay the fees for the selected subscription plan.
              </p>
              <p>
                Subscriptions are automatically renewed unless canceled before the renewal date. You may cancel your subscription at any time through your account settings.
              </p>

              <h2>Acceptable Use</h2>
              <p>
                You agree to use the Service only for lawful purposes and in accordance with these Terms. You agree not to use the Service:
              </p>
              <ul>
                <li>In any way that violates any applicable federal, state, local, or international law or regulation</li>
                <li>For the purpose of exploiting, harming, or attempting to exploit or harm minors in any way</li>
                <li>To send unsolicited advertising or promotional material, or any other form of spam</li>
                <li>To engage in any activity that disrupts, damages, or gains unauthorized access to any service, network, or data</li>
                <li>To distribute malware or other harmful software</li>
              </ul>

              <h2>Service Limitations</h2>
              <p>
                We do not guarantee that the Service will be available at all times. We reserve the right to suspend or terminate the Service without notice.
              </p>
              <p>
                We may impose limits on bandwidth usage, connection time, and other features of the Service based on your subscription plan.
              </p>

              <h2>Intellectual Property</h2>
              <p>
                The Service and its original content, features, and functionality are and will remain the exclusive property of PROXYMARKET and its licensors.
              </p>

              <h2>Termination</h2>
              <p>
                We may terminate or suspend your account immediately, without prior notice, for any reason, including if you breach the Terms.
              </p>
              <p>
                Upon termination, your right to use the Service will immediately cease. All provisions of the Terms that by their nature should survive termination shall survive.
              </p>

              <h2>Limitation of Liability</h2>
              <p>
                In no event shall PROXYMARKET, its directors, employees, partners, agents, suppliers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or other intangible losses.
              </p>

              <h2>Changes to Terms</h2>
              <p>
                We reserve the right to modify or replace these Terms at any time. If a revision is material, we will provide at least 30 days' notice prior to any new terms taking effect.
              </p>

              <h2>Governing Law</h2>
              <p>
                These Terms shall be governed and construed in accordance with the laws of the United States, without regard to its conflict of law provisions.
              </p>

              <h2>Contact Us</h2>
              <p>
                If you have any questions about these Terms, please contact us at legal@example.com.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
};

export default Terms;

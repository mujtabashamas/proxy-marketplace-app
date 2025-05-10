import { Container } from "@/components/ui/container";

const Privacy = () => {
  return (
    <>
      {/* Hero */}
      <section className="py-16 bg-[#1a1e2b]">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[#f8fafc]">
              Privacy <span className="text-[#bf3c1f]">Policy</span>
            </h1>
            <p className="text-xl text-[#959ba8]">
              Last updated: April 15, 2023
            </p>
          </div>
        </Container>
      </section>

      {/* Privacy Policy Content */}
      <section className="py-16 bg-[#12151c]">
        <Container>
          <div className="max-w-4xl mx-auto bg-[#1a1e2b] rounded-xl p-8 border border-[#242d3d]">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Introduction
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  PROXYMARKET ("we", "our", or "us") is committed to protecting
                  your privacy. This Privacy Policy explains how we collect,
                  use, and disclose your information when you use our website
                  and proxy services.
                </p>
                <p className="text-[#959ba8] leading-relaxed">
                  By accessing or using our services, you agree to the
                  collection and use of information in accordance with this
                  policy.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Information We Collect
                </h2>
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold text-[#f8fafc]">
                    Personal Information
                  </h3>
                  <p className="text-[#959ba8] leading-relaxed">
                    When you create an account, purchase our services, or
                    contact our support team, we may collect personal
                    information such as:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-[#959ba8]">
                    <li>Name</li>
                    <li>Email address</li>
                    <li>Billing information</li>
                    <li>IP address</li>
                  </ul>
                </div>

                <div className="space-y-4 mt-6">
                  <h3 className="text-xl font-semibold text-[#f8fafc]">
                    Usage Data
                  </h3>
                  <p className="text-[#959ba8] leading-relaxed">
                    We may collect usage data such as:
                  </p>
                  <ul className="list-disc pl-6 space-y-2 text-[#959ba8]">
                    <li>Bandwidth usage</li>
                    <li>Connection timestamps</li>
                    <li>Service performance metrics</li>
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  How We Use Your Information
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We use the collected information for various purposes,
                  including:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-[#959ba8]">
                  <li>Providing and maintaining our services</li>
                  <li>Processing payments and billing</li>
                  <li>Notifying you about changes to our services</li>
                  <li>Providing customer support</li>
                  <li>Monitoring and improving our services</li>
                  <li>
                    Detecting, preventing, and addressing technical issues
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Data Retention
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We retain your personal information only for as long as
                  necessary to fulfill the purposes outlined in this Privacy
                  Policy, unless a longer retention period is required by law.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Data Security
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We implement appropriate security measures to protect your
                  personal information against unauthorized access, alteration,
                  disclosure, or destruction. However, no method of transmission
                  over the Internet or electronic storage is 100% secure, and we
                  cannot guarantee absolute security.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Third-Party Services
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We may use third-party services to facilitate our service,
                  process payments, or analyze how our service is used. These
                  third parties have access to your personal information only to
                  perform these tasks on our behalf and are obligated not to
                  disclose or use it for any other purpose.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Your Rights
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  Depending on your location, you may have certain rights
                  regarding your personal information, including:
                </p>
                <ul className="list-disc pl-6 space-y-2 text-[#959ba8]">
                  <li>Right to access your personal information</li>
                  <li>Right to rectification of inaccurate data</li>
                  <li>Right to erasure of your personal information</li>
                  <li>Right to restrict processing</li>
                  <li>Right to data portability</li>
                  <li>Right to object to processing</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Children's Privacy
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  Our services are not directed to individuals under 18. We do
                  not knowingly collect personal information from children. If
                  we discover that a child has provided us with personal
                  information, we will delete it immediately.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Changes to This Privacy Policy
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  We may update our Privacy Policy from time to time. We will
                  notify you of any changes by posting the new Privacy Policy on
                  this page and updating the "Last updated" date.
                </p>
              </div>

              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Contact Us
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  If you have any questions about this Privacy Policy, please
                  contact us at{" "}
                  <a
                    href="mailto:privacy@example.com"
                    className="text-[#bf3c1f] hover:text-[#a83519] transition-colors"
                  >
                    privacy@example.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
      <a
        href="https://t.me/your_channel"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-50 p-2 rounded-full bg-[#0088cc] hover:bg-[#0077b5] transition-all duration-300 shadow-lg hover:shadow-xl"
        aria-label="Join us on Telegram"
      >
        <svg
          className="w-5 h-5 text-white"
          fill="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.14.18-.357.223-.535.223l.19-2.694 4.904-4.43c.213-.19-.047-.295-.327-.105L9.32 13.617l-2.53-.786c-.55-.172-.56-.557.127-.824l9.873-3.801c.456-.204.856.11.104.015z" />
        </svg>
      </a>
    </>
  );
};

export default Privacy;

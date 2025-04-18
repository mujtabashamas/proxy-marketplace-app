import { Container } from "@/components/ui/container";

const Privacy = () => {
  return (
    <>
      {/* Hero */}
      <section className="py-16 bg-dark-300">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Privacy <span className="gradient-text">Policy</span>
            </h1>
            <p className="text-xl text-gray-300">
              Last updated: April 15, 2023
            </p>
          </div>
        </Container>
      </section>

      {/* Privacy Policy Content */}
      <section className="py-16 bg-dark-200">
        <Container>
          <div className="max-w-4xl mx-auto bg-dark-300 rounded-xl p-8 border border-white/5 card-shadow">
            <div className="prose prose-lg prose-invert max-w-none">
              <h2>Introduction</h2>
              <p>
                PROXYMARKET ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and disclose your information when you use our website and proxy services.
              </p>
              <p>
                By accessing or using our services, you agree to the collection and use of information in accordance with this policy.
              </p>

              <h2>Information We Collect</h2>
              <h3>Personal Information</h3>
              <p>
                When you create an account, purchase our services, or contact our support team, we may collect personal information such as:
              </p>
              <ul>
                <li>Name</li>
                <li>Email address</li>
                <li>Billing information</li>
                <li>IP address</li>
              </ul>

              <h3>Usage Data</h3>
              <p>
                We may collect usage data such as:
              </p>
              <ul>
                <li>Bandwidth usage</li>
                <li>Connection timestamps</li>
                <li>Service performance metrics</li>
              </ul>

              <h2>How We Use Your Information</h2>
              <p>We use the collected information for various purposes, including:</p>
              <ul>
                <li>Providing and maintaining our services</li>
                <li>Processing payments and billing</li>
                <li>Notifying you about changes to our services</li>
                <li>Providing customer support</li>
                <li>Monitoring and improving our services</li>
                <li>Detecting, preventing, and addressing technical issues</li>
              </ul>

              <h2>Data Retention</h2>
              <p>
                We retain your personal information only for as long as necessary to fulfill the purposes outlined in this Privacy Policy, unless a longer retention period is required by law.
              </p>

              <h2>Data Security</h2>
              <p>
                We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot guarantee absolute security.
              </p>

              <h2>Third-Party Services</h2>
              <p>
                We may use third-party services to facilitate our service, process payments, or analyze how our service is used. These third parties have access to your personal information only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
              </p>

              <h2>Your Rights</h2>
              <p>
                Depending on your location, you may have certain rights regarding your personal information, including:
              </p>
              <ul>
                <li>Right to access your personal information</li>
                <li>Right to rectification of inaccurate data</li>
                <li>Right to erasure of your personal information</li>
                <li>Right to restrict processing</li>
                <li>Right to data portability</li>
                <li>Right to object to processing</li>
              </ul>

              <h2>Children's Privacy</h2>
              <p>
                Our services are not directed to individuals under 18. We do not knowingly collect personal information from children. If we discover that a child has provided us with personal information, we will delete it immediately.
              </p>

              <h2>Changes to This Privacy Policy</h2>
              <p>
                We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last updated" date.
              </p>

              <h2>Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, please contact us at privacy@example.com.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
};

export default Privacy;

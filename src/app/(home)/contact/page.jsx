import { Container } from "@/components/ui/container";

const Contact = () => {
  return (
    <>
      {/* Hero */}
      <section className="py-20 bg-[#1a1e2b]">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-[#f8fafc]">
              Contact <span className="text-[#bf3c1f]">Us</span>
            </h1>
            <p className="text-xl text-[#959ba8] mb-8">
              Have questions or need assistance? Our team is here to help you.
            </p>
          </div>
        </Container>
      </section>

      {/* Contact Information */}
      <section className="py-20 bg-[#12151c]">
        <Container>
          <div className="max-w-2xl mx-auto bg-[#1a1e2b] rounded-xl p-8 border border-[#242d3d]">
            <div className="space-y-8 text-center">
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-[#f8fafc]">
                  Connect with Us on Telegram
                </h2>
                <p className="text-[#959ba8] leading-relaxed">
                  For the fastest response and real-time support, reach out to
                  us on Telegram. Our support team is available 24/7 to assist
                  you.
                </p>
              </div>

              <div className="flex flex-col items-center justify-center space-y-6">
                <div className="w-16 h-16 bg-[#bf3c1f]/10 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-[#bf3c1f]"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                  </svg>
                </div>
                <div className="space-y-4">
                  <a
                    href="https://t.me/your_channel"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center px-6 py-3 text-lg font-medium text-[#f8fafc] bg-[#bf3c1f] rounded-lg hover:bg-[#a83519] transition-colors"
                  >
                    <svg
                      className="w-5 h-5 mr-2"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                    </svg>
                    Contact Support on Telegram
                  </a>
                  <p className="text-[#959ba8]">Username: @your_support</p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-[#f8fafc]">
                  Support Hours
                </h3>
                <p className="text-[#959ba8] leading-relaxed">
                  Our support team is available 24 hours a day, 7 days a week.
                  We typically respond within minutes to ensure you get the help
                  you need.
                </p>
              </div>

              <div className="pt-6 border-t border-[#242d3d]">
                <p className="text-[#959ba8] text-sm">
                  For business inquiries only:{" "}
                  <a
                    href="mailto:business@example.com"
                    className="text-[#bf3c1f] hover:text-[#a83519] transition-colors"
                  >
                    business@example.com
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

export default Contact;

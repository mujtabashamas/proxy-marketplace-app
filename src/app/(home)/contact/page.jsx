
import { Container } from "@/components/ui/container";
import { ContactForm } from "@/components/contact-form";

const Contact = () => {
  return (
    <>
      {/* Hero */}
      <section className="py-20 bg-dark-300">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Contact <span className="gradient-text">Us</span>
            </h1>
            <p className="text-xl text-gray-300">
              Have questions or need assistance? Our team is here to help you.
            </p>
          </div>
        </Container>
      </section>

      {/* Contact Form Section */}
      <section className="py-20 bg-dark-200">
        <Container>
          <ContactForm />
        </Container>
      </section>

      {/* Map Section */}
      <section className="py-20 bg-dark-300">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Our Location</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Visit our headquarters or reach out to us online
            </p>
          </div>

          <div className="border border-white/10 rounded-xl overflow-hidden h-[400px] card-shadow">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3153.0969324274644!2d-122.4026639!3d37.7909676!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808580f18d8c6ea7%3A0x29c0b5a5f6c3695!2sFerry%20Building!5e0!3m2!1sen!2sus!4v1650000000000!5m2!1sen!2sus"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="PROXYMARKET Headquarters Location"
            ></iframe>
          </div>
        </Container>
      </section>
    </>
  );
};

export default Contact;

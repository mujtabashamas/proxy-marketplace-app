
import { Container } from "@/components/ui/container";
import { Globe, Shield, Users, Award } from "lucide-react";

const About = () => {
  return (
    <>
      <section className="py-20 bg-dark-300">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              About <span className="gradient-text">PROXYMARKET</span>
            </h1>
            <p className="text-xl text-gray-300">
              We're on a mission to provide the most reliable, secure, and high-performance proxy solutions for businesses and individuals worldwide.
            </p>
          </div>
        </Container>
      </section>

      {/* Our Story */}
      <section className="py-20 bg-dark-200">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Our Story</h2>
              <p className="text-gray-300 mb-4">
                Founded in 2018, PROXYMARKET began with a simple goal: to create a proxy service that actually delivers on its promises. Our founders, experienced in network security and infrastructure, were frustrated with the unreliable proxy solutions available on the market.
              </p>
              <p className="text-gray-300 mb-4">
                What started as a small operation has grown into one of the most trusted proxy providers in the industry. Today, we serve thousands of clients across the globe, from individual users to Fortune 500 companies.
              </p>
              <p className="text-gray-300">
                Our commitment to quality, transparency, and customer satisfaction remains at the core of everything we do. We continuously invest in our infrastructure to ensure we're providing the fastest, most secure proxy solutions possible.
              </p>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-proxymarket-500/20 blur-3xl rounded-full"></div>
              <img
                src="/lovable-uploads/00000000-0000-0000-0000-000000000000.png"
                alt="PROXYMARKET Team"
                className="relative z-10 rounded-xl shadow-xl w-full"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-20 bg-dark-300">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Our Values</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              The principles that guide everything we do at PROXYMARKET
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Shield className="h-8 w-8 text-proxymarket-500" />,
                title: "Security First",
                description: "We never compromise on security. Every feature and update is designed with your privacy and protection in mind."
              },
              {
                icon: <Users className="h-8 w-8 text-proxymarket-500" />,
                title: "Customer Focused",
                description: "Our success is measured by your satisfaction. We're dedicated to providing exceptional support and service."
              },
              {
                icon: <Award className="h-8 w-8 text-proxymarket-500" />,
                title: "Excellence",
                description: "We strive for excellence in everything we do, from our infrastructure to our customer interactions."
              },
              {
                icon: <Globe className="h-8 w-8 text-proxymarket-500" />,
                title: "Global Mindset",
                description: "We embrace diversity and think globally, offering solutions that work for customers around the world."
              }
            ].map((value, index) => (
              <div key={index} className="bg-dark-400 rounded-xl p-8 border border-white/5 hover:border-proxymarket-500/50 transition-colors duration-300">
                <div className="bg-dark-300 rounded-full w-16 h-16 flex items-center justify-center mb-6">
                  {value.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{value.title}</h3>
                <p className="text-gray-400">{value.description}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Team */}
      <section className="py-20 bg-dark-200">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Our Team</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Meet the experts behind PROXYMARKET
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                name: "Alex Thompson",
                role: "Founder & CEO",
                bio: "Network security expert with 15+ years of experience in the industry.",
                image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80"
              },
              {
                name: "Sarah Chen",
                role: "CTO",
                bio: "Former cybersecurity researcher with a passion for building scalable infrastructure.",
                image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80"
              },
              {
                name: "Michael Rodriguez",
                role: "Head of Support",
                bio: "Dedicated to providing world-class customer service and technical support.",
                image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-4.0.3&auto=format&fit=crop&w=256&q=80"
              }
            ].map((member, index) => (
              <div key={index} className="bg-dark-300 rounded-xl overflow-hidden border border-white/5 hover:border-proxymarket-500/50 transition-colors duration-300">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-full h-64 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-1">{member.name}</h3>
                  <p className="text-proxymarket-500 mb-4">{member.role}</p>
                  <p className="text-gray-400">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
};

export default About;

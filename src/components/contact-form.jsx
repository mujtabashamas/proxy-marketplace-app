"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export function ContactForm() {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(true);
      setFormState({
        name: "",
        email: "",
        subject: "",
        message: ""
      });

      // Reset success message after a delay
      setTimeout(() => setSubmitSuccess(false), 5000);
    }, 1500);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
      <div>
        <h3 className="text-2xl font-bold mb-6">Get in Touch</h3>
        <p className="text-gray-400 mb-8">
          Have questions about our proxy solutions? Fill out the form and our team will get back to you as soon as possible.
        </p>

        <div className="space-y-6">
          <div className="flex items-start">
            <Mail className="h-6 w-6 text-proxymarket-500 mr-4 mt-1" />
            <div>
              <h4 className="font-medium">Email Us</h4>
              <p className="text-gray-400">support@example.com</p>
            </div>
          </div>

          <div className="flex items-start">
            <Phone className="h-6 w-6 text-proxymarket-500 mr-4 mt-1" />
            <div>
              <h4 className="font-medium">Call Us</h4>
              <p className="text-gray-400">+1 (555) 123-4567</p>
            </div>
          </div>

          <div className="flex items-start">
            <MapPin className="h-6 w-6 text-proxymarket-500 mr-4 mt-1" />
            <div>
              <h4 className="font-medium">Office</h4>
              <p className="text-gray-400">
                123 Proxy Street<br />
                San Francisco, CA 94105<br />
                United States
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-dark-400 p-6 rounded-xl border border-white/10">
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-2">
                Your Name
              </label>
              <Input
                id="name"
                name="name"
                value={formState.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="bg-dark-300 border-white/10"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-2">
                Email Address
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formState.email}
                onChange={handleChange}
                placeholder="john@example.com"
                required
                className="bg-dark-300 border-white/10"
              />
            </div>

            <div>
              <label htmlFor="subject" className="block text-sm font-medium mb-2">
                Subject
              </label>
              <Input
                id="subject"
                name="subject"
                value={formState.subject}
                onChange={handleChange}
                placeholder="How can we help?"
                required
                className="bg-dark-300 border-white/10"
              />
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-2">
                Message
              </label>
              <Textarea
                id="message"
                name="message"
                value={formState.message}
                onChange={handleChange}
                placeholder="Your message here..."
                rows={5}
                required
                className="bg-dark-300 border-white/10"
              />
            </div>

            <Button
              type="submit"
              className="gradient-bg w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                "Sending..."
              ) : (
                <>
                  Send Message <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            {submitSuccess && (
              <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-md text-green-500 text-center">
                Thank you! Your message has been sent.
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

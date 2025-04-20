"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle password reset logic here
    console.log("Password reset requested for:", email);
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="bg-[#1a1e2b] border border-[#242d3d] p-8 rounded-xl max-w-md w-full mx-auto">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-[#bf3c1f]/10 rounded-full flex items-center justify-center mx-auto">
            <svg className="w-8 h-8 text-[#bf3c1f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-[#f8fafc]">Check Your Email</h2>
          <p className="text-[#959ba8] leading-relaxed">
            We've sent password reset instructions to <span className="text-[#f8fafc]">{email}</span>. Please check your email inbox.
          </p>
          <div className="pt-6">
            <Link
              href="/login"
              className="text-[#bf3c1f] hover:text-[#a83519] transition-colors text-sm"
            >
              Return to login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1a1e2b] border border-[#242d3d] p-8 rounded-xl max-w-md w-full mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#f8fafc]">Reset Password</h2>
        <p className="text-[#959ba8] mt-2">
          Enter your email address and we'll send you instructions to reset your password.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-2 text-[#f8fafc]">
            Email Address
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50"
          />
        </div>

        <Button
          type="submit"
          className="w-full bg-[#bf3c1f] hover:bg-[#a83519] text-[#f8fafc] transition-colors"
          size="lg"
        >
          Send Reset Instructions
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-[#959ba8]">
          Remember your password?{" "}
          <Link href="/login" className="text-[#bf3c1f] hover:text-[#a83519] transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
} 
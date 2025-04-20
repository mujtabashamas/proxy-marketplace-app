"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';
import { Eye, EyeOff } from "lucide-react";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle login logic here
    console.log("Login form submitted:", formData);
  };

  return (
    <div className="bg-[#1a1e2b] border border-[#242d3d] p-8 rounded-xl max-w-md w-full mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#f8fafc]">Welcome Back</h2>
        <p className="text-[#959ba8] mt-2">Log in to access your PROXYMARKET account</p>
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
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-2 text-[#f8fafc]">
            Password
          </label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              className="bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#959ba8] hover:text-[#f8fafc] transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>
          <div className="flex justify-end mt-2">
            <Link href="/forgot-password" className="text-sm text-[#bf3c1f] hover:text-[#a83519] transition-colors">
              Forgot password?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          className="w-full bg-[#bf3c1f] hover:bg-[#a83519] text-[#f8fafc] transition-colors"
          size="lg"
        >
          Sign In
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-[#959ba8]">
          Don't have an account?{" "}
          <Link href="/register" className="text-[#bf3c1f] hover:text-[#a83519] transition-colors">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

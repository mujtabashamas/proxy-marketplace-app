"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from 'next/link';
import { Eye, EyeOff, Check } from "lucide-react";

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle registration logic here
    console.log("Registration form submitted:", formData);
  };

  const passwordStrength = (password) => {
    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    return strength;
  };

  const strength = passwordStrength(formData.password);
  const passwordsMatch = formData.password === formData.confirmPassword && formData.password !== "";

  return (
    <div className="bg-dark-300 border border-white/10 p-8 rounded-xl max-w-md w-full mx-auto card-shadow">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold">Create Your Account</h2>
        <p className="text-gray-400 mt-2">Get started with PROXYMARKET today</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium mb-2">
            Full Name
          </label>
          <Input
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="John Doe"
            required
            className="bg-dark-400 border-white/10"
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
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
            className="bg-dark-400 border-white/10"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-2">
            Password
          </label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              required
              className="bg-dark-400 border-white/10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-300"
            >
              {showPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Password strength meter */}
          {formData.password && (
            <>
              <div className="mt-2 flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full ${i < strength ? "bg-proxymarket-500" : "bg-gray-600"
                      }`}
                  ></div>
                ))}
              </div>
              <p className="text-xs mt-1 text-gray-400">
                {strength === 0 && "Very weak"}
                {strength === 1 && "Weak"}
                {strength === 2 && "Fair"}
                {strength === 3 && "Good"}
                {strength === 4 && "Strong"}
                {strength === 5 && "Very strong"}
              </p>
            </>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium mb-2">
            Confirm Password
          </label>
          <div className="relative">
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              className="bg-dark-400 border-white/10 pr-10"
            />
            {formData.confirmPassword && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {passwordsMatch ? (
                  <Check className="h-5 w-5 text-green-500" />
                ) : (
                  <span className="text-red-500 text-lg">×</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            required
            className="h-4 w-4 rounded border-gray-300 text-proxymarket-500 focus:ring-proxymarket-500"
          />
          <label htmlFor="terms" className="ml-2 block text-sm text-gray-400">
            I agree to the{" "}
            <Link href="/terms" className="text-proxymarket-500 hover:text-proxymarket-400">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-proxymarket-500 hover:text-proxymarket-400">
              Privacy Policy
            </Link>
          </label>
        </div>

        <Button type="submit" className="gradient-bg w-full" size="lg">
          Create Account
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-gray-400">
          Already have an account?{" "}
          <Link href="/login" className="text-proxymarket-500 hover:text-proxymarket-400">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

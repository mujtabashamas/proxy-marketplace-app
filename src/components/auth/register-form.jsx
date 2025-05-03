'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Eye, EyeOff, Check } from 'lucide-react';
import { register } from '@/lib/api-clients/auth';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (passwordStrength(formData.password) < 3) {
      toast.error('Please use a stronger password');
      return;
    }

    setIsLoading(true);
    try {
      const response = await register(
        formData.fullName,
        formData.email,
        formData.password
      );
      
      if(!response?.data){
        toast.error(response?.error || 'Registration failed. Please try again.');
        return;
      }

      if(response?.data?.isAdmin){
        router.push('/admin');
        return;
      }
      
      toast.success('Registration successful!');
      router.push('/dashboard');
    } catch (error) {
      console.log('error', error);
      toast.error('An error occurred during registration');
    } finally {
      setIsLoading(false);
    }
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
  const passwordsMatch =
    formData.password === formData.confirmPassword && formData.password !== '';

  return (
    <div className='bg-[#1a1e2b] border border-[#242d3d] p-8 rounded-xl max-w-md w-full mx-auto'>
      <div className='text-center mb-8'>
        <h2 className='text-2xl font-bold text-[#f8fafc]'>
          Create Your Account
        </h2>
        <p className='text-[#959ba8] mt-2'>Get started with PROXYMARKET today</p>
      </div>

      <form onSubmit={handleSubmit} className='space-y-6'>
        <div>
          <label
            htmlFor='fullName'
            className='block text-sm font-medium mb-2 text-[#f8fafc]'
          >
            Full Name
          </label>
          <Input
            id='fullName'
            name='fullName'
            value={formData.fullName}
            onChange={handleChange}
            placeholder='John Doe'
            required
            className='bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50'
          />
        </div>

        <div>
          <label
            htmlFor='email'
            className='block text-sm font-medium mb-2 text-[#f8fafc]'
          >
            Email Address
          </label>
          <Input
            id='email'
            name='email'
            type='email'
            value={formData.email}
            onChange={handleChange}
            placeholder='you@example.com'
            required
            className='bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50'
          />
        </div>

        <div>
          <label
            htmlFor='password'
            className='block text-sm font-medium mb-2 text-[#f8fafc]'
          >
            Password
          </label>
          <div className='relative'>
            <Input
              id='password'
              name='password'
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              placeholder='Create a strong password'
              required
              className='bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50 pr-10'
            />
            <button
              type='button'
              onClick={() => setShowPassword(!showPassword)}
              className='absolute right-3 top-1/2 transform -translate-y-1/2 text-[#959ba8] hover:text-[#f8fafc] transition-colors'
            >
              {showPassword ? (
                <EyeOff className='h-5 w-5' />
              ) : (
                <Eye className='h-5 w-5' />
              )}
            </button>
          </div>

          {/* Password strength meter */}
          {formData.password && (
            <>
              <div className='mt-2 flex gap-1'>
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full ${
                      i < strength ? 'bg-[#bf3c1f]' : 'bg-[#242d3d]'
                    }`}
                  ></div>
                ))}
              </div>
              <p className='text-xs mt-1 text-[#959ba8]'>
                {strength === 0 && 'Very weak'}
                {strength === 1 && 'Weak'}
                {strength === 2 && 'Fair'}
                {strength === 3 && 'Good'}
                {strength === 4 && 'Strong'}
                {strength === 5 && 'Very strong'}
              </p>
            </>
          )}
        </div>

        <div>
          <label
            htmlFor='confirmPassword'
            className='block text-sm font-medium mb-2 text-[#f8fafc]'
          >
            Confirm Password
          </label>
          <div className='relative'>
            <Input
              id='confirmPassword'
              name='confirmPassword'
              type={showPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder='Confirm your password'
              required
              className='bg-[#12151c] border-[#242d3d] text-[#f8fafc] placeholder:text-[#959ba8]/50 pr-10'
            />
            {formData.confirmPassword && (
              <div className='absolute right-3 top-1/2 transform -translate-y-1/2'>
                {passwordsMatch ? (
                  <Check className='h-5 w-5 text-emerald-500' />
                ) : (
                  <span className='text-red-500 text-lg'>×</span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className='flex items-center'>
          <input
            id='terms'
            name='terms'
            type='checkbox'
            required
            className='h-4 w-4 rounded border-[#242d3d] bg-[#12151c] text-[#bf3c1f] focus:ring-[#bf3c1f] focus:ring-offset-[#12151c]'
          />
          <label htmlFor='terms' className='ml-2 block text-sm text-[#959ba8]'>
            I agree to the{' '}
            <Link
              href='/terms'
              className='text-[#bf3c1f] hover:text-[#a83519] transition-colors'
            >
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link
              href='/privacy'
              className='text-[#bf3c1f] hover:text-[#a83519] transition-colors'
            >
              Privacy Policy
            </Link>
          </label>
        </div>

        <Button
          type='submit'
          className='w-full bg-[#bf3c1f] hover:bg-[#a83519] text-[#f8fafc] transition-colors'
          size='lg'
          disabled={isLoading}
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

      <div className='mt-8 text-center'>
        <p className='text-[#959ba8]'>
          Already have an account?{' '}
          <Link
            href='/login'
            className='text-[#bf3c1f] hover:text-[#a83519] transition-colors'
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

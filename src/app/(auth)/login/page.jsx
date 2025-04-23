'use client';
// import { Navbar } from '@/app/(auth)/header/page';
import { Footer } from '@/components/footer';
import { Container } from '@/components/ui/container';
import { LoginForm } from '@/components/auth/login-form';
import { useAuth } from '@/context/AuthContext';
import { redirect } from 'next/navigation';
import { useEffect } from 'react';

const Login = () => {
  return (
    <div>
      <LoginForm />
    </div>
  );
};

export default Login;

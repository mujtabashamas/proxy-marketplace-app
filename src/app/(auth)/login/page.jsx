"use client";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/ui/container";
import { LoginForm } from "@/components/auth/login-form";
import { useAuth } from "@/context/AuthContext";
import { redirect } from "next/navigation";
import { useEffect } from "react";

const Login = () => {
  const { user } = useAuth();
  useEffect(() => {
    console.log("user", user);
    if (user) {
      redirect("/");
    }
  }, [user]);

  return (
    <div>
      <LoginForm />
    </div>
  );
};

export default Login;
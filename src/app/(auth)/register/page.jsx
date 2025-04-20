import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/ui/container";
import { RegisterForm } from "@/components/auth/register-form";

const Login = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#12151c]">
      <Navbar />

      <main className="flex-grow py-20">
        <Container>
          <RegisterForm />
        </Container>
      </main>

      <Footer />
    </div>
  );
};

export default Login;
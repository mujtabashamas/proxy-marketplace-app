import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { Container } from "@/components/ui/container";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

const ForgotPassword = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#12151c]">
      <Navbar />

      <main className="flex-grow py-20">
        <Container>
          <ForgotPasswordForm />
        </Container>
      </main>

      <Footer />
    </div>
  );
};

export default ForgotPassword;

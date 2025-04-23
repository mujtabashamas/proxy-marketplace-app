
import Navbar from "@/app/(auth)/header/page";
import { Footer } from "@/components/footer";
import { Container } from "@/components/ui/container";
import { AuthProvider } from "@/context/AuthContext";

const Layout = ({ children }) => {
  return (
    <AuthProvider>
      <div className='min-h-screen flex flex-col bg-[#12151c]'>
        <Navbar />
        <main className='flex-grow py-20'>
          <Container>{children}</Container>
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
};

export default Layout;

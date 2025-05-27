
import Navbar from "@/components/authNav";
import { Footer } from "@/components/footer";
import { Container } from "@/components/ui/container";
import { AuthProvider } from "@/context/AuthContext";
import AdminSidebar from "@/components/admin/AdminSidebar";

const Layout = ({ children }) => {
  return (
    <AuthProvider>
      <div className='min-h-screen flex flex-col bg-[#12151c]'>
        {/* <Navbar /> */}
        <div className="flex h-screen w-screen bg-gradient-to-br from-[#181d28] to-[#23293a] text-white overflow-hidden">
              <AdminSidebar />
        {children}
        </div>
      </div>
    </AuthProvider>
  );
};

export default Layout;
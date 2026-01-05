import type { ReactNode } from "react";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="flex flex-col min-h-screen">
        <NavBar />
        <main >{children}</main>
        <Footer />
      </div>
    </>
  );
}

import type { ReactNode } from "react";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <NavBar />
      <main className="flex-1 bg-muted-background">{children}</main>
      <Footer />
    </>
  );
}

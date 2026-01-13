import type { ReactNode } from "react";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col flex-1">
      <NavBar />
      <main className="flex-1 bg-muted-background pt-14">{children}</main>
      <Footer />
    </div>
  );
}

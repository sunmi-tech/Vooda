import type { ReactNode } from "react";
import NavBar from "../_components/NavBar";
import Footer from "../_components/Footer";
import TopButton from "../_components/ui/TopButton";
import Provider from "../provider";

export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col flex-1">
      {/* <Provider> */}
      <NavBar />
      {/* </Provider> */}
      <main className="flex-1 bg-muted-background pt-14">{children}</main>
      <TopButton />
      <Footer />
    </div>
  );
}

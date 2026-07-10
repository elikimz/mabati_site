import { ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppButton from "./WhatsAppButton";

interface PublicLayoutProps {
  children: ReactNode;
  transparentNav?: boolean;
}

export default function PublicLayout({ children, transparentNav = false }: PublicLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className={transparentNav ? "" : "pt-16"}>
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

import { Outlet } from "react-router";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollUpButton from "@/components/ScrollUpButton";

export default function MainLayout() {
  return (
    <>
      <Navbar />
      <main className="grow">
        <Outlet />
      </main>
      <Footer />
      <ScrollUpButton />
    </>
  );
}

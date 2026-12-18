import { Outlet } from "react-router";
import type { Route } from "./+types/main";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollUpButton from "@/components/ScrollUpButton";

export function loader() {
  return { year: new Date().getFullYear() };
}

export function shouldRevalidate() {
  return false;
}

export default function MainLayout({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <Navbar />
      <main className="grow">
        <Outlet />
      </main>
      <Footer year={loaderData.year} />
      <ScrollUpButton />
    </>
  );
}

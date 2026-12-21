import { useState } from "react";
import { Outlet, useNavigation } from "react-router";
import type { Route } from "./+types/main";
import Footer from "@/components/Footer";
import LoadingOverlay from "@/components/LoadingOverlay";
import Navbar from "@/components/Navbar";
import { PageLoadingContext } from "@/hooks/usePageLoading";
import ScrollUpButton from "@/components/ScrollUpButton";

export function loader() {
  return { year: new Date().getFullYear() };
}

export function shouldRevalidate() {
  return false;
}

export default function MainLayout({ loaderData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const [pendingFetches, setPendingFetches] = useState(0);
  const isLoading = navigation.state === "loading" || pendingFetches > 0;

  return (
    <>
      <Navbar />
      <main className="relative grow" aria-busy={isLoading}>
        <PageLoadingContext value={setPendingFetches}>
          <Outlet />
        </PageLoadingContext>
        <LoadingOverlay show={isLoading} />
      </main>
      <Footer year={loaderData.year} />
      <ScrollUpButton />
    </>
  );
}

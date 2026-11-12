"use client";
import { NavLink } from "react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { Container } from "@/components/Container";
import { useCallback, useEffect, useState } from "react";
import { TextAlignJustify } from "lucide-react";
import logo from "/00_wyss-center-official-logo-black.svg";

export type NavigationSection = {
  title: string;
  href: string;
};

const navigationData: NavigationSection[] = [
  {
    title: "Home",
    href: "/",
  },
  {
    title: "Datasets",
    href: "/datasets",
  },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  const handleResize = useCallback(() => {
    if (window.innerWidth >= 768) setIsOpen(false);
  }, []);

  useEffect(() => {
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [handleResize]);

  return (
    <header className="bg-[url(/ai-hub-header.jpg)] bg-cover bg-center h-100">
      <Container>
        <nav className="pt-20 flex items-center h-fit justify-between gap-3.5 lg:gap-6 bg-transparent border-transparent">
          <NavLink to="/" className="bg-(--color-bg-chrome) p-2 rounded-full">
            <img src={logo} alt="Wyss Center" className="w-32" />
          </NavLink>
          <div>
            <NavigationMenu className="max-sm:hidden bg-(--color-bg-chrome) p-0.5 rounded-full">
              <NavigationMenuList className="flex gap-0">
                {navigationData.map((navItem) => (
                  <NavigationMenuItem key={navItem.title}>
                    <NavigationMenuLink
                      render={<NavLink to={navItem.href} />}
                      className="px-2 lg:px-4 py-2 text-sm font-medium rounded-full hover:text-foreground hover:bg-background outline outline-transparent hover:outline-border hover:shadow-xs transition tracking-normal aria-[current=page]:bg-background aria-[current=page]:text-foreground aria-[current=page]:shadow-xs"
                    >
                      {navItem.title}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          <div className="sm:hidden">
            <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
              <DropdownMenuTrigger className="rounded-full bg-(--color-bg-chrome) border border-border p-2 outline-none flex items-center justify-center cursor-pointer transition-colors">
                <TextAlignJustify size={20} />
                <span className="sr-only">Menu</span>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-56 mt-2">
                {navigationData.map((item) => (
                  <DropdownMenuItem key={item.title}>
                    <NavLink
                      to={item.href}
                      className="w-full cursor-pointer text-sm font-medium"
                    >
                      {item.title}
                    </NavLink>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
        <h1 className="text-5xl font-bold mt-10 text-white">
          AI-Ready Brain Data Platform
        </h1>
      </Container>
    </header>
  );
}

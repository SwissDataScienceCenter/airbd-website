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
import wyssLogo from "/00_wyss-center-official-logo-black.svg";
import wyssLogoWhite from "/01_wyss-center-official-logo-white.svg";
import cantonLogo from "/canton-of-geneva-white.svg";
import hugLogo from "/hug-white.svg";
import sdscLogo from "/sdsc-logo.svg";

export type NavigationSection = {
  title: string;
  href: string;
};

const navigationData: NavigationSection[] = [
  {
    title: "How it works",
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
    <header className="h-125 bg-[url(/ai-hub-header.jpg)] bg-cover bg-center">
      <Container>
        <nav className="mt-6 flex h-fit items-center justify-between gap-3.5 rounded-lg border-transparent bg-(--color-bg-chrome) px-2 py-2 lg:gap-6">
          <NavLink to="/" className="p-2">
            <img src={wyssLogo} alt="Wyss Center" className="w-32" />
          </NavLink>
          <div>
            <NavigationMenu className="max-sm:hidden">
              <NavigationMenuList>
                {navigationData.map((navItem) => (
                  <NavigationMenuItem
                    className="border-r border-(--color-brand)"
                    key={navItem.title}
                  >
                    <NavigationMenuLink
                      render={<NavLink to={navItem.href} />}
                      className="underline [font:var(--type-body)] hover:bg-transparent hover:text-(--color-link-hover) focus:bg-transparent aria-[current=page]:text-(--color-link-hover)"
                    >
                      {navItem.title}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
                <NavigationMenuItem>
                  <NavigationMenuLink
                    render={<NavLink to="/#contact" />}
                    className="px-2 underline [font:var(--type-body)] hover:bg-transparent hover:text-(--color-link-hover) focus:bg-transparent"
                  >
                    Get in contact
                  </NavigationMenuLink>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          <div className="sm:hidden">
            <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
              <DropdownMenuTrigger className="border-border flex cursor-pointer items-center justify-center rounded-full border p-2 transition-colors outline-none">
                <TextAlignJustify size={20} />
                <span className="sr-only">Menu</span>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="mt-2 w-56">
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
        <div className="mt-20 mb-10 text-white [font:var(--type-hero)]">
          <span className="[font:var(--type-hero-bold)]">AI-R</span>eady{" "}
          <span className="[font:var(--type-hero-bold)]">B</span>rain <br />{" "}
          <span className="[font:var(--type-hero-bold)]">D</span>ata Platform
        </div>
        <div className="flex items-center gap-10 border-x-0 border-t-2 border-b-0 border-t-(--color-brand) pt-2 ring-0">
          <span className="text-white [font:var(--type-h2)]">AI Hub</span>
          <img src={hugLogo} alt="HUG" className="w-32" />
          <img src={wyssLogoWhite} alt="Wyss Center" className="w-32" />
          <img src={cantonLogo} alt="Canton of Geneva" className="w-32" />
          <img src={sdscLogo} alt="SDSC" className="w-32" />
        </div>
      </Container>
    </header>
  );
}

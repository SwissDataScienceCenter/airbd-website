import { NavLink } from "react-router";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Container } from "@/components/Container";
import { useCallback, useEffect, useState } from "react";
import { TextAlignJustify, X } from "lucide-react";
import wyssLogo from "/00_wyss-center-official-logo-black.svg";
import wyssLogoWhite from "/01_wyss-center-official-logo-white.svg";
import cantonLogo from "/canton-of-geneva-white.svg";
import hugLogo from "/hug-white.svg";
import sdscLogo from "/sdsc-logo-white.svg";
import sdscLogoInline from "/sdsc-logo-inline-white.svg";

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
  {
    title: "Get in touch",
    href: "/#contact",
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
    <header
      className={cn(
        "h-fit bg-emphasis bg-no-repeat sm:bg-[linear-gradient(90deg,#4B004F_0%,rgba(75,0,79,0.97)_34%,rgba(75,0,79,0.45)_62%,rgba(75,0,79,0.25)_100%),url(/ai-hub-header.jpg)] sm:bg-cover",
        "bg-[linear-gradient(180deg,#4B004F_0%,rgba(75,0,79,0.97)_17%,rgba(75,0,79,0.45)_31%,rgba(75,0,79,0.25)_50%,rgba(75,0,79,0.45)_69%,rgba(75,0,79,0.97)_83%,#4B004F_100%),url(/ai-hub-header.jpg)] bg-size-[100%_100%,1200px_auto] bg-center",
      )}
    >
      <Container>
        <nav className="mt-6 flex h-fit items-center justify-between gap-4 rounded-lg border-transparent bg-chrome px-2 py-2">
          <NavLink to="/" className="p-2">
            <img src={wyssLogo} alt="Wyss Center logo" className="w-32" />
          </NavLink>
          <div>
            <NavigationMenu className="max-sm:hidden">
              <NavigationMenuList>
                {navigationData.map((item, index) => (
                  <NavigationMenuItem
                    className={cn(
                      index < navigationData.length - 1 &&
                        "border-r border-brand",
                    )}
                    key={item.title}
                  >
                    <NavigationMenuLink
                      render={<NavLink to={item.href} />}
                      className={cn(
                        "px-5 py-0 underline type-body hover:bg-transparent hover:text-link-hover focus:bg-transparent",
                        item.href != "/#contact" &&
                          "aria-[current=page]:text-link-hover",
                      )}
                    >
                      {item.title}
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          <div className="sm:hidden">
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger className="flex cursor-pointer items-center justify-center rounded-full p-2 transition-colors outline-none">
                <TextAlignJustify size={20} />
                <span className="sr-only">Menu</span>
              </DialogTrigger>
              <DialogContent
                className="flex h-screen max-w-screen flex-col gap-10 rounded-none bg-chrome px-10 py-10"
                showCloseButton={false}
              >
                <DialogHeader className="flex h-fit flex-row items-center justify-between">
                  <DialogClose
                    render={
                      <NavLink to="/" className="p-2">
                        <img
                          src={wyssLogo}
                          alt="Wyss Center logo"
                          className="w-32"
                        />
                      </NavLink>
                    }
                  />
                  <DialogClose render={<X />} className="cursor-pointer" />
                </DialogHeader>
                <div className="flex flex-col items-start gap-4">
                  {navigationData.map((item) => (
                    <DialogClose
                      key={item.title}
                      render={
                        <NavLink
                          key={item.title}
                          to={item.href}
                          className={cn(
                            "px-5 py-0 underline type-body hover:bg-transparent hover:text-link-hover focus:bg-transparent",
                            item.href != "/#contact" &&
                              "aria-[current=page]:text-link-hover",
                          )}
                        >
                          {item.title}
                        </NavLink>
                      }
                    />
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </nav>
        <div className="mt-20 mb-10 text-white type-display-sm sm:type-display">
          <span className="font-bold">AI-R</span>eady{" "}
          <span className="font-bold">B</span>rain <br />{" "}
          <span className="font-bold">D</span>ata Platform
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-10 border-x-0 border-t border-b-0 border-t-brand pt-2 ring-0 max-sm:hidden">
          <span className="text-white type-h2">AI Hub</span>
          <img src={wyssLogoWhite} alt="Wyss Center logo" width="208px" />
          <img src={sdscLogo} alt="SDSC logo" width="169px" />
          <img src={hugLogo} alt="HUG logo" width="137px" />
          <img src={cantonLogo} alt="Canton of Geneva logo" width="121px" />
        </div>

        <div className="mb-1 flex flex-col items-center gap-10 border-x-0 border-t border-b-0 border-t-brand pt-2 ring-0 sm:hidden">
          <div className="flex flex-row gap-10">
            <span className="text-white type-h2">AI Hub</span>
            <img src={wyssLogoWhite} alt="Wyss Center logo" width="136px" />
          </div>
          <img src={sdscLogoInline} alt="SDSC logo" width="254px" />
          <div className="flex flex-row items-center gap-10">
            <img src={hugLogo} alt="HUG logo" width="115px" />
            <img src={cantonLogo} alt="Canton of Geneva logo" width="94px" />
          </div>
        </div>
      </Container>
    </header>
  );
}

import { NavLink } from "react-router";
import { cn } from "cn";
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
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/Container";
import { useCallback, useEffect, useState } from "react";
import { TextAlignJustify, X } from "lucide-react";
import wyssLogo from "/logo/wyss-center-black.svg";
import wyssLogoWhite from "/logo/wyss-center-white.svg";
import cantonLogo from "/logo/canton-of-geneva-white.svg";
import hugLogo from "/logo/hug-white.svg";
import sdscLogo from "/logo/sdsc-white.svg";
import sdscLogoInline from "/logo/sdsc-inline-white.svg";

export type NavigationSection = {
  title: string;
  href: string;
};

const navigationData: NavigationSection[] = [
  {
    title: "How it works",
    href: "/#how-it-works",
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
    if (window.innerWidth >= 640) setIsOpen(false);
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
                className="inset-0 flex h-dvh max-w-screen translate-none flex-col gap-10 overflow-y-auto rounded-none bg-chrome px-10 py-10"
                showCloseButton={false}
              >
                <DialogHeader className="flex h-fit flex-row items-center justify-between">
                  <DialogTitle className="sr-only">Menu</DialogTitle>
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
                  <DialogClose
                    render={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Close menu"
                      >
                        <X />
                      </Button>
                    }
                  />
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
        <div className="mb-1 flex flex-wrap items-center justify-center gap-10 border-x-0 border-t border-b-0 border-t-brand pt-2 ring-0 sm:justify-start">
          <span className="text-white type-h2">AI Hub</span>
          <img
            src={wyssLogoWhite}
            alt="Wyss Center logo"
            className="w-34 sm:w-52"
          />
          <picture className="flex basis-full justify-center sm:basis-auto">
            <source media="(min-width: 40rem)" srcSet={sdscLogo} width={169} />
            <img src={sdscLogoInline} alt="SDSC logo" width={254} />
          </picture>
          <img src={hugLogo} alt="HUG logo" className="w-28.75 sm:w-34.25" />
          <img
            src={cantonLogo}
            alt="Canton of Geneva logo"
            className="w-23.5 sm:w-30.25"
          />
        </div>
      </Container>
    </header>
  );
}

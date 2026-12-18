import Link from "@/components/Link";
import { Container } from "@/components/Container";
import wyssLogo from "/logo/wyss-center-black.svg";
import ButtonMailto from "@/components/ButtonMailto";
import { Newspaper, User } from "lucide-react";

export default function Footer({ year }: { year: number }) {
  return (
    <footer
      id="footer"
      className="h-fit bg-emphasis bg-(image:--footer-vertical-gradient) sm:bg-(image:--horizontal-gradient)"
    >
      <Container className="py-10">
        <div className="flex flex-col gap-5 text-white sm:flex-row md:gap-25">
          <div className="flex flex-col gap-5">
            <p className="font-bold uppercase">AIR.BD</p>
            <p>AI-Ready Brain Data Platform</p>
          </div>
          <div className="flex flex-col gap-5">
            <p className="font-bold uppercase">Contact</p>
            <div className="grid gap-8 wrap-anywhere sm:grid-cols-2">
              <p>
                <span className="flex flex-row gap-4">
                  <User /> <b>The AIR.BD team</b>
                </span>
                <ButtonMailto email="airbd@wysscenter.ch" />
              </p>
              <p>
                <span className="flex flex-row gap-4">
                  <Newspaper /> <b>Press</b>
                </span>
                <ButtonMailto email="media@wysscenter.ch" />
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 flex h-fit flex-col justify-between gap-4 rounded-lg border-transparent bg-highlight px-6 py-4 sm:flex-row lg:gap-6">
          <img src={wyssLogo} alt="Wyss Center" width={162} />
          <Link
            to="https://wysscenter.ch/contact-us/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Published by the Wyss Center for Bio and Neuroengineering, a
            not-for-profit foundation, Geneva
          </Link>
          <Link to="/privacy">Privacy notice</Link>
          <p>© {year}</p>
        </div>
      </Container>
    </footer>
  );
}

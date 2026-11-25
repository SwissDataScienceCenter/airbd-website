import { Link } from "react-router";
import { Container } from "@/components/Container";
import wyssLogo from "/logo/wyss-center-black.svg";
import ButtonMailto from "@/components/ButtonMailto";
import { Newspaper, User } from "lucide-react";

export default function Footer() {
  return (
    <footer className="h-fit bg-emphasis bg-[linear-gradient(90deg,#4B004F_0%,rgba(75,0,79,0.97)_34%,rgba(75,0,79,0.45)_62%,rgba(75,0,79,0.25)_100%)]">
      <Container className="py-10">
        <div className="flex flex-col justify-between gap-5 text-white sm:flex-row">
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
          <div className="flex flex-col gap-5">
            <p className="font-bold uppercase">Open data</p>
            <p>
              Every record in one file:{" "}
              <Link to="/catalogue.json" className="underline">
                catalogue.json
              </Link>
            </p>
          </div>
        </div>
        <div className="mt-6 flex h-fit flex-col justify-between gap-4 rounded-lg border-transparent bg-chrome-inner px-2 py-4 sm:flex-row lg:gap-6">
          <img src={wyssLogo} alt="Wyss Center" width={162} />
          <Link
            to="https://wysscenter.ch/contact-us/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Published by the Wyss Center for Bio and Neuroengineering, a
            not-for-profit foundation, Geneva
          </Link>
          <Link to="/privacy" className="underline">
            Privacy notice
          </Link>
          <p>© {new Date().getFullYear()}</p>
        </div>
      </Container>
    </footer>
  );
}

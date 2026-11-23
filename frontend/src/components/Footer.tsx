import { Link } from "react-router";
import { Container } from "@/components/Container";
import wyssLogo from "/00_wyss-center-official-logo-black.svg";
import ButtonMailto from "@/components/ButtonMailto";

export default function Footer() {
  return (
    <footer className="h-fit bg-emphasis bg-[linear-gradient(90deg,#4B004F_0%,rgba(75,0,79,0.97)_34%,rgba(75,0,79,0.45)_62%,rgba(75,0,79,0.25)_100%)]">
      <Container className="py-10">
        <div className="grid gap-4 text-white sm:grid-cols-3">
          <div className="flex flex-col gap-5">
            <p className="type-label">About</p>
            <p>
              The platform of the <b>AI-R</b>eady <b>B</b>rain <b>D</b>ata
              Alliance, a programme of the AI Hub
            </p>
            <p>Developed with the Swiss Data Science Center (SDSC)</p>
            <p>Runs on Leonhard Med (LeoMed)</p>
          </div>
          <div className="flex flex-col gap-5">
            <p className="type-label">Took part in a study</p>
            <p>
              This website shows nothing about you. Nothing subject-level is
              published here. Your study team is your contact for anything about
              your data.
            </p>
          </div>
          <div className="flex flex-col gap-5">
            <p className="type-label">Contact</p>
            <p>
              The AIR.BD team: <ButtonMailto email="airbd@wysscenter.ch" />
            </p>
            <p>
              Press: <ButtonMailto email="media@wysscenter.ch" />
            </p>
            <p>
              <Link to="/privacy" className="underline">
                Privacy notice
              </Link>
            </p>
            <p>
              Every record in one file:{" "}
              <Link to="/catalogue.json" className="underline">
                catalogue.json
              </Link>
            </p>
          </div>
        </div>
        <div className="mt-6 flex h-fit flex-col gap-4 rounded-lg border-transparent bg-chrome-inner px-2 py-4 sm:flex-row lg:gap-6">
          <img src={wyssLogo} alt="Wyss Center" width="162px" />
          <Link
            to="https://wysscenter.ch/contact-us/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Published by the Wyss Center for Bio and Neuroengineering, a
            not-for-profit foundation, Geneva
          </Link>
        </div>
      </Container>
    </footer>
  );
}

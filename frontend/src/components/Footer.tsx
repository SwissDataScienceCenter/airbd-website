import { Link } from "react-router";
import { Container } from "@/components/Container";
import wyssLogo from "/00_wyss-center-official-logo-black.svg";

const ButtonMailto = ({ email }: { email: string }) => {
  return (
    <Link
      to="/"
      onClick={(e) => {
        window.location.href = `mailto:${email}`;
        e.preventDefault();
      }}
      className="underline"
    >
      {email}
    </Link>
  );
};

export default function Footer() {
  return (
    <footer
      className="h-fit bg-linear-to-r from-fuchsia-950 to-fuchsia-800"
      id="contact"
    >
      <Container>
        <div className="grid grid-cols-3 gap-4 text-white">
          <div className="flex flex-col gap-4">
            <p className="type-label">About</p>
            <p>
              The platform of the <b>AI-R</b>eady <b>B</b>rain <b>D</b>ata
              Alliance, a programme of the AI Hub
            </p>
            <p>Developed with the Swiss Data Science Center (SDSC)</p>
            <p>Runs on Leonhard Med (LeoMed)</p>
          </div>
          <div className="flex flex-col gap-4">
            <p className="type-label">Took part in a study</p>
            <p>
              This website shows nothing about you. Nothing subject-level is
              published here. Your study team is your contact for anything about
              your data.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <p className="type-label">Contact</p>
            <p>
              The AIR.BD team: <ButtonMailto email="airbd@wysscenter.ch" />
            </p>
            <p>
              Press: <ButtonMailto email="media@wysscenter.ch" />
            </p>
            <Link to="/privacy" className="underline">
              Privacy notice
            </Link>
            <p>
              Every record in one file:{" "}
              <Link to="/catalogue.json" className="underline">
                catalogue.json
              </Link>
            </p>
          </div>
        </div>
        <div className="mt-6 flex h-fit items-center justify-between gap-3.5 rounded-lg border-transparent bg-chrome-inner px-2 py-2 lg:gap-6">
          <img src={wyssLogo} alt="Wyss Center" className="w-32" />
          <p className="underline">
            Published by the Wyss Center for Bio and Neuroengineering, a
            not-for-profit foundation, Geneva
          </p>
        </div>
      </Container>
    </footer>
  );
}

import { Link } from "react-router";
import wyssLogo from "/00_wyss-center-official-logo-black.svg";
import cantonLogo from "/canton-of-geneva.svg";
import hugLogo from "/hug.svg";
import sdscLogo from "/sdsc-logo.svg";

type partnerType = {
  name: string;
  href: string;
  logo: string;
  logoWidth: string;
  description: React.ReactNode;
};

const partners: partnerType[] = [
  {
    name: "Wyss Center",
    href: "https://wysscenter.ch/",
    logo: wyssLogo,
    logoWidth: "208px",
    description: (
      <>
        The <b>Wyss Center</b> develops and runs AIR.BD.
      </>
    ),
  },
  {
    name: "SDSC",
    href: "https://www.datascience.ch/",
    logo: sdscLogo,
    logoWidth: "219px",
    description: (
      <>
        The <b>Swiss Data Science Center (SDSC)</b> develops AIR.BD with the
        Wyss Center.
      </>
    ),
  },
  {
    name: "HUG",
    href: "https://www.hug.ch/en",
    logo: hugLogo,
    logoWidth: "194px",
    description: (
      <>
        The <b>Geneva University Hospitals (HUG)</b> founded the AI Hub with the
        Wyss Center and the Canton of Geneva.
      </>
    ),
  },
  {
    name: "Canton of Geneva",
    href: "https://www.ge.ch/",
    logo: cantonLogo,
    logoWidth: "132px",
    description: (
      <>
        The <b>Canton of Geneva</b> founded the AI Hub with the Wyss Center and
        HUG.
      </>
    ),
  },
];

export default function Partners() {
  return (
    <div className="mt-4 grid gap-10 sm:mt-0 sm:grid-cols-4 sm:gap-4">
      {partners.map((p) => (
        <div
          className="flex flex-col gap-4 sm:row-span-2 sm:grid sm:grid-rows-subgrid"
          key={p.name}
        >
          <Link
            to={p.href}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:self-center"
          >
            <img src={p.logo} alt={p.name + " logo"} width={p.logoWidth} />
          </Link>
          <p>{p.description}</p>
        </div>
      ))}
    </div>
  );
}

import { Link } from "react-router";
import type { Route } from "./+types/home";
import { Handshake } from "lucide-react";
import { BrainNetworkIcon } from "@/assets/icons/BrainNetworkIcon";
import { SparseGridIcon } from "@/assets/icons/SparseGridIcon";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container, Section } from "@/components/Container";
import wyssLogo from "/00_wyss-center-official-logo-black.svg";
import cantonLogo from "/canton-of-geneva.svg";
import hugLogo from "/hug.svg";
import sdscLogo from "/sdsc-logo.svg";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "AI-Ready Brain Data Platform" },
    {
      name: "description",
      content:
        "A platform for collaborative research and development on shared brain and body data.",
    },
  ];
}

export default function Home() {
  return (
    <>
      <Section className="bg-highlight">
        <Container className="flex flex-col items-center gap-4">
          <h1 className="mb-2.5 text-center">
            Need to share clinical brain data with partners, analyze it together
            or develop AI on it, in a secure and governance-compliany way?
          </h1>
          <div className="grid grid-cols-3 gap-6">
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-rule bg-transparent ring-0 hover:border-t-brand">
              <CardContent className="flex gap-2 type-body">
                <BrainNetworkIcon size={50} className="text-emphasis" />
                <span>Data shared with partners, for agreed purposes</span>
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-rule bg-transparent ring-0 hover:border-t-brand">
              <CardContent className="flex gap-2 type-body">
                <Handshake
                  size={50}
                  viewBox="1 9 22 18"
                  strokeWidth={1.5}
                  className="text-emphasis"
                />
                <span>
                  Collaborative analysis and AI development with
                  high-performance computing
                </span>
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-rule bg-transparent ring-0 hover:border-t-brand">
              <CardContent className="flex flex-row items-start gap-2 type-body">
                <SparseGridIcon size={50} />
                <span>Governance-compliant access in a secure environment</span>
              </CardContent>
            </Card>
          </div>
          <p className="text-center type-body-lg">
            Multi-centre science stalls when every partner keeps its data, its
            compute and its governance to itself. AIR.BD brings them into one
            virtual research environment, so partners can collect data, analyse
            it and train AI models on it together.
          </p>
          <div className="mt-3 flex gap-3">
            <Link
              to="/#contact"
              className={cn(buttonVariants(), "h-10 px-4 type-button")}
            >
              Get in touch
            </Link>
            <Link
              to="/datasets"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 px-4 type-button",
              )}
            >
              Browse the datasets
            </Link>
          </div>
        </Container>
      </Section>
      <Section>
        <Container className="flex flex-col gap-4">
          <h4 className="text-heading type-label">Who is behind AIR.BD</h4>
          <p className="text-center type-body-lg">
            AIR.BD is the platform of the AI-Ready Brain Data Alliance, one of
            the programmes of the AI Hub, Geneva&apos;s hub for AI in care,
            health and neurotechnology.
          </p>
          <p className="text-center type-body">
            The alliance brings clinical brain research and AI development
            together on shared data, so that the analyses and AI models built on
            clinical brain data reach the clinic. Four organizations are behind
            AIR.BD.
          </p>
          <div className="grid grid-cols-4 items-center gap-4">
            <img src={wyssLogo} alt="Wyss Center logo" className="w-32" />
            <img src={sdscLogo} alt="Wyss Center logo" className="w-32" />
            <img src={hugLogo} alt="Wyss Center logo" className="w-32" />
            <img src={cantonLogo} alt="Wyss Center logo" className="w-32" />
          </div>
          <div className="grid grid-cols-4 gap-4">
            <p>
              The <b>Wyss Center</b> develops and runs AIR.BD.
            </p>
            <p>
              The <b>Swiss Data Science Center (SDSC)</b> develops AIR.BD with
              the Wyss Center.
            </p>
            <p>
              The <b>Geneva University Hospitals (HUG)</b> founded the AI Hub
              with the Wyss Center and the Canton of Geneva.
            </p>
            <p>
              The <b>Canton of Geneva</b> founded the AI Hub with the Wyss
              Center and HUG.
            </p>
          </div>
        </Container>
      </Section>
      <Section className="bg-(--color-bg-surface)">
        <Container className="flex flex-col gap-4">
          <h4 className="text-heading type-label">
            How working with AIR.BD starts
          </h4>
          <p>
            No fee to use the data. Larger projects pay for the computing they
            use.
          </p>
          <p>
            Planning a new study? Name AIR.BD in its protocol and consent from
            the start.
          </p>
          <p>We can support your ethics application:</p>
        </Container>
      </Section>
    </>
  );
}

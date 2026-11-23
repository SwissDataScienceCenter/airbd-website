import { Link } from "react-router";
import type { Route } from "./+types/home";
import {
  Brain,
  CalendarHeart,
  PersonStanding,
  Scan,
  SquareActivity,
} from "lucide-react";
import BrainNetworkIcon from "@/assets/icons/BrainNetworkIcon";
import SparseGridIcon from "@/assets/icons/SparseGridIcon";
import HandshakeIcon from "@/assets/icons/HandshakeIcon";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Container, Section } from "@/components/Container";
import ButtonMailto from "@/components/ButtonMailto";
import wyssLogo from "/00_wyss-center-official-logo-black.svg";
import cantonLogo from "/canton-of-geneva.svg";
import hugLogo from "/hug.svg";
import sdscLogo from "/sdsc-logo.svg";
import Schema1 from "@/components/home/how-it-works/Schema1";
import Schema1Md from "@/components/home/how-it-works/Schema1Md";
import Schema1Sm from "@/components/home/how-it-works/Schema1Sm";
import { Badge } from "@/components/ui/badge";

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
          <div className="grid gap-6 sm:grid-cols-3">
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-rule bg-transparent ring-0 hover:border-t-brand">
              <CardContent className="flex flex-col items-center gap-2 sm:flex-row">
                <BrainNetworkIcon size={50} className="text-emphasis" />
                <span className="text-center type-body sm:text-start">
                  Data shared with partners, for agreed purposes
                </span>
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-rule bg-transparent ring-0 hover:border-t-brand">
              <CardContent className="flex flex-col items-center gap-2 sm:flex-row">
                <HandshakeIcon size={50} className="text-emphasis" />
                <span className="text-center type-body sm:text-start">
                  Collaborative analysis and AI development with
                  high-performance computing
                </span>
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-rule bg-transparent ring-0 hover:border-t-brand">
              <CardContent className="flex flex-col items-center gap-2 sm:flex-row">
                <SparseGridIcon size={50} />
                <span className="text-center type-body sm:text-start">
                  Governance-compliant access in a secure environment
                </span>
              </CardContent>
            </Card>
          </div>
          <p className="text-center type-body-lg">
            Multi-centre science stalls when every partner keeps its data, its
            compute and its governance to itself. AIR.BD brings them into one
            virtual research environment, so partners can collect data, analyse
            it and train AI models on it together.
          </p>
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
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
        <Container className="flex flex-col gap-6">
          <h4>How it works</h4>
          <Schema1 className="max-lg:hidden" width="100%" height="100%" />
          <Schema1Md
            className="max-sm:hidden lg:hidden"
            width="100%"
            height="100%"
          />
          <Schema1Sm className="self-center sm:hidden" />
        </Container>
      </Section>
      <Section className="bg-highlight">
        <Container className="flex flex-col gap-6">
          <h4>AIR.BD at a glance</h4>
          <div className="flex flex-col gap-8 overflow-auto sm:flex-row sm:flex-wrap">
            <div className="rounded-2xl bg-chrome-inner px-8 py-4 text-center">
              <div className="text-emphasis type-display">
                <span className="font-bold">~17,800</span>
              </div>
              <p className="text-emphasis">hours of recordings</p>
            </div>
            <div className="rounded-2xl bg-chrome-inner px-8 py-4 text-center">
              <div className="text-emphasis type-display">
                <span className="font-bold">~1,650</span>
              </div>
              <p className="text-emphasis">participants</p>
            </div>
            <div className="rounded-2xl bg-chrome-inner px-8 py-4 text-center">
              <div className="text-emphasis type-display">
                <span className="font-bold">~15</span>
              </div>
              <p className="text-emphasis">users</p>
            </div>
            <div className="rounded-2xl bg-chrome-inner px-8 py-4 text-center">
              <div className="text-emphasis type-display">
                <span className="font-bold">2</span>
              </div>
              <p className="text-emphasis">partner projects</p>
            </div>
            <div className="rounded-2xl bg-chrome-inner px-8 py-4 text-center">
              <div className="text-emphasis type-display">
                <span className="font-bold">~5.9</span>
              </div>
              <p className="text-emphasis">terabytes (TB) of data</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-5">
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <Brain className="text-emphasis" />
                <span>
                  Brain activity <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                high-density, wearable and sleep electroencephalography (EEG);
                routine clinical EEG
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <Scan className="text-emphasis" />
                <span>
                  Imaging <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                magnetic resonance imaging (MRI) at 3 and 7 tesla
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <SquareActivity className="text-emphasis" />
                <span>Physiology</span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                electromyography (EMG), electrocardiography (ECG), electrodermal
                activity (EDA), photoplethysmography (PPG) and respiration
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <PersonStanding className="text-emphasis" />
                <span>Behaviour</span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                motion, eye tracking, video, audio and clinical assessments
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <CalendarHeart className="text-emphasis" />
                <span>
                  Real world <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                months of continuous wearable monitoring
              </CardContent>
            </Card>
          </div>
          <div>
            <Badge
              variant="outline"
              className="border-(--color-status-waiting-border) bg-(--color-status-waiting-bg) p-3 text-(--color-status-waiting-text) type-chip"
            >
              (*) coming soon
            </Badge>
          </div>
        </Container>
      </Section>
      <Section>
        <Container className="flex flex-col gap-4">
          <h4>Who is behind AIR.BD</h4>
          <p className="type-body-lg sm:text-center">
            AIR.BD is the platform of the <b>AI-R</b>eady <b>B</b>rain <b>D</b>
            ata Alliance, one of the programmes of the{" "}
            <span className="underline">AI Hub</span>, Geneva&apos;s hub for AI
            in care, health and neurotechnology.
          </p>
          <p className="sm:text-center">
            The alliance brings clinical brain research and AI development
            together on shared data, so that the analyses and AI models built on
            clinical brain data reach the clinic. Four organizations are behind
            AIR.BD.
          </p>
          <div className="max-sm:hidden">
            <div className="grid grid-cols-4 items-center gap-4">
              <Link
                to="https://wysscenter.ch/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={wyssLogo} alt="Wyss Center logo" width="208px" />
              </Link>
              <Link
                to="https://www.datascience.ch/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={sdscLogo} alt="SDSC logo" width="219px" />
              </Link>
              <Link
                to="https://www.hug.ch/en"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={hugLogo} alt="HUG logo" width="194px" />
              </Link>
              <Link
                to="https://www.ge.ch/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={cantonLogo}
                  alt="Canton of Geneva logo"
                  width="132px"
                />
              </Link>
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
          </div>
          <div className="flex flex-col gap-6 sm:hidden">
            <div className="flex flex-col items-center gap-4">
              <Link
                to="https://wysscenter.ch/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={wyssLogo} alt="Wyss Center logo" width="208px" />
              </Link>
              <p>
                The <b>Wyss Center</b> develops and runs AIR.BD.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <Link
                to="https://www.datascience.ch/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={sdscLogo} alt="SDSC logo" width="219px" />
              </Link>
              <p>
                The <b>Swiss Data Science Center (SDSC)</b> develops AIR.BD with
                the Wyss Center.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <Link
                to="https://www.hug.ch/en"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img src={hugLogo} alt="HUG logo" width="194px" />
              </Link>
              <p>
                The <b>Geneva University Hospitals (HUG)</b> founded the AI Hub
                with the Wyss Center and the Canton of Geneva.
              </p>
            </div>
            <div className="flex flex-col items-center gap-4">
              <Link
                to="https://www.ge.ch/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={cantonLogo}
                  alt="Canton of Geneva logo"
                  width="132px"
                />
              </Link>
              <p>
                The <b>Canton of Geneva</b> founded the AI Hub with the Wyss
                Center and HUG.
              </p>
            </div>
          </div>
        </Container>
      </Section>
      <Section id="contact" className="bg-(--color-bg-surface)">
        <Container className="flex flex-col gap-4">
          <h4>How working with AIR.BD starts</h4>
          <div className="flex flex-col gap-8 sm:flex-row">
            <div className="flex flex-col gap-4 sm:w-1/3">
              <p>
                No fee to use the data. Larger projects pay for the computing
                they use.
              </p>
              <p>
                <b>Planning a new study?</b> Name AIR.BD in its protocol and
                consent from the start.
              </p>
              <p>We can support your ethics application:</p>
              <ButtonMailto
                label="Get in touch"
                email="airbd@wysscenter.ch"
                className={cn(buttonVariants(), "h-10 w-fit px-4 type-button")}
              />
            </div>
            <div className="grid gap-x-8 sm:w-2/3 sm:grid-cols-2">
              <Card className="rounded-none border-x-0 border-t border-b-0 border-t-brand bg-transparent ring-0">
                <CardContent className="flex gap-2 type-body">
                  <span className="text-emphasis type-h3">1</span>
                  <span className="wrap-anywhere">
                    <b>Write to us</b> at{" "}
                    <ButtonMailto email="airbd@wysscenter.ch" />, with the
                    project you have in mind.
                  </span>
                </CardContent>
              </Card>
              <Card className="rounded-none border-x-0 border-t border-b-0 border-t-brand bg-transparent ring-0">
                <CardContent className="flex gap-2 type-body">
                  <span className="text-emphasis type-h3">2</span>
                  <span className="wrap-anywhere">
                    <b>Agree the project.</b> The AIR.BD manager agrees it with
                    you: its partners, and the data each brings.
                  </span>
                </CardContent>
              </Card>
              <Card className="rounded-none border-x-0 border-t border-b-0 border-t-brand bg-transparent ring-0">
                <CardContent className="flex gap-2 type-body">
                  <span className="text-emphasis type-h3">3</span>
                  <span className="wrap-anywhere">
                    <b>Set up access,</b> in two meetings with the AIR.BD
                    operator.
                  </span>
                </CardContent>
              </Card>
              <Card className="rounded-none border-x-0 border-t border-b-0 border-t-brand bg-transparent ring-0">
                <CardContent className="flex gap-2 type-body">
                  <span className="text-emphasis type-h3">4</span>
                  <span className="wrap-anywhere">
                    <b>Start working.</b>
                  </span>
                </CardContent>
              </Card>
              <Card className="rounded-none border-x-0 border-t border-b-0 border-t-brand bg-transparent ring-0" />
              <Card className="rounded-none border-x-0 border-t border-b-0 border-t-brand bg-transparent ring-0 max-sm:hidden" />
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

import type { Route } from "./+types/home";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Container, Section } from "@/components/Container";
import Link from "@/components/Link";
import AirbdAtGlance from "@/components/home/AirbdAtGlance";
import Partners from "@/components/home/Partners";
import WorkingWithAirbd from "@/components/home/WorkingWithAirbd";
import SecurityFeatures from "@/components/home/SecurityFeatures";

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
      <Section>
        <Container className="flex flex-col items-center gap-4">
          <h1 className="mb-2.5 text-center font-bold">
            Need to analyze clinical brain data with partners, or build AI on
            it?
          </h1>
          <p className="text-center type-body-lg sm:type-h3 sm:font-medium">
            Multicenter projects stall when data, compute, and governance stay
            separate at each site. AIR.BD brings them together in one secure
            virtual research environment built for joint analysis and AI.
          </p>
          <div className="mt-3 flex flex-col items-center gap-3 sm:flex-row">
            <Link
              to="/#contact"
              className={cn(
                buttonVariants(),
                "h-10 px-8 type-button no-underline",
              )}
            >
              Get in touch
            </Link>
          </div>
        </Container>
      </Section>
      <Section id="overview" className="bg-highlight">
        <Container className="flex flex-col gap-4">
          <h2>Overview</h2>
          <picture>
            <source
              media="(min-width: 64rem)"
              srcSet="/how-it-works/schema-lg.svg"
              width={1322}
              height={626}
            />
            <source
              media="(min-width: 40rem)"
              srcSet="/how-it-works/schema-md.svg"
              width={974}
              height={1228}
            />
            <img
              src="/how-it-works/schema-sm.svg"
              width={310}
              height={1542}
              alt="how AIR.BD works schema"
              className="mx-auto h-auto max-w-full"
            />
          </picture>
          {/* <p>
            Have a question?{" "}
            <Link to="/faq">
              Find answers in our FAQ &rarr;
            </Link>
          </p> */}
        </Container>
      </Section>
      <Section id="datasets">
        <Container className="flex flex-col gap-4">
          <h2>Datasets</h2>
          <AirbdAtGlance />
          <p>
            Our datasets span a broad range of modalities, including brain
            activity, imaging, physiology, behavior, and real-world recordings,
            providing comprehensive insights into human function across diverse
            contexts.
          </p>
          <p>
            <Link to="/datasets">Browse datasets &rarr;</Link>
          </p>
        </Container>
      </Section>
      <Section id="security" className="bg-emphasis">
        <Container className="flex flex-col gap-4">
          <h2 className="text-white">Security</h2>
          <SecurityFeatures />
          {/* <p>
            <Link to="/security" className="text-white">
              Security and governance in detail &rarr;
            </Link>
          </p> */}
        </Container>
      </Section>
      <Section id="contact">
        <Container className="flex flex-col gap-4">
          <h2>Contact</h2>
          <WorkingWithAirbd />
        </Container>
      </Section>
      <Section className="bg-(--color-bg-surface)">
        <Container className="flex flex-col gap-4">
          <h2>Who is behind AIR.BD</h2>
          <p className="type-body-lg">
            <b>AIR.BD</b> is the <b>AI-R</b>eady <b>B</b>rain <b>D</b>
            ata Platform of the AI Hub. The alliance brings clinical brain
            research and AI development together on shared data, so that the
            analyses and AI models built on clinical brain data reach the
            clinic. Four organizations are behind AIR.BD.
          </p>
          <Partners />
        </Container>
      </Section>
    </>
  );
}

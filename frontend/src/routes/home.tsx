import { Link } from "react-router";
import type { Route } from "./+types/home";
import { Brain, Grip, Handshake } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container, Section } from "@/components/Container";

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
      <Section className="bg-(--color-bg-highlight)">
        <Container className="flex flex-col items-center gap-4">
          <h1 className="mb-2.5 text-center">
            Need to share clinical brain data with partners, analyze it together
            or develop AI on it, in a secure and governance-compliany way?
          </h1>
          <div className="grid grid-cols-3 gap-6">
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-(--color-border-default) bg-transparent ring-0">
              <CardContent className="flex gap-2 [font:var(--type-lede)]">
                <Brain size={50} className="text-(--color-accent)" />
                <span>Data shared with partners, for agreed purposes</span>
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-(--color-border-default) bg-transparent ring-0">
              <CardContent className="flex gap-2 [font:var(--type-lede)]">
                <Handshake size={60} className="text-(--color-accent)" />
                <span>
                  Collaborative analysis and AI development with
                  high-performance computing
                </span>
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t-2 border-b-0 border-t-(--color-border-default) bg-transparent ring-0">
              <CardContent className="flex gap-2 [font:var(--type-lede)]">
                <Grip size={50} className="text-(--color-accent)" />
                <span>Governance-compliant access in a secure environment</span>
              </CardContent>
            </Card>
          </div>
          <div className="text-center [font:var(--type-h3)]">
            Multi-centre science stalls when every partner keeps its data, its
            compute and its governance to itself. AIR.BD brings them into one
            virtual research environment, so partners can collect data, analyse
            it and train AI models on it together.
          </div>
          <div className="mt-3 flex gap-3">
            <Button className="h-10 px-4">Get in contact</Button>
            <Link
              to="/datasets"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 px-4 uppercase",
              )}
            >
              Browse the datasets
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}

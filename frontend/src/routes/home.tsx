import { Link } from "react-router";
import type { Route } from "./+types/home";
import { SquareArrowUpRightEnter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      <Section className="text-lg">
        <Container>
          <p>
            AIR.BD is the AI Hub&apos;s platform for collaborative research and
            development on shared brain and body data. Where data, compute and
            governance usually sit in separate silos, AIR.BD unites them in one
            secure research environment: data owners decide who works with their
            data, and partner projects develop clinical algorithms where the
            data lives.
          </p>
        </Container>
      </Section>
      <Section>
        <Container className="grid grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>What is AIR.BD?</CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                AIR.BD, the AI-Ready Brain Data Platform, is a secure data
                commons for brain research. It brings clinical brain data, the
                computing to analyse it and the governance to share it together
                on one platform, so that analyses, AI models and clinical tools
                are built where the data is kept.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>
                <div className="flex items-center gap-2">
                  <span>What is the AI Hub?</span>
                  <Link
                    to="https://wysscenter.ch/ai-hub/"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <SquareArrowUpRightEnter className="size-5" />
                  </Link>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p>
                Geneva&apos;s hub for AI in care, health and neurotechnology,
                founded by the Geneva University Hospitals, the Canton of Geneva
                and the Wyss Center.
              </p>
            </CardContent>
          </Card>
        </Container>
      </Section>
    </>
  );
}

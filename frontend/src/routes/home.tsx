import { Link } from "react-router";
import type { Route } from "./+types/home";
import { getDatasets } from "../api/client";
import DatasetList from "../components/DatasetList";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SquareArrowUpRightEnter } from "lucide-react";
import { cn } from "cn";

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

export async function loader() {
  const datasets = await getDatasets({
    limit: 4,
    offset: 0,
    sort: ["updated_at:desc"],
  });
  return { datasets };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { datasets } = loaderData;
  return (
    <>
      <h1 className="text-3xl font-bold mb-4">AI-Ready Brain Data Platform</h1>
      <div className="mb-4 text-lg">
        <p className="mb-4">
          AIR.BD is the AI Hub&apos;s platform for collaborative research and
          development on shared brain and body data. Where data, compute and
          governance usually sit in separate silos, AIR.BD unites them in one
          secure research environment: data owners decide who works with their
          data, and partner projects develop clinical algorithms where the data
          lives.
        </p>
        <div className="grid grid-cols-2 gap-4">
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
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-bold mb-4">Recently updated</h2>
        <Link
          to="/datasets"
          className={cn(
            buttonVariants({ variant: "link", size: "sm" }),
            "text-lg mb-4",
          )}
        >
          All Datasets
        </Link>
        <DatasetList datasets={datasets.results} />
      </div>
    </>
  );
}

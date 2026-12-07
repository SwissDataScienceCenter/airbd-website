import type { Route } from "./+types/datasetInfo";
import { cn } from "@/lib/utils";
import { ChevronLeft, LucideHospital } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { getDataset } from "@/api/client";
import { Container } from "@/components/Container";
import ButtonMailto from "@/components/ButtonMailto";
import DatasetCard from "@/components/datasets/DatasetCard";
import Link from "@/components/Link";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Dataset Info" },
    {
      name: "description",
      content: "Information about a specific dataset",
    },
  ];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  try {
    const datasetInfo = await getDataset(params.datasetId);
    if (!datasetInfo) {
      throw new Response("Not Found", { status: 404 });
    }
    return { datasetInfo };
  } catch (e) {
    if (e instanceof Response) throw e;
    throw new Response("Fetching dataset error", { status: 400 });
  }
}

export default function DatasetInfo({ loaderData }: Route.ComponentProps) {
  const { datasetInfo } = loaderData;
  return (
    <Container className="flex flex-col items-start gap-4">
      <Link
        to="/datasets"
        className={cn(
          buttonVariants({ variant: "link" }),
          "h-10 px-0 type-label",
        )}
      >
        <ChevronLeft size={16} />
        All datasets
      </Link>
      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="flex flex-col items-start gap-4">
          <h1 className="type-h2">{datasetInfo.title}</h1>
          <p className="flex flex-row gap-2">
            <LucideHospital />
            {datasetInfo.organizations?.join(", ") ||
              "No organization information available."}
          </p>
          <p>{datasetInfo.description || "No description available."}</p>
          <DatasetCard dataset={datasetInfo} />
        </div>
        <Card className="mt-2 w-full border-none bg-chrome px-6 ring-0 lg:mx-10 lg:my-6">
          <CardTitle className="flex flex-row gap-2 type-h3">
            Interested in this dataset?
          </CardTitle>
          <CardContent className="flex flex-col gap-4 px-0 type-body wrap-anywhere">
            <p>
              AIR.BD works with partner projects by invitation. Write to{" "}
              <ButtonMailto email="airbd@wysscenter.ch" /> to ask about it.
            </p>
            <ButtonMailto
              label="Ask about this dataset"
              email="airbd@wysscenter.ch"
              className={cn(
                buttonVariants(),
                "h-auto min-h-10 w-fit px-4 type-button wrap-break-word whitespace-normal",
              )}
              showIcon
            />
            <Link
              to="/#contact"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-auto min-h-10 w-fit px-4 type-button wrap-break-word whitespace-normal no-underline",
              )}
            >
              How working with AIR.BD starts
            </Link>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}

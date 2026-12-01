import type { Route } from "./+types/datasetInfo";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { getDataset } from "@/api/client";
import { Container } from "@/components/Container";
import ButtonMailto from "@/components/ButtonMailto";
import { ageRangeLabel } from "@/components/datasets/utils";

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
  } catch {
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
          "h-10 px-0 type-button",
        )}
      >
        <ChevronLeft size={16} />
        All Datasets
      </Link>
      <h1>{datasetInfo.title}</h1>
      <h3>{datasetInfo.organizations}</h3>
      <p>{datasetInfo.description || "No description available."}</p>
      <div className="flex flex-col">
        <p>Modalities</p>
        {datasetInfo.modalities && datasetInfo.modalities.length > 0 ? (
          <p className="type-h3">
            <span className="font-bold">
              {datasetInfo.modalities?.join(", ")}
            </span>
          </p>
        ) : (
          <p className="italic">No modalities</p>
        )}
      </div>
      <div className="flex flex-col">
        <p>Tasks</p>
        {datasetInfo.tasks && datasetInfo.tasks.length > 0 ? (
          <p className="type-h3">
            <span className="font-bold">{datasetInfo.tasks?.join(", ")}</span>
          </p>
        ) : (
          <p className="italic">No tasks</p>
        )}
      </div>
      <div className="flex flex-col">
        <p>Conditions</p>
        {datasetInfo.conditions && datasetInfo.conditions.length > 0 ? (
          <p className="type-h3">
            <span className="font-bold">
              {datasetInfo.conditions?.join(", ")}
            </span>
          </p>
        ) : (
          <p className="italic">No conditions</p>
        )}
      </div>
      <div className="flex flex-col">
        <p>Participants</p>
        <p className="type-h3">
          <span className="font-bold">{datasetInfo.participants}</span>
        </p>
      </div>
      <div className="flex flex-col">
        <p>Ages</p>
        <p className="type-h3">
          <span className="font-bold">
            {ageRangeLabel(datasetInfo.age_range)}
          </span>
        </p>
      </div>
      <Card className="mt-2 w-full border-none bg-chrome px-6 ring-0">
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
            className={cn(buttonVariants(), "h-10 w-fit px-4 type-button")}
            showIcon
          />
          <Link
            to="/#contact"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-10 w-fit px-4 type-button",
            )}
          >
            How working with AIR.BD starts
          </Link>
        </CardContent>
      </Card>
    </Container>
  );
}

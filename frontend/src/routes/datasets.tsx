import type { Route } from "./+types/datasets";
import { getDatasets } from "@/api/client";
import { Container } from "@/components/Container";
import DatasetList from "@/components/DatasetList";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Browse Datasets" },
    {
      name: "description",
      content: "Browse and explore available datasets",
    },
  ];
}

export async function loader() {
  // TODO: display loading indicator while fetching datasets
  return { datasets: await getDatasets() };
}

export default function Datasets({ loaderData }: Route.ComponentProps) {
  const { datasets } = loaderData;
  return (
    <Container>
      <h1 className="mb-4 [font:var(--type-display)] text-(--color-text-heading)">
        Datasets
      </h1>
      <p className="mb-4 [font:var(--type-body)]">
        Every dataset partner projects work with on AIR.BD. Each one&apos;s page
        says what is in it, who is in it, whether it is ready for your work and
        how to get access.
      </p>
      <DatasetList datasets={datasets.results} />
    </Container>
  );
}

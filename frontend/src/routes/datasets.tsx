import type { Route } from "./+types/datasets";
import { getDatasets, getDatasetsFacets } from "@/api/client";
import { Container } from "@/components/Container";
import DatasetTable from "@/components/DatasetTable";
import DatasetFilter from "@/components/DatasetFilter";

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
  return { datasets: await getDatasets(), facets: await getDatasetsFacets() };
}

export default function Datasets({ loaderData }: Route.ComponentProps) {
  const { datasets, facets } = loaderData;
  return (
    <Container className="flex flex-col items-start gap-4">
      <h1>Datasets</h1>
      <p>
        Every dataset partner projects work with on AIR.BD. Each one&apos;s page
        says what is in it, who is in it, whether it is ready for your work and
        how to get access.
      </p>
      {Object.keys(facets).length > 0 ? (
        <div className="mb-4 grid grid-cols-4 gap-4">
          <div className="col-span-1">
            <DatasetFilter facets={facets} />
          </div>
          <div className="col-span-3">
            <DatasetTable datasets={datasets} />
          </div>
        </div>
      ) : (
        <DatasetTable datasets={datasets} />
      )}
    </Container>
  );
}

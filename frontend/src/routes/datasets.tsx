import { useState, useEffect } from "react";
import type { Route } from "./+types/datasets";
import { getDatasetsFacets } from "@/api/client";
import type { getDatasetsFacetsResponse, filterParams } from "@/api/api.types";
import { Container } from "@/components/Container";
import DatasetTable from "@/components/datasets/DatasetTable";
import DatasetFilter from "@/components/datasets/DatasetFilter";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Browse Datasets" },
    {
      name: "description",
      content: "Browse and explore available datasets",
    },
  ];
}

export default function Datasets() {
  const [facets, setFacets] = useState<getDatasetsFacetsResponse>({});
  const [filter, setFilter] = useState<filterParams>({});

  const onFilterChange = (newFilter: filterParams) => {
    setFilter(newFilter);
  };

  useEffect(() => {
    let ignore = false;

    const fetchFacets = async () => {
      const response = await getDatasetsFacets({ filter });
      if (!ignore) setFacets(response);
    };

    fetchFacets();

    return () => {
      ignore = true;
    };
  }, [filter]);

  return (
    <Container className="flex flex-col justify-items-start gap-4">
      <h1>Datasets</h1>
      <p>
        Every dataset partner projects work with on AIR.BD. Each one&apos;s page
        says what is in it, who is in it, whether it is ready for your work and
        how to get access.
      </p>
      <div className="mb-4 flex flex-row gap-4">
        <div className="w-1/3">
          <DatasetFilter
            facets={facets}
            filter={filter}
            onFilterChange={onFilterChange}
          />
        </div>
        <div className="w-2/3">
          <DatasetTable filter={filter} />
        </div>
      </div>
    </Container>
  );
}

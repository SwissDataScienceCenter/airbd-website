import { useState, useEffect } from "react";
import type { Route } from "./+types/datasets";
import { getDatasets, getDatasetsFacets } from "@/api/client";
import type {
  getDatasetsResponse,
  getDatasetsFacetsResponse,
  filterParams,
} from "@/api/api.types";
import { Container } from "@/components/Container";
import DatasetTable from "@/components/datasets/DatasetTable";
import DatasetFilter from "@/components/datasets/DatasetFilter";
import CustomAlert from "@/components/CustomAlert";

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
  const [datasets, setDatasets] = useState<getDatasetsResponse>({
    results: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [datasetsError, setDatasetsError] = useState<string | null>(null);
  const [facets, setFacets] = useState<getDatasetsFacetsResponse>({});
  const [filter, setFilter] = useState<filterParams>({});
  const [facetsError, setFacetsError] = useState<string | null>(null);

  const onFilterChange = (newFilter: filterParams) => {
    setFilter(newFilter);
  };

  useEffect(() => {
    let ignore = false;

    const fetchFacets = async () => {
      try {
        const response = await getDatasetsFacets({ filter });
        if (!ignore) setFacets(response);
      } catch (e) {
        setFacetsError(e instanceof Error ? e.message : String(e));
      }
    };

    fetchFacets();

    return () => {
      ignore = true;
    };
  }, [filter]);

  useEffect(() => {
    let ignore = false;

    const fetchDatasets = async () => {
      setLoading(true);
      try {
        const response = await getDatasets({ filter });
        if (ignore) return;
        setDatasets(response);
        setLoading(false);
      } catch (e) {
        setDatasetsError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      }
    };

    fetchDatasets();

    return () => {
      ignore = true;
    };
  }, [filter]);

  return (
    <Container className="flex flex-col gap-4">
      <h1>Datasets</h1>
      <p>Every dataset partner projects work with on AIR.BD.</p>
      {datasetsError && <CustomAlert title={datasetsError} />}
      {facetsError && <CustomAlert title={facetsError} />}
      <div className="flex flex-col gap-10 sm:flex-row">
        {!facetsError && (
          <div className="sm:w-1/3 sm:max-w-[220px]">
            <DatasetFilter
              facets={facets}
              filter={filter}
              onFilterChange={onFilterChange}
            />
          </div>
        )}
        {!datasetsError && (
          <div className="min-w-0 sm:flex-1">
            {loading ? (
              <p>Loading datasets ...</p>
            ) : datasets.results.length == 0 ? (
              <p>No results.</p>
            ) : (
              <>
                <p>
                  Results: <b>{datasets.results.length} datasets</b>
                </p>
                <DatasetTable datasets={datasets} />
              </>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}

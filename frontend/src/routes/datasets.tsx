import { useState, useEffect } from "react";
import type { Route } from "./+types/datasets";
import { useCreateAtom } from "@tanstack/react-store";
import { X } from "lucide-react";
import { getDatasets, getDatasetsFacets } from "@/api/client";
import type {
  getDatasetsResponse,
  getDatasetsFacetsResponse,
  filterParams,
} from "@/api/api.types";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/Container";
import { columns } from "@/components/datasets/DatasetColumns";
import DatasetFilter from "@/components/datasets/DatasetFilter";
import CustomAlert from "@/components/CustomAlert";
import DataTable from "@/components/data-table/DataTable";
import DatasetCard from "@/components/datasets/DatasetCard";
import SearchBar from "@/components/datasets/SearchBar";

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
  const [isOpen, setIsOpen] = useState(false);
  const [datasets, setDatasets] = useState<getDatasetsResponse>({
    results: [],
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [datasetsError, setDatasetsError] = useState<string | null>(null);
  const [facets, setFacets] = useState<getDatasetsFacetsResponse>({});
  const [filter, setFilter] = useState<filterParams>({});
  const [facetsError, setFacetsError] = useState<string | null>(null);
  const [isSmallDevice, setIsSmallDevice] = useState<boolean>(false);

  const onFilterChange = (newFilter: filterParams) => {
    setFilter(newFilter);
  };

  const globalFilterAtom = useCreateAtom<string>("");
  const onSearchFilterChange = (newValue: string) => {
    globalFilterAtom.set(newValue);
  };

  useEffect(() => {
    let ignore = false;

    const fetchFacets = async () => {
      setFacetsError(null);
      try {
        const response = await getDatasetsFacets({ filter });
        if (!ignore) setFacets(response);
      } catch (e) {
        if (ignore) return;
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
      setDatasetsError(null);
      setLoading(true);
      try {
        const response = await getDatasets({ filter });
        if (ignore) return;
        setDatasets(response);
        setLoading(false);
      } catch (e) {
        if (ignore) return;
        setDatasetsError(e instanceof Error ? e.message : String(e));
        setLoading(false);
      }
    };

    fetchDatasets();

    return () => {
      ignore = true;
    };
  }, [filter]);

  useEffect(() => {
    const mediaWatcher = window.matchMedia("(min-width: 1024px)");

    function handleResize(e: MediaQueryListEvent) {
      if (e.matches) setIsOpen(false);
    }
    mediaWatcher.addEventListener("change", handleResize);

    return function cleanup() {
      mediaWatcher.removeEventListener("change", handleResize);
    };
  }, []);

  useEffect(() => {
    const mediaWatcher = window.matchMedia("(max-width: 640px)");

    function handleResize(e: MediaQueryListEvent) {
      setIsSmallDevice(e.matches);
    }
    mediaWatcher.addEventListener("change", handleResize);

    return function cleanup() {
      mediaWatcher.removeEventListener("change", handleResize);
    };
  }, []);

  return (
    <Container className="flex flex-col gap-4">
      <h1>Datasets</h1>
      <p>Every dataset partner projects work with on AIR.BD.</p>
      {datasetsError && <CustomAlert title={datasetsError} />}
      {facetsError && <CustomAlert title={facetsError} />}
      {!datasetsError && (
        <SearchBar onSearchFilterChange={onSearchFilterChange} />
      )}
      <div className="flex flex-col gap-6 lg:flex-row">
        {!facetsError && (
          <>
            <div className="flex flex-row gap-2 lg:hidden">
              <Drawer
                open={isOpen}
                onOpenChange={setIsOpen}
                showSwipeHandle
                swipeDirection={isSmallDevice ? "down" : "left"}
              >
                <DrawerTrigger render={<Button />}>Open filters</DrawerTrigger>
                <DrawerContent>
                  <DrawerHeader className="flex flex-row items-center justify-between">
                    <DrawerTitle>Datasets filters</DrawerTitle>
                    <DrawerClose
                      render={
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Close menu"
                        >
                          <X />
                        </Button>
                      }
                    />
                  </DrawerHeader>
                  <div className="overflow-y-auto p-4">
                    <DatasetFilter
                      facets={facets}
                      filter={filter}
                      onFilterChange={onFilterChange}
                    />
                  </div>
                  <DrawerFooter>
                    <DrawerClose render={<Button />}>Apply filters</DrawerClose>
                    <DrawerClose
                      render={
                        <Button
                          onClick={() => onFilterChange({})}
                          variant="outline"
                        />
                      }
                    >
                      Reset filters
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
              <Button
                onClick={() => onFilterChange({})}
                className="w-fit"
                variant="outline"
              >
                Reset filters
              </Button>
            </div>
            <div className="w-43.75 max-w-55 max-lg:hidden">
              <Button
                onClick={() => onFilterChange({})}
                className="mb-4 w-fit"
                variant="outline"
              >
                Reset filters
              </Button>
              <DatasetFilter
                facets={facets}
                filter={filter}
                onFilterChange={onFilterChange}
              />
            </div>
          </>
        )}
        {!datasetsError && (
          <div className="min-w-0 lg:flex-1">
            {loading ? (
              <p>Loading datasets ...</p>
            ) : (
              <>
                <DataTable
                  columns={columns}
                  data={datasets.results}
                  globalFilterAtom={globalFilterAtom}
                  renderMobileRow={(dataset) => (
                    <DatasetCard dataset={dataset} tableView />
                  )}
                />
              </>
            )}
          </div>
        )}
      </div>
    </Container>
  );
}

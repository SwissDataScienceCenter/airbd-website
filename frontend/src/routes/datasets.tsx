import { useState, useEffect, useSyncExternalStore } from "react";
import type { Route } from "./+types/datasets";
import { useCreateAtom, useSelector } from "@tanstack/react-store";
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
import { pruneEmptySelections } from "@/components/datasets/utils";

const smallDeviceQuery = "(max-width: 640px)";

function subscribeToSmallDeviceChange(callback: () => void) {
  const mediaWatcher = window.matchMedia(smallDeviceQuery);
  mediaWatcher.addEventListener("change", callback);
  return () => mediaWatcher.removeEventListener("change", callback);
}

function getIsSmallDevice() {
  return window.matchMedia(smallDeviceQuery).matches;
}

function getServerIsSmallDevice() {
  return false;
}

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
  const [appliedFilter, setAppliedFilter] = useState<filterParams>(filter);
  const [facetsError, setFacetsError] = useState<string | null>(null);
  const isSmallDevice = useSyncExternalStore(
    subscribeToSmallDeviceChange,
    getIsSmallDevice,
    getServerIsSmallDevice,
  );

  if (!isOpen && appliedFilter !== filter) {
    setAppliedFilter(filter);
  }

  const onFilterChange = (newFilter: filterParams) => {
    setFilter(newFilter);
  };

  const globalFilterAtom = useCreateAtom<string>("");
  const searchValue = useSelector(globalFilterAtom);

  const onSearchFilterChange = (newValue: string) => {
    globalFilterAtom.set(newValue);
  };

  const onResetFilter = () => {
    setFilter({});
    globalFilterAtom.set("");
  };

  useEffect(() => {
    let ignore = false;

    const fetchFacets = async () => {
      setFacetsError(null);
      try {
        const response = await getDatasetsFacets({ filter });
        if (ignore) return;
        setFacets(response);
        // Uncheck selections that other selections have reduced to zero datasets.
        const pruned = pruneEmptySelections(filter, response);
        if (pruned) setFilter(pruned);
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
        const response = await getDatasets({ filter: appliedFilter });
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
  }, [appliedFilter]);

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

  return (
    <Container className="flex flex-col gap-4">
      <h1>Datasets</h1>
      <p>Every dataset partner projects work with on AIR.BD.</p>
      {datasetsError && <CustomAlert title={datasetsError} />}
      {facetsError && <CustomAlert title={facetsError} />}
      <SearchBar
        value={searchValue}
        onSearchFilterChange={onSearchFilterChange}
      />
      <div className="flex flex-col gap-6 lg:flex-row">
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
                    <Button variant="ghost" size="icon" aria-label="Close menu">
                      <X />
                    </Button>
                  }
                />
              </DrawerHeader>
              <div className="overflow-y-auto p-4">
                {!facetsError && (
                  <DatasetFilter
                    facets={facets}
                    filter={filter}
                    onFilterChange={onFilterChange}
                  />
                )}
              </div>
              <DrawerFooter>
                <DrawerClose render={<Button />}>Apply filters</DrawerClose>
                <DrawerClose
                  render={<Button onClick={onResetFilter} variant="outline" />}
                >
                  Reset filters
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
          <Button onClick={onResetFilter} className="w-fit" variant="outline">
            Reset filters
          </Button>
        </div>
        <div className="w-43.75 max-w-55 max-lg:hidden">
          <Button
            onClick={onResetFilter}
            className="mb-4 w-fit"
            variant="outline"
          >
            Reset filters
          </Button>
          {!facetsError && (
            <DatasetFilter
              facets={facets}
              filter={filter}
              onFilterChange={onFilterChange}
            />
          )}
        </div>
        {!datasetsError && (
          <div className="min-w-0 lg:flex-1">
            <DataTable
              columns={columns}
              data={datasets.results}
              globalFilterAtom={globalFilterAtom}
              renderMobileRow={(dataset) => (
                <DatasetCard dataset={dataset} tableView />
              )}
              loading={loading}
            />
          </div>
        )}
      </div>
    </Container>
  );
}

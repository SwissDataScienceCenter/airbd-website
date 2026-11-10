import { Link } from "react-router";
import type { Route } from "./+types/home";
import { getDatasets } from "../api/client";
import DatasetList from "../components/DatasetList";
import { Button } from "@/components/ui/button";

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
        <ul className="list-disc list-inside space-y-2">
          <li>
            <Button variant="link" className="text-lg">
              <Link
                to="https://wysscenter.ch/ai-hub/"
                target="_blank"
                rel="noopener noreferrer"
              >
                What is the AI Hub? &#8599;
              </Link>
            </Button>
          </li>
          <li>
            <Button variant="link" className="text-lg">
              <Link to="/what-is-airbd">What is AIR.BD?</Link>
            </Button>
          </li>
          <li>
            <Button variant="link" className="text-lg">
              <Link to="/datasets">Browse Datasets</Link>
            </Button>
          </li>
        </ul>
      </div>
      <div>
        <h2 className="text-2xl font-bold mb-4">Recently updated</h2>
        <Button variant="link" className="text-lg mb-4">
          <Link to="/datasets">All Datasets</Link>
        </Button>
        <DatasetList datasets={datasets.results} />
      </div>
    </>
  );
}

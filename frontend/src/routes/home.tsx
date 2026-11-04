import { Link } from "react-router";
import type { Route } from "./+types/home";
import { getLatestDatasets, testApi } from "../api/client";
import DatasetList from "../components/DatasetList";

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
  const datasets = await getLatestDatasets();
  const testResult = await testApi();
  return { datasets, testResult };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { datasets, testResult } = loaderData;
  return (
    <>
      <h1>AI-Ready Brain Data Platform</h1>
      <p>
        AIR.BD is the AI Hub&apos;s platform for collaborative research and
        development on shared brain and body data. Where data, compute and
        governance usually sit in separate silos, AIR.BD unites them in one
        secure research environment: data owners decide who works with their
        data, and partner projects develop clinical algorithms where the data
        lives.
      </p>
      <ul>
        <li>
          <Link
            to="https://wysscenter.ch/ai-hub/"
            target="_blank"
            rel="noopener noreferrer"
          >
            What is the AI Hub?
          </Link>{" "}
          &#8599;
        </li>
        <li>
          <Link to="/what-is-airbd">What is AIR.BD?</Link>
        </li>
        <li>
          <Link to="/datasets">Browse Datasets</Link>
        </li>
      </ul>
      <div>
        <h2>Recently updated</h2>
        <Link to="/datasets">All Datasets</Link>
        <DatasetList datasets={datasets} />
      </div>
      {/* TODO: Remove this once the API is working properly */}
      <p>API test: {JSON.stringify(testResult, null, 2)}</p>
    </>
  );
}

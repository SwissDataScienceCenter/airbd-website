import type { Route } from "./+types/datasetInfo";
import { getDataset } from "../api/client";
import { Link } from "react-router";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Dataset Info" },
    {
      name: "description",
      content: "Information about a specific dataset",
    },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const datasetInfo = await getDataset(params.datasetSlug);
  if (!datasetInfo) {
    throw new Response("Not Found", { status: 404 });
  }
  return { datasetInfo };
}

export default function DatasetInfo({ loaderData }: Route.ComponentProps) {
  const { datasetInfo } = loaderData;
  return (
    <>
      <br />
      <Link to="/datasets">All Datasets</Link>
      <h1>{datasetInfo.title}</h1>
      <p>
        <b>Description:</b>{" "}
        {datasetInfo.description || "No description available."}
      </p>
    </>
  );
}

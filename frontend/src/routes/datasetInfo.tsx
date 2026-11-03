import type { Route } from "./+types/datasetInfo";

function getDatasetInfo(slug: string) {
  // TODO: Replace this with a real API call to fetch dataset info based on the slug
  if (slug === "paediatric-polysomnography") {
    return {
      title: "Paediatric polysomnography",
      description: "A dataset containing paediatric polysomnography data.",
    };
  }
  return null;
}

export async function loader({ params }: Route.LoaderArgs) {
  const datasetInfo = getDatasetInfo(params.datasetSlug);
  if (!datasetInfo) {
    throw new Response("Not Found", { status: 404 });
  }
  return { datasetInfo };
}

export default function DatasetInfo({ loaderData }: Route.ComponentProps) {
  const { datasetInfo } = loaderData;
  return (
    <>
      <h1>{datasetInfo.title}</h1>
      <p>Description: {datasetInfo.description}</p>
    </>
  );
}

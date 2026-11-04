import type { Route } from "./+types/whatIsAirbd";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "What is AIR.BD?" },
    {
      name: "description",
      content: "An overview of the AIR.BD platform and its purpose",
    },
  ];
}

export default function WhatIsAirbd() {
  return (
    <>
      <h1>What is AIR.BD?</h1>
      <p>
        AIR.BD, the AI-Ready Brain Data Platform, is a secure data commons for
        brain research. It brings clinical brain data, the computing to analyse
        it and the governance to share it together on one platform, so that
        analyses, AI models and clinical tools are built where the data is kept.
      </p>
    </>
  );
}

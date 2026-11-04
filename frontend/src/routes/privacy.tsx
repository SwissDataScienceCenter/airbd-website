import type { Route } from "./+types/privacy";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Privacy Notice" },
    {
      name: "description",
      content: "Privacy notice for the AI-Ready Brain Data Platform",
    },
  ];
}

export default function Privacy() {
  return (
    <>
      <h1>Privacy notice</h1>
    </>
  );
}

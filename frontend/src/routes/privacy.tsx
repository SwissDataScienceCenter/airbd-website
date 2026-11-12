import type { Route } from "./+types/privacy";
import { Container } from "@/components/Container";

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
    <Container>
      <h1>Privacy notice</h1>
    </Container>
  );
}

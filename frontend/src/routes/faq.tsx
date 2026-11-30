import type { Route } from "./+types/faq";
import { Container } from "@/components/Container";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "FAQ" },
    {
      name: "description",
      content: "Frequently asked questions page",
    },
  ];
}

export default function Faq() {
  return (
    <Container>
      <h1>FAQ</h1>
      <div className="my-4 flex flex-col gap-2">
        <h3>Frequently asked question 1</h3>
        <p>Answer to frequently asked question 1</p>
      </div>
    </Container>
  );
}

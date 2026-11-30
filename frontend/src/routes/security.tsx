import type { Route } from "./+types/security";
import { Container } from "@/components/Container";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Security" },
    {
      name: "description",
      content: "Details on security and governance in AIR.BD",
    },
  ];
}

export default function Security() {
  return (
    <Container>
      <h1>Security</h1>
      <div className="my-4 flex flex-col gap-2">
        <p>Some details on security and governance in AIR.BD.</p>
      </div>
    </Container>
  );
}

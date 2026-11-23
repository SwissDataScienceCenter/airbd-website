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
      <div className="my-4 flex flex-col gap-2">
        <h3>Who is responsible</h3>
        <p>
          The Wyss Center for Bio and Neuroengineering, Geneva, as controller,
          with the contact its own privacy policy gives.
        </p>
      </div>
      <div className="my-4 flex flex-col gap-2">
        <h3>The public website</h3>
        <p>No cookies, no analytics and no tracking.</p>
        <p>
          What the web server records about a visit, and for how long, as the
          operator of Leonhard Med (LeoMed) states it.
        </p>
      </div>
      <div className="my-4 flex flex-col gap-2">
        <h3>The AIR.BD console</h3>
        <p>
          Signing in with SWITCH edu-ID: which attributes the console receives,
          and the session cookie.
        </p>
        <p>
          A project: each member&apos;s name, email address and organisation, as
          the AIR.BD operator enters them, and the project proposal kept with
          it.
        </p>
        <p>
          The AI Hub Access Acknowledgement: each acceptance and
          countersignature, kept so that they can be produced to ETH
          Zurich&apos;s Scientific IT Services.
        </p>
        <p>
          Onboarding: each person&apos;s steps and their dates, and the details
          a request to Leonhard Med or BioMedIT support carries.
        </p>
        <p>
          Email: notifications and support requests sent through the Wyss
          Center&apos;s Microsoft 365.
        </p>
      </div>
      <div className="my-4 flex flex-col gap-2">
        <h3>Who sees it</h3>
        <p>
          A dataset&apos;s AIR.BD data owner sees each project that reaches that
          dataset, with its proposal.
        </p>
        <p>A project&apos;s lead sees how far each member has got.</p>
        <p>
          Leonhard Med and BioMedIT support receive what each request needs.
        </p>
      </div>
      <div className="my-4 flex flex-col gap-2">
        <h3>Where it is kept, and for how long</h3>
        <p>Inside Leonhard Med, at ETH Zurich, in Switzerland.</p>
        <p>How long each kind of record is kept, once that is decided.</p>
      </div>
      <div className="my-4 flex flex-col gap-2">
        <h3>Your rights</h3>
        <p>
          Under Swiss data protection law, and the GDPR where it applies, and
          whom to ask.
        </p>
      </div>
    </Container>
  );
}

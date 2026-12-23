import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ButtonMailto from "@/components/ButtonMailto";

type stepsType = {
  title?: string;
  content: React.ReactNode;
  className?: string;
};

type stepsCardProps = {
  title: string;
  content: React.ReactNode;
  className?: string;
};

function StepsCard({ title, content, className }: stepsCardProps) {
  return (
    <Card
      className={cn("rounded-none border-x-0 bg-transparent ring-0", className)}
    >
      <span className="type-title-sm text-emphasis max-lg:hidden">{title}</span>
      <CardContent className="flex gap-2 border-t border-b-0 border-t-brand px-0 pt-2 type-body">
        <span className="type-title-sm text-emphasis lg:hidden">{title}</span>
        <span className="min-w-0 wrap-anywhere">{content}</span>
      </CardContent>
    </Card>
  );
}

const steps: stepsType[] = [
  {
    content: (
      <>
        <b>Write to us</b> at{" "}
        <ButtonMailto
          email="airbd@wysscenter.ch"
          className="inline-block max-w-full truncate align-bottom underline"
        />{" "}
        with the project you have in mind.
      </>
    ),
  },
  {
    content: (
      <>
        <b>Agree on the project.</b> The AIR.BD manager agrees it with you: its
        partners, and the data each brings.
      </>
    ),
  },
  {
    content: (
      <>
        <b>Set up access,</b> in two meetings with the AIR.BD operator.
      </>
    ),
    className: "sm:border-b sm:border-b-brand lg:border-b-0",
  },
  {
    content: (
      <>
        <b>Start working.</b>
      </>
    ),
    className: "max-lg:border-b max-lg:border-b-brand",
  },
];

export default function WorkingWithAirbd() {
  return (
    <div className="flex flex-col gap-6 sm:flex-row">
      <div className="flex flex-col gap-4 sm:w-1/3 lg:w-1/4">
        <p>
          <b>Planning a new study?</b>
          <br />
          Get in touch with us first, and then name AIR.BD in your ethics
          application. We can support your application.
        </p>
        <ButtonMailto
          label="Get in touch"
          email="airbd@wysscenter.ch"
          className={cn(buttonVariants(), "h-10 w-fit px-8 type-button")}
        />
      </div>
      <div className="grid gap-x-8 sm:w-2/3 sm:grid-cols-2 lg:w-3/4 lg:grid-cols-4">
        {steps.map((e, index) => (
          <StepsCard
            key={index}
            title={String(index + 1)}
            content={e.content}
            className={e.className}
          />
        ))}
      </div>
    </div>
  );
}

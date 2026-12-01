import { cn } from "@/lib/utils";
import {
  Activity,
  Check,
  FilePenLine,
  Lock,
  SmartphoneUserRound,
  WifiOff,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

type featuresType = {
  icon: React.ReactNode;
  title: string;
  description: string;
  className?: string;
};

function FeaturesCard({ icon, title, description, className }: featuresType) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 pr-2 lg:border-r lg:border-r-brand",
        className,
      )}
    >
      {icon}
      <p className="font-bold">{title}</p>
      <p>{description}</p>
    </div>
  );
}

const features: featuresType[] = [
  {
    icon: <WifiOff />,
    title: "Closed network",
    description: "No internet access from inside.",
  },
  {
    icon: <SmartphoneUserRound />,
    title: "Two-factor login",
    description: "On every connection.",
  },
  {
    icon: <FilePenLine />,
    title: "Signed use policy",
    description: "Every user signs before getting access.",
  },
  {
    icon: <Activity />,
    title: "Monitored activity",
    description: "Work with sensitive data is logged.",
    className: "lg:border-r-0",
  },
];

export default function SecurityFeatures() {
  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-col gap-4 rounded-2xl bg-highlight px-4 py-8 sm:w-fit">
        <p className="flex flex-row items-center gap-1 text-emphasis">
          <Lock />
          <span className="font-semibold uppercase">On Leonhard Med</span>
        </p>
        <p className="font-bold">
          ETH Zurich&apos;s secure platform for sensitive research data
        </p>
        <Badge
          variant="outline"
          className="h-auto max-w-full border-none bg-(--color-status-waiting-bg) p-3 type-body font-normal wrap-break-word whitespace-normal text-(--color-status-waiting-text) [&>svg]:shrink-0"
        >
          <Check data-icon="inline-start" />
          ISO 27001 certified
        </Badge>
        <Badge
          variant="outline"
          className="h-auto max-w-full border-none bg-(--color-status-waiting-bg) p-3 type-body font-normal wrap-break-word whitespace-normal text-(--color-status-waiting-text) [&>svg]:shrink-0"
        >
          <Check data-icon="inline-start" />
          Compliant with Swiss data protection law
        </Badge>
        <Badge
          variant="outline"
          className="h-auto max-w-full border-none bg-(--color-status-waiting-bg) p-3 type-body font-normal wrap-break-word whitespace-normal text-(--color-status-waiting-text) [&>svg]:shrink-0"
        >
          <Check data-icon="inline-start" />
          BioMedIT node Zurich
        </Badge>
      </div>
      <div className="flex flex-col gap-4 text-white">
        <p className="type-label font-semibold">Built-in security</p>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((e, index) => (
            <FeaturesCard key={index} {...e} />
          ))}
        </div>
      </div>
    </div>
  );
}

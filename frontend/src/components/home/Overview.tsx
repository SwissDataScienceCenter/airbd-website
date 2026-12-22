import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  EyeOff,
  FileCheck,
  KeyRound,
  Layers,
  Lock,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

type stepsType = {
  header: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  chipText: string;
  chipIcon: React.ReactNode;
  schemaSrc: string;
};

const steps: stepsType[] = [
  {
    header: "At each partner",
    title: "De-identify",
    icon: <EyeOff size={28} />,
    description:
      "Each partner removes names and other identifying details from its own data before uploading it.",
    chipText: "Encrypted before it enters Leonhard Med",
    chipIcon: <Lock size={16} />,
    schemaSrc: "/overview/step1.svg",
  },
  {
    header: "Inside Leonhard Med",
    title: "Standardize data",
    icon: <Layers size={28} />,
    description:
      "The AIR.BD team converts each partner's data into a standardized format.",
    chipText: "One format for every dataset",
    chipIcon: <Layers size={16} />,
    schemaSrc: "/overview/step2.svg",
  },
  {
    header: "Inside Leonhard Med",
    title: "Grant access",
    icon: <KeyRound size={28} />,
    description:
      "Each data owner decides which participants and modalities each project can see, and can take that access back.",
    chipText: "Data owners stay in control of permissions",
    chipIcon: <SlidersHorizontal size={16} />,
    schemaSrc: "/overview/step3.svg",
  },
  {
    header: "Inside Leonhard Med",
    title: "Analyze in place",
    icon: <UsersRound size={28} />,
    description:
      "Processing runs where the data is stored: interactive analyses, CPU/GPU computing, AI model training, automated pipelines and web applications.",
    chipText: "High-performance computing on secure infrastructure",
    chipIcon: <Cpu size={16} />,
    schemaSrc: "/overview/step4.svg",
  },
  {
    header: "At the airlock",
    title: "Clear results",
    icon: <FileCheck size={28} />,
    description:
      "Results leave only through the airlock, such as statistics, figures or a trained model. Each one gets a privacy audit, checking that aggregates and models reveal nothing about individual patients, and the data owner confirms it fits their agreements.",
    chipText: "Raw data never leaves",
    chipIcon: <Lock size={16} />,
    schemaSrc: "/overview/step5.svg",
  },
];

type StepButtonProps = {
  title: string;
  active: boolean;
  step: number;
  updateStep: (newStep: number) => void;
};

function StepButton({ title, active, step, updateStep }: StepButtonProps) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      onClick={() => updateStep(step)}
      className={cn(
        "h-16 px-1 type-label-md font-semibold wrap-break-word whitespace-normal",
        !active && "bg-white",
      )}
    >
      <div
        className={cn(
          "mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white type-label",
          active
            ? "text-emphasis"
            : "border border-rule text-(--color-text-primary)",
        )}
      >
        {step + 1}
      </div>
      {title}
    </Button>
  );
}

type StepCardProps = stepsType & {
  step: number;
  updateStep: (newStep: number) => void;
};

function StepCard({
  header,
  title,
  icon,
  description,
  chipText,
  chipIcon,
  schemaSrc,
  step,
  updateStep,
}: StepCardProps) {
  return (
    <div className="flex flex-row">
      <div className="flex grow flex-col gap-6 p-10 pb-0">
        <div className="flex flex-row items-center gap-4">
          <div className="inline-flex size-15 shrink-0 items-center justify-center rounded-full border-2 border-emphasis text-emphasis">
            {icon}
          </div>
          <div className="flex flex-col gap-1">
            <p className="type-body-sm font-medium text-emphasis">{`Step ${step + 1} of ${steps.length} - ${header}`}</p>
            <p className="type-h2">{title}</p>
          </div>
        </div>
        <p>{description}</p>
        <div className="flex h-auto w-fit flex-row items-center gap-2 rounded-2xl bg-chrome px-4 py-3 type-body-sm font-medium wrap-break-word whitespace-normal text-emphasis">
          {chipIcon}
          <span>{chipText}</span>
        </div>
        <div className="mt-auto flex flex-row gap-2">
          {step > 0 && (
            <Button
              variant="outline"
              onClick={() => updateStep(step - 1)}
              className="type-button"
            >
              <ChevronLeft data-icon="inline-start" /> Back
            </Button>
          )}
          {step < steps.length - 1 && (
            <Button
              onClick={() => updateStep(step + 1)}
              className="type-button"
            >
              Next
              <ChevronRight data-icon="inline-start" />
            </Button>
          )}
        </div>
      </div>
      <img
        src={schemaSrc}
        alt={`Schema for step: ${title}`}
        className="h-auto max-w-full"
      />
    </div>
  );
}

export default function Overview() {
  const [currentStep, setCurrentStep] = useState(0);

  const updateCurrentStep = (newStep: number) => {
    if (newStep >= 0 && newStep < steps.length) setCurrentStep(newStep);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-5 gap-2.5">
        <p className="border-b-2 border-b-rule pb-2 type-body-sm font-medium text-(--color-text-secondary)">
          Each partner
        </p>
        <p className="col-span-3 flex flex-row items-center gap-2 border-b-2 border-b-(--color-border-attention) pb-2 type-body-sm font-medium text-emphasis">
          <Lock size={16} />
          <span>Inside Leonhard Med</span>
        </p>
        <p className="border-b-2 border-b-rule pb-2 type-body-sm font-medium">
          What leaves
        </p>
      </div>
      <div className="grid grid-cols-5 gap-2.5">
        {steps.map((e, index) => (
          <StepButton
            key={index}
            title={e.title}
            active={currentStep == index}
            step={index}
            updateStep={updateCurrentStep}
          />
        ))}
      </div>
      <StepCard
        {...steps[currentStep]}
        step={currentStep}
        updateStep={updateCurrentStep}
      />
    </div>
  );
}

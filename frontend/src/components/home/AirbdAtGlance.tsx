import {
  Brain,
  CalendarHeart,
  PersonStanding,
  Scan,
  SquareActivity,
} from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type statsType = {
  number: string;
  caption: string;
};

type modalityType = {
  title: string;
  icon: React.ReactNode;
  description: string;
  comingSoon: boolean;
};

function StatsCard({ number, caption }: statsType) {
  return (
    <div className="grow rounded-2xl bg-chrome-inner px-4 py-4 text-center">
      <div className="text-emphasis type-display">
        <span className="font-bold">{number}</span>
      </div>
      <p className="text-emphasis">{caption}</p>
    </div>
  );
}

function ModalityCard(props: modalityType) {
  return (
    <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
      <CardTitle className="flex flex-row gap-2 font-bold">
        {props.icon}
        <span>
          {props.title}{" "}
          {props.comingSoon && <span className="text-emphasis">(*)</span>}
        </span>
      </CardTitle>
      <CardContent className="px-0 wrap-anywhere type-body">
        {props.description}
      </CardContent>
    </Card>
  );
}

const stats: statsType[] = [
  { number: "~17,800", caption: "hours of recordings" },
  { number: "~1,650", caption: "participants" },
  { number: "~15", caption: "users" },
  { number: "2", caption: "partner projects" },
  { number: "~5.9", caption: "terabytes (TB) of data" },
];

const modalities: modalityType[] = [
  {
    title: "Brain activity",
    icon: <Brain className="text-emphasis" />,
    description:
      "high-density, wearable and sleep electroencephalography (EEG); routine clinical EEG",
    comingSoon: true,
  },
  {
    title: "Imaging",
    icon: <Scan className="text-emphasis" />,
    description: "magnetic resonance imaging (MRI) at 3 and 7 tesla",
    comingSoon: true,
  },
  {
    title: "Physiology",
    icon: <SquareActivity className="text-emphasis" />,
    description:
      "electromyography (EMG), electrocardiography (ECG), electrodermal activity (EDA), photoplethysmography (PPG) and respiration",
    comingSoon: false,
  },
  {
    title: "Behaviour",
    icon: <PersonStanding className="text-emphasis" />,
    description: "motion, eye tracking, video, audio and clinical assessments",
    comingSoon: false,
  },
  {
    title: "Real world",
    icon: <CalendarHeart className="text-emphasis" />,
    description: "months of continuous wearable monitoring",
    comingSoon: true,
  },
];

export default function AirbdAtGlance() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:items-stretch">
        {stats.map((e, index) => (
          <StatsCard key={index} {...e} />
        ))}
      </div>
      <div className="flex flex-col gap-4 lg:gap-6">
        <div className="flex flex-col gap-4 border-b border-brand pb-4 lg:grid lg:grid-cols-5 lg:border-b-0 lg:pb-0">
          {modalities.map((e) => (
            <ModalityCard key={e.title} {...e} />
          ))}
        </div>
        <Badge
          variant="outline"
          className="border-(--color-status-waiting-border) bg-(--color-status-waiting-bg) p-3 text-(--color-status-waiting-text) type-chip"
        >
          (*) coming soon
        </Badge>
      </div>
    </div>
  );
}

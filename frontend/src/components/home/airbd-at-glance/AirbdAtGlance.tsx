import {
  Brain,
  CalendarHeart,
  PersonStanding,
  Scan,
  SquareActivity,
} from "lucide-react";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { Container, Section } from "@/components/Container";
import { Badge } from "@/components/ui/badge";

function StatsCard({ number, caption }: { number: string; caption: string }) {
  return (
    <div className="grow rounded-2xl bg-chrome-inner px-4 py-4 text-center">
      <div className="text-emphasis type-display">
        <span className="font-bold">{number}</span>
      </div>
      <p className="text-emphasis">{caption}</p>
    </div>
  );
}

export default function AirbdAtGlance() {
  return (
    <Section className="bg-highlight">
      <Container className="flex flex-col gap-6">
        <h4>AIR.BD at a glance</h4>
        <div className="grid gap-4 sm:grid-cols-2 lg:hidden">
          <div className="flex flex-col flex-wrap gap-4 sm:flex-row sm:items-center">
            <StatsCard number="~17,800" caption="hours of recordings" />
            <StatsCard number="~1,650" caption="participants" />
            <StatsCard number="~15" caption="users" />
            <StatsCard number="2" caption="partner projects" />
            <StatsCard number="~5.9" caption="terabytes (TB) of data" />
          </div>
          <div className="flex flex-col gap-4">
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <Brain className="text-emphasis" />
                <span>
                  Brain activity <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                high-density, wearable and sleep electroencephalography (EEG);
                routine clinical EEG
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <Scan className="text-emphasis" />
                <span>
                  Imaging <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                magnetic resonance imaging (MRI) at 3 and 7 tesla
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <SquareActivity className="text-emphasis" />
                <span>Physiology</span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                electromyography (EMG), electrocardiography (ECG), electrodermal
                activity (EDA), photoplethysmography (PPG) and respiration
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <PersonStanding className="text-emphasis" />
                <span>Behaviour</span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                motion, eye tracking, video, audio and clinical assessments
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <CalendarHeart className="text-emphasis" />
                <span>
                  Real world <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                months of continuous wearable monitoring
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0" />
            <Badge
              variant="outline"
              className="border-(--color-status-waiting-border) bg-(--color-status-waiting-bg) p-3 text-(--color-status-waiting-text) type-chip"
            >
              (*) coming soon
            </Badge>
          </div>
        </div>
        <div className="flex flex-col gap-6 max-lg:hidden">
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
            <StatsCard number="~17,800" caption="hours of recordings" />
            <StatsCard number="~1,650" caption="participants" />
            <StatsCard number="~15" caption="users" />
            <StatsCard number="2" caption="partner projects" />
            <StatsCard number="~5.9" caption="terabytes (TB) of data" />
          </div>
          <div className="grid gap-4 sm:grid-cols-5">
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <Brain className="text-emphasis" />
                <span>
                  Brain activity <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                high-density, wearable and sleep electroencephalography (EEG);
                routine clinical EEG
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <Scan className="text-emphasis" />
                <span>
                  Imaging <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                magnetic resonance imaging (MRI) at 3 and 7 tesla
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <SquareActivity className="text-emphasis" />
                <span>Physiology</span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                electromyography (EMG), electrocardiography (ECG), electrodermal
                activity (EDA), photoplethysmography (PPG) and respiration
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <PersonStanding className="text-emphasis" />
                <span>Behaviour</span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                motion, eye tracking, video, audio and clinical assessments
              </CardContent>
            </Card>
            <Card className="rounded-none border-x-0 border-t border-t-brand bg-transparent pb-0 ring-0">
              <CardTitle className="flex flex-row gap-2 font-bold">
                <CalendarHeart className="text-emphasis" />
                <span>
                  Real world <span className="text-emphasis">(*)</span>
                </span>
              </CardTitle>
              <CardContent className="px-0 wrap-anywhere type-body">
                months of continuous wearable monitoring
              </CardContent>
            </Card>
          </div>
          <Badge
            variant="outline"
            className="border-(--color-status-waiting-border) bg-(--color-status-waiting-bg) p-3 text-(--color-status-waiting-text) type-chip"
          >
            (*) coming soon
          </Badge>
        </div>
      </Container>
    </Section>
  );
}

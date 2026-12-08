type statsType = {
  number: string;
  caption: string;
};

function StatsCard({ number, caption }: statsType) {
  return (
    <div className="grow rounded-2xl bg-(--aihub-blue) px-4 py-4 text-center">
      <div className="type-display wrap-anywhere text-white">{number}</div>
      <p className="wrap-anywhere text-white">{caption}</p>
    </div>
  );
}

const stats: statsType[] = [
  { number: "~17,800", caption: "hours of recordings" },
  { number: "~1,650", caption: "participants" },
  { number: "15", caption: "users" },
  { number: "2", caption: "partner projects" },
  { number: "~5.9", caption: "terabytes (TB) of data" },
];

export default function AirbdAtGlance() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center lg:items-stretch">
      {stats.map((e, index) => (
        <StatsCard key={index} {...e} />
      ))}
    </div>
  );
}

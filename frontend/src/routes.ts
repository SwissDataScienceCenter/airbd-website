import {
  index,
  layout,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";

export default [
  layout("layouts/main.tsx", [
    index("routes/home.tsx"),
    route("datasets", "routes/datasets.tsx"),
    route("datasets/:datasetSlug", "routes/datasetInfo.tsx"),
    route("privacy", "routes/privacy.tsx"),
    route("faq", "routes/faq.tsx"),
    route("security", "routes/security.tsx"),
  ]),
] satisfies RouteConfig;

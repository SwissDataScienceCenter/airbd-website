import { createColumnHelper } from "@tanstack/react-table";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { DatasetRecord } from "@/api/api.types";
import DatasetTable from "@/components/datasets/DatasetTable";
import { DataTable } from "./data-table";
import type { DataTableFeatures } from "./data-table-features";

type Item = { name: string };
const columnHelper = createColumnHelper<DataTableFeatures, Item>();
const columns = columnHelper.columns([
  columnHelper.accessor("name", { header: "Name" }),
]);
const items = [{ name: "Zebra" }, { name: "Apple" }];

describe("DataTable mobile rows", () => {
  it("uses the sorted row model for both the mobile list and desktop table", () => {
    const html = renderToStaticMarkup(
      <DataTable
        columns={columns}
        data={items}
        initialSorting={[{ id: "name", desc: false }]}
        renderMobileRow={(item) => <span>Card: {item.name}</span>}
      />,
    );

    const mobile = html.match(/<ul[^>]*>.*?<\/ul>/)?.[0];
    const desktop = html.match(/<table[^>]*>.*?<\/table>/)?.[0];
    expect(html).toContain('class="sm:hidden"');
    expect(html).toContain('class="hidden sm:block"');
    expect(mobile).toContain("Card: Apple");
    expect(mobile).toContain("Card: Zebra");
    expect(desktop).toContain("Apple");
    expect(desktop).toContain("Zebra");
    expect(mobile?.indexOf("Apple")).toBeLessThan(
      mobile?.indexOf("Zebra") ?? 0,
    );
    expect(desktop?.indexOf("Apple")).toBeLessThan(
      desktop?.indexOf("Zebra") ?? 0,
    );
  });

  it("shows loading and empty states instead of mobile cards", () => {
    const render = (data: Item[], loading: boolean) =>
      renderToStaticMarkup(
        <DataTable
          columns={columns}
          data={data}
          loading={loading}
          renderMobileRow={(item) => <span>Card: {item.name}</span>}
        />,
      );

    const loading = render(items, true);
    expect(loading).toContain("Loading datasets ...");
    expect(loading).not.toContain("Card: Zebra");
    expect(render([], false)).toContain("No results.");
  });

  it("keeps the existing table when no mobile renderer is provided", () => {
    const html = renderToStaticMarkup(
      <DataTable columns={columns} data={items} />,
    );

    expect(html).toContain("<table");
    expect(html).toContain("Zebra");
    expect(html).not.toContain('class="hidden sm:block"');
    expect(html).not.toContain("<ul");
  });

  it("renders a full dataset card with a link for each row", () => {
    const dataset: DatasetRecord = {
      id: "dataset-1",
      slug: "first",
      title: "First dataset",
      organizations: ["Institute"],
      tasks: ["Resting state"],
      created_at: "",
      updated_at: "",
    };
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <DatasetTable datasets={{ results: [dataset] }} loading={false} />
      </MemoryRouter>,
    );
    const mobile = html.match(/<ul[^>]*>.*?<\/ul>/)?.[0];

    expect(mobile).toContain('href="/datasets/dataset-1"');
    expect(mobile).toContain("First dataset");
    expect(mobile).toContain("Institute");
    expect(html.match(/<ul/g)).toHaveLength(1);
  });
});

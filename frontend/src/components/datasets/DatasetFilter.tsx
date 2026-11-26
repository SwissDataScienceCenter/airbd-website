import {
  type filterParams,
  type getDatasetsFacetsResponse,
  type fullFacetsKeysType,
  facetsKeys,
} from "@/api/api.types";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";

interface FieldSetCustomProps {
  title: string;
  facetKey: fullFacetsKeysType;
  facets: getDatasetsFacetsResponse;
  filter: filterParams;
  onCheckedChange: (
    key: fullFacetsKeysType,
    id: string,
    checked: boolean,
  ) => void;
}

function FieldSetCustom({
  title,
  facetKey,
  facets,
  filter,
  onCheckedChange,
}: FieldSetCustomProps) {
  return (
    facets[facetKey] && (
      <FieldSet>
        <FieldLegend variant="label" className="text-emphasis">
          {String(title).toUpperCase()}
        </FieldLegend>
        <FieldGroup className="gap-3">
          {facets[facetKey].map((e) => (
            <Field orientation="horizontal" key={e.id}>
              <Checkbox
                id={`${facetKey}-${e.id}`}
                checked={filter[facetKey]?.includes(e.id) || false}
                onCheckedChange={(checked) =>
                  onCheckedChange(facetKey, e.id, checked)
                }
              />
              <FieldLabel
                htmlFor={`${facetKey}-${e.id}`}
                className="flex justify-between font-normal"
                defaultChecked
              >
                <span>{e.name}</span>
                <span>{e.count}</span>
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </FieldSet>
    )
  );
}

export default function DatasetFilter({
  facets,
  filter = {},
  onFilterChange,
}: {
  facets: getDatasetsFacetsResponse;
  filter: filterParams;
  onFilterChange: (filter: filterParams) => void;
}) {
  const onCheckedChange = (
    key: fullFacetsKeysType,
    id: string,
    checked: boolean,
  ) => {
    const currentValues = filter[key] || [];
    const newValues = checked
      ? [...currentValues, id]
      : currentValues.filter((v) => v !== id);
    onFilterChange({ ...filter, [key]: newValues });
  };

  return (
    <>
      <Button
        onClick={() => onFilterChange({})}
        className="mb-4"
        variant="outline"
      >
        Reset Filters
      </Button>
      <FieldGroup className="w-full max-w-xs">
        {facetsKeys.map((key) => (
          <FieldSetCustom
            key={key}
            facetKey={key}
            title={String(key).toUpperCase()}
            facets={facets}
            filter={filter}
            onCheckedChange={onCheckedChange}
          />
        ))}
        <FieldSetCustom
          facetKey="age_groups"
          title="AGE GROUPS"
          facets={facets}
          filter={filter}
          onCheckedChange={onCheckedChange}
        />
      </FieldGroup>
    </>
  );
}

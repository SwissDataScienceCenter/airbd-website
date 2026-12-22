import { useId } from "react";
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
import { capitalizeFirstLetter } from "@/components/datasets/utils";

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
  const id = useId();
  return (
    facets[facetKey] && (
      <FieldSet>
        <FieldLegend variant="label" className="text-emphasis">
          {title}
        </FieldLegend>
        <FieldGroup className="gap-3">
          {facets[facetKey].map((e, index) => {
            const checked = filter[facetKey]?.includes(e.id) || false;
            // Disable only values that cannot add results; selected values stay
            // enabled so they can always be deselected.
            const disabled = e.available === 0 && !checked;
            return (
              <Field
                orientation="horizontal"
                key={e.id}
                data-disabled={disabled}
              >
                <Checkbox
                  id={`${id}-${index}`}
                  disabled={disabled}
                  checked={checked}
                  onCheckedChange={(checked) =>
                    onCheckedChange(facetKey, e.id, checked)
                  }
                />
                <FieldLabel
                  htmlFor={`${id}-${index}`}
                  className="flex justify-between font-normal"
                >
                  <span>{e.name}</span>
                  <span>{e.available}</span>
                </FieldLabel>
              </Field>
            );
          })}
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
      <FieldGroup className="w-full">
        {facetsKeys.map((key) => (
          <FieldSetCustom
            key={key}
            facetKey={key}
            title={capitalizeFirstLetter(key)}
            facets={facets}
            filter={filter}
            onCheckedChange={onCheckedChange}
          />
        ))}
        <FieldSetCustom
          facetKey="age_groups"
          title="Age groups"
          facets={facets}
          filter={filter}
          onCheckedChange={onCheckedChange}
        />
      </FieldGroup>
    </>
  );
}

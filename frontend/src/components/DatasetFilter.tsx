import {
  type getDatasetsFacetsResponse,
  type facetsKeys,
} from "@/api/api.types";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

const keyArray: facetsKeys[] = [
  "modalities",
  "stimulations",
  "conditions",
  "tasks",
];

export default function DatasetFilter({
  facets,
}: {
  facets: getDatasetsFacetsResponse;
}) {
  return (
    <FieldGroup className="w-full max-w-xs">
      {keyArray.map(
        (key) =>
          facets[key] && (
            <FieldSet key={key}>
              <FieldLegend variant="label">
                {String(key).toUpperCase()}
              </FieldLegend>
              <FieldGroup className="gap-3">
                {facets[key].map((e) => (
                  <Field orientation="horizontal" key={e.id}>
                    <Checkbox id={`finder-pref-${e.id}`} />
                    <FieldLabel
                      htmlFor={`finder-pref-${e.id}`}
                      className="font-normal"
                      defaultChecked
                    >
                      {e.name} ({e.count})
                    </FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </FieldSet>
          ),
      )}
      {facets.age_groups && (
        <FieldSet>
          <FieldLegend variant="label">AGE GROUPS</FieldLegend>
          <FieldGroup className="gap-3">
            {facets.age_groups.map((e) => (
              <Field orientation="horizontal" key={e.id}>
                <Checkbox id={`finder-pref-${e.id}`} />
                <FieldLabel
                  htmlFor={`finder-pref-${e.id}`}
                  className="font-normal"
                  defaultChecked
                >
                  {e.name} ({e.count})
                </FieldLabel>
              </Field>
            ))}
          </FieldGroup>
        </FieldSet>
      )}
    </FieldGroup>
  );
}

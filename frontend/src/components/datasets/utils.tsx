import {
  type ageRangeType,
  type filterParams,
  type fullFacetsKeysType,
  type getDatasetsFacetsResponse,
} from "@/api/api.types";

export function ageRangeLabel(
  ageRange?: ageRangeType,
  tableView?: boolean,
): string {
  if (!ageRange || (!ageRange.min && !ageRange.max)) {
    return tableView ? "" : "-";
  }
  if (!ageRange.min) {
    return `0-${ageRange.max} years`;
  }
  if (!ageRange.max) {
    return `${ageRange.min}+ years`;
  }
  return `${ageRange.min}-${ageRange.max} years`;
}

export function capitalizeFirstLetter(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

/**
 * Returns a copy of `selected` without the facets whose count is now 0 in
 * `facets`, or `null` if no selected value dropped to 0.
 *
 * `selected` is needed because `facets` only holds counts, not which values are
 * selected. The result is the current selection minus the empty values.
 */
export function pruneEmptySelections(
  selected: filterParams,
  facets: getDatasetsFacetsResponse,
): filterParams | null {
  let changed = false;
  const pruned: filterParams = { ...selected };
  for (const key of Object.keys(selected) as fullFacetsKeysType[]) {
    const zero = new Set(
      facets[key]?.filter((f) => f.count === 0).map((f) => f.id),
    );
    const kept = selected[key]?.filter((id) => !zero.has(id));
    if (kept?.length !== selected[key]?.length) {
      pruned[key] = kept;
      changed = true;
    }
  }
  return changed ? pruned : null;
}

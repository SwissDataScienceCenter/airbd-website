import { type ageRangeType } from "@/api/api.types";

export function ageRangeLabel(ageRange: ageRangeType): string {
  if (ageRange.max === undefined) {
    return `${ageRange.min}+ years`;
  }
  if (ageRange.min === ageRange.max) {
    return `${ageRange.min} years`;
  }
  return `${ageRange.min}-${ageRange.max} years`;
}

export function capitalizeFirstLetter(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

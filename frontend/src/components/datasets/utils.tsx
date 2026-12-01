import { type ageRangeType } from "@/api/api.types";

export function ageRangeLabel(ageRange?: ageRangeType) {
  if (!ageRange || (!ageRange.min && !ageRange.max)) {
    return "";
  }
  if (!ageRange.min) {
    return `0-${ageRange.max} years`;
  }
  if (!ageRange.max) {
    return `${ageRange.min}- years`;
  }
  return `${ageRange.min}-${ageRange.max} years`;
}

export function capitalizeFirstLetter(val: string) {
  return String(val).charAt(0).toUpperCase() + String(val).slice(1);
}

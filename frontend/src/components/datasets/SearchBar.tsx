"use client";

import { SearchIcon, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function SearchBar({
  value,
  onSearchFilterChange,
}: {
  value: string;
  onSearchFilterChange: (newValue: string) => void;
}) {
  return (
    <InputGroup>
      <InputGroupInput
        placeholder="Search..."
        value={value}
        onChange={(event) => onSearchFilterChange(event.target.value)}
      />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label="Clear"
            title="Clear"
            size="icon-xs"
            onClick={() => {
              onSearchFilterChange("");
            }}
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

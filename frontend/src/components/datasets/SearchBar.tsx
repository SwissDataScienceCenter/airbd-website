"use client";

import { useState } from "react";
import { SearchIcon, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function SearchBar({
  initialValue,
  onSearchFilterChange,
}: {
  initialValue?: string;
  onSearchFilterChange: (newValue: string) => void;
}) {
  const [inputValue, setInputValue] = useState(initialValue ?? "");

  const onInputValueChange = (newValue: string) => {
    setInputValue(newValue);
    onSearchFilterChange(newValue);
  };

  return (
    <InputGroup>
      <InputGroupInput
        placeholder="Search..."
        value={inputValue}
        onChange={(event) => onInputValueChange(event.target.value)}
      />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      {inputValue && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            aria-label="Clear"
            title="Clear"
            size="icon-xs"
            onClick={() => {
              onInputValueChange("");
            }}
          >
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

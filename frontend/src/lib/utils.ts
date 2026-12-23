import { createCn } from "cn/config";

const TYPE_STYLES = [
  "display",
  "display-sm",
  "title",
  "title-sm",
  "lede",
  "body",
  "body-lg",
  "body-sm",
  "label",
  "label-md",
  "caption",
  "button",
  "chip",
];

export const cn = createCn<"type-style">({
  extend: {
    classGroups: { "type-style": [{ type: TYPE_STYLES }] },
    conflictingClassGroups: {
      "type-style": ["font-size", "leading"],
      "font-size": ["type-style"],
    },
  },
});

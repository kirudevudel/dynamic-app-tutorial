import type { InstantRules } from "@instantdb/react";

const rules: InstantRules = {
  allow: {
    "profiles": {
      read: true,
      create: "auth != null",
      update: "auth != null",
      delete: "auth != null",
    },
    "poems": {
      read: true,
      create: "auth != null",
      update: "auth != null",
      delete: "auth != null",
    },
  },
};

export default rules;

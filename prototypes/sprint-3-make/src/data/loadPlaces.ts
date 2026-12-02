import rawPlaceData from "./places.json?raw";
import type { PlacesData } from "../store/types";

function parseJsonStream(source: string): unknown[] {
  const values: unknown[] = [];
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      continue;
    }

    if (character === '"') {
      inString = true;
    } else if (character === "{" || character === "[") {
      if (depth === 0) start = index;
      depth += 1;
    } else if (character === "}" || character === "]") {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        values.push(JSON.parse(source.slice(start, index + 1)));
        start = -1;
      }
    }
  }

  return values;
}

const requiredKeys = [
  "now",
  "origin",
  "moods",
  "quickMoods",
  "cuisineGroups",
  "quickCuisines",
  "lists",
  "sources",
  "ratingLabels",
  "verdicts",
  "recentlySaved",
  "logGuess",
  "fuzzyChecks",
  "shareDemo",
  "map",
  "places",
  "visits",
] as const;

function isPlacesData(value: unknown): value is PlacesData {
  return (
    typeof value === "object" &&
    value !== null &&
    requiredKeys.every((key) => key in value)
  );
}

const values = parseJsonStream(rawPlaceData);
let loadedData: PlacesData | undefined;

for (let index = values.length - 1; index >= 0; index -= 1) {
  const candidate = values[index];
  if (isPlacesData(candidate)) {
    loadedData = candidate;
    break;
  }
}

if (!loadedData) {
  throw new Error("The places dataset is missing its required fields.");
}

const data: PlacesData = loadedData;

export default data;

import { createInscriptComposer, INSCRIPT_KEYMAP, mapInscriptKey } from "./inscript";
import { createKrutiDevComposer, KRUTI_DEV_KEYMAP, mapKrutiDevKey } from "./kruti-dev";
import {
  createRemingtonGailComposer,
  mapRemingtonGailKey,
  REMINGTON_GAIL_KEYMAP
} from "./remington-gail";
import type { HindiComposer, HindiLayoutId, KeyMapPair, KeystrokeInput } from "./types";

export * from "./types";
export * from "./remington-gail";
export * from "./inscript";
export * from "./kruti-dev";
export * from "./special-chars";

export function getLayoutKeyMap(layout: HindiLayoutId): Record<string, KeyMapPair> {
  switch (layout) {
    case "remington-gail":
      return REMINGTON_GAIL_KEYMAP;
    case "inscript":
      return INSCRIPT_KEYMAP;
    case "kruti-dev":
      return KRUTI_DEV_KEYMAP;
    default:
      throw new Error(`Unsupported Hindi layout: ${String(layout)}`);
  }
}

export function mapHindiKey(layout: HindiLayoutId, event: KeystrokeInput): string | null {
  switch (layout) {
    case "remington-gail":
      return mapRemingtonGailKey(event);
    case "inscript":
      return mapInscriptKey(event);
    case "kruti-dev":
      return mapKrutiDevKey(event);
    default:
      throw new Error(`Unsupported Hindi layout: ${String(layout)}`);
  }
}

export function createHindiComposer(layout: HindiLayoutId, initialText = ""): HindiComposer {
  switch (layout) {
    case "remington-gail":
      return createRemingtonGailComposer(initialText);
    case "inscript":
      return createInscriptComposer(initialText);
    case "kruti-dev":
      return createKrutiDevComposer(initialText);
    default:
      throw new Error(`Unsupported Hindi layout: ${String(layout)}`);
  }
}

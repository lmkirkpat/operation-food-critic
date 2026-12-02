import type { LinkArrival } from "../components/SaveFromLink";

export interface IncomingShare {
  text: string;
  arrival: LinkArrival;
}

/**
 * A share arriving by URL: #save?t=<text> from the iPhone Shortcut, or
 * ?share=1&title=…&text=…&url=… from Android's share sheet (the manifest's
 * share_target). Reads only; clearIncomingShare() removes it from the URL.
 */
export function readIncomingShare(): IncomingShare | null {
  const { hash, search } = window.location;
  if (hash.toLocaleLowerCase().startsWith("#save")) {
    const query = hash.slice(hash.indexOf("?") + 1);
    const text = hash.includes("?") ? (new URLSearchParams(query).get("t") ?? "") : "";
    return { text, arrival: "shortcut" };
  }
  const params = new URLSearchParams(search);
  if (params.get("share") === "1") {
    const text = ["title", "text", "url"]
      .map((key) => params.get(key)?.trim() ?? "")
      .filter(Boolean)
      .join(" ");
    return { text, arrival: "android" };
  }
  return null;
}

/** So a reload doesn't reopen the sheet. */
export function clearIncomingShare() {
  const params = new URLSearchParams(window.location.search);
  ["share", "title", "text", "url"].forEach((key) => params.delete(key));
  const search = params.toString();
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${search ? `?${search}` : ""}#find`,
  );
}

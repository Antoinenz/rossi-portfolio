// Pictures an agent sends with curl. Most repos are private, and a screenshot is far too big to go through a
// model as base64. They wait here, in memory, until add_picture asks for them.
import { randomBytes } from "node:crypto";
import { Refused } from "./check.ts";

const hour = 60 * 60 * 1000;
const most = 12;

export function openUploads() {
  const kept = new Map<string, { bytes: Buffer; since: number }>();
  const tidy = () => {
    for (const [name, { since }] of kept) if (Date.now() - since > hour) kept.delete(name);
  };

  return {
    /** The name that add_picture takes. The oldest makes room when there are too many. */
    keep(bytes: Buffer) {
      tidy();
      while (kept.size >= most) kept.delete(kept.keys().next().value!);
      const name = randomBytes(6).toString("hex");
      kept.set(name, { bytes, since: Date.now() });
      return name;
    },
    get(name: string) {
      tidy();
      const found = kept.get(name);
      if (!found) throw new Refused(`upload: there is no "${name}". Uploads are kept for an hour, send the file again`);
      return found.bytes;
    },
  };
}

export type Uploads = ReturnType<typeof openUploads>;

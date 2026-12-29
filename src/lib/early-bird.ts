import "server-only";
import { cacheLife } from "next/cache";
import { earlyBirdOpen } from "@/content/pricing";

/** Whether the early bird price is still on. Rechecked every few minutes, so pages change over on their own. */
export async function earlyBirdIsOpen() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 });
  return earlyBirdOpen();
}

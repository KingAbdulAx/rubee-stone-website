import { earlyBirdDate, earlyBirdEnds, naira, pricing } from "@/content/pricing";
import { routes } from "@/content/site";
import { earlyBirdIsOpen } from "@/lib/early-bird";
import { EarlyBirdCountdown } from "./EarlyBirdCountdown";

export async function EarlyBirdBar() {
  if (!(await earlyBirdIsOpen())) return null;
  return (
    <EarlyBirdCountdown
      endsAt={earlyBirdEnds.getTime()}
      price={naira(pricing.earlyBird)}
      until={earlyBirdDate}
      href={`${routes.retreat}#price`}
    />
  );
}

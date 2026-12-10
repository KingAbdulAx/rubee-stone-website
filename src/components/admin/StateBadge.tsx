import { stateLabels } from "@/lib/admin/registrations";
import type { RegistrationState } from "@/lib/db/schema";
import { stateBadge } from "./styles";

export function StateBadge({ state }: { state: RegistrationState }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${stateBadge[state] ?? ""}`}>
      {stateLabels[state]}
    </span>
  );
}

import { ButtonLink, WhatsAppButton } from "@/components/ui/Button";
import { earlyBirdDate, naira, pricing } from "@/content/pricing";
import { whatsappRegisterMessage } from "@/content/retreat";
import { routes, whatsappLink } from "@/content/site";
import { earlyBirdIsOpen } from "@/lib/early-bird";

/** The booking and WhatsApp buttons with the price beside them, so nobody clicks without seeing it. */
export async function PriceCta({ tone = "default", className = "" }: { tone?: "default" | "onDark"; className?: string }) {
  const early = await earlyBirdIsOpen();
  const dark = tone === "onDark";
  return (
    <div className={`flex flex-col items-center gap-6 text-center ${className}`}>
      <div>
        <p className={`font-serif text-3xl ${dark ? "text-ivory" : "text-primary"}`}>
          {naira(pricing.standard)} <span className={`text-xl ${dark ? "text-sand" : "text-muted"}`}>per person</span>
        </p>
        {early && (
          <p className={`mt-1 ${dark ? "text-sand" : "text-muted"}`}>
            Early bird: <strong className={dark ? "text-gold-light" : "text-primary"}>{naira(pricing.earlyBird)}</strong> paid in
            full by {earlyBirdDate}
          </p>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        <ButtonLink href={routes.retreatRegister} variant={dark ? "light" : "primary"}>
          Reserve your place
        </ButtonLink>
        <WhatsAppButton href={whatsappLink(whatsappRegisterMessage)} label="Speak to us on WhatsApp" tone={tone} />
      </div>
    </div>
  );
}

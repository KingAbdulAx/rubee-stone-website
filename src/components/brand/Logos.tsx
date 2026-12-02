import Image from "next/image";
import { company } from "@/content/site";
import { retreat } from "@/content/retreat";

export function RubeeStoneLogo({ className = "h-14 w-auto" }: { className?: string }) {
  return (
    <Image
      src="/brand/rubee-stone/logo.png"
      alt={company.legalName}
      width={1200}
      height={1057}
      priority
      className={className}
    />
  );
}

export function RetreatLogoHorizontal({
  reverse = false,
  className = "h-12 w-auto",
}: {
  reverse?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={reverse ? "/brand/btsd/logo-horizontal-reverse.svg" : "/brand/btsd/logo-horizontal.svg"}
      alt={retreat.name}
      width={595}
      height={208}
      priority
      className={className}
    />
  );
}

export function RetreatLogoStacked({
  reverse = false,
  className = "h-auto w-full max-w-xl",
}: {
  reverse?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={reverse ? "/brand/btsd/logo-stacked-reverse.svg" : "/brand/btsd/logo-stacked.svg"}
      alt={`${retreat.name}: ${retreat.type}`}
      width={699}
      height={314}
      priority
      className={className}
    />
  );
}

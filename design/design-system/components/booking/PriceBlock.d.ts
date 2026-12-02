/**
 * "Vanaf"-price with one-sentence season note, or a full cost summary with total.
 * @startingPoint section="Booking" subtitle="Prijsblok vanaf-prijs en totaaloverzicht" viewport="700x420"
 */
export interface PriceBlockProps {
  /** Lowest nightly/weekly price in EUR (from-mode). */
  from?: number;
  unit?: string;
  /** Season explanation in 1 sentence. */
  note?: string;
  /** Summary mode: cost lines incl. schoonmaak + toeristenbelasting. Total is summed. */
  lines?: { label: string; amount: number }[];
  totalLabel?: string;
  /** CTA label; pass null to hide. */
  cta?: string | null;
  onCta?: () => void;
  /** Reassurance line. Keep claims careful (no "altijd goedkoper"). */
  trust?: string | null;
  style?: React.CSSProperties;
}
export declare function PriceBlock(props: PriceBlockProps): JSX.Element;

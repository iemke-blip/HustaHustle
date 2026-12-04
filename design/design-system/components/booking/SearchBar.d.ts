/**
 * Dates + guests (+ unit for multi-unit houses) in the hero. CTA "Bekijk prijs".
 * @startingPoint section="Booking" subtitle="Zoekbalk in de hoofdfoto, desktop en mobiel" viewport="700x380"
 */
export interface SearchBarProps {
  /** bar = one row (desktop ≥ 900px); stacked = 2-col grid (mobile). */
  layout?: 'bar' | 'stacked';
  /** Unit names for multi-unit houses (pilot: 3 appartementen). Adds an "Appartement" field. */
  units?: string[];
  unit?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  ctaLabel?: string;
  /** Fired with "unit" | "in" | "out" | "guests" when a field is tapped. */
  onField?: (field: string) => void;
  onSubmit?: () => void;
  style?: React.CSSProperties;
}
export declare function SearchBar(props: SearchBarProps): JSX.Element;

export interface CalendarMonthProps {
  /** Heading, e.g. "Februari 2026". */
  month?: string;
  /** Days in month. */
  days?: number;
  /** Empty cells before day 1 (0 = Monday start). */
  startOffset?: number;
  /** Booked day numbers. */
  booked?: number[];
  /** Days 1..past render as past. */
  past?: number;
  /** [arrival, departure] day numbers. */
  range?: [number, number];
  today?: number;
  onSelect?: (day: number) => void;
  onPrev?: () => void;
  onNext?: () => void;
  /** Weekday labels (i18n). */
  weekdays?: string[];
  style?: React.CSSProperties;
}
export declare function CalendarMonth(props: CalendarMonthProps): JSX.Element;

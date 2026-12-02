export interface CalendarDayProps {
  /** Day of month. */
  day: number;
  /** free = vrij; selected = aankomst/vertrek; range = nachten ertussen; booked = bezet (hatched + struck through, not colour-only); past = verleden. */
  state?: 'free' | 'selected' | 'range' | 'booked' | 'past';
  /** Adds a dot under the number. */
  today?: boolean;
  onClick?: (day: number) => void;
  style?: React.CSSProperties;
}
export declare function CalendarDay(props: CalendarDayProps): JSX.Element;

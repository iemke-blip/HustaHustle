export interface ReviewCardProps {
  name?: string;
  /** Guest's home town. */
  origin?: string;
  /** Month + year of stay ("januari 2026"). */
  date?: string;
  score?: number;
  scale?: number;
  /** Google | Booking | Airbnb | Eigen gasten */
  source?: string;
  /** Review text, ideally 1–4 sentences. */
  text?: string;
  /** Optional context: "Gezin met 2 kinderen", "Skiweek". */
  stay?: string;
  style?: React.CSSProperties;
}
export declare function ReviewCard(props: ReviewCardProps): JSX.Element;

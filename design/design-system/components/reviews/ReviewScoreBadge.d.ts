/**
 * Review score + count + source. Must be visible above the fold on 390px.
 * @startingPoint section="Reviews" subtitle="Reviewscore met aantal en bron, ook op de hoofdfoto" viewport="700x300"
 */
export interface ReviewScoreBadgeProps {
  /** Score, rendered with Dutch decimal comma (9,4). */
  score?: number;
  /** 10 (Booking/Google normalised) or 5 (Airbnb). */
  scale?: number;
  /** Number of reviews. 0 renders the empty state. */
  count?: number;
  /** Google | Booking | Airbnb | Eigen gasten */
  source?: string;
  /** Override the verdict word (i18n). */
  label?: string;
  /** solid = card; onPhoto = dark blurred capsule for hero; inline = no container. */
  variant?: 'solid' | 'onPhoto' | 'inline';
  /** Shown when count is 0. */
  emptyLabel?: string;
  style?: React.CSSProperties;
}
export declare function ReviewScoreBadge(props: ReviewScoreBadgeProps): JSX.Element;

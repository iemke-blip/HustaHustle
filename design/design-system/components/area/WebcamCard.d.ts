export interface WebcamCardProps {
  /** Latest still image URL. */
  src?: string;
  title?: string;
  updated?: string;
  /** Link to the live stream (opens externally). */
  href?: string;
  /** No webcam / offline. */
  empty?: boolean;
  style?: React.CSSProperties;
}
export declare function WebcamCard(props: WebcamCardProps): JSX.Element;

export interface CookieBannerProps {
  title?: string;
  text?: string;
  accept?: string;
  reject?: string;
  settings?: string;
  onAccept?: () => void;
  onReject?: () => void;
  onSettings?: () => void;
  style?: React.CSSProperties;
}
export declare function CookieBanner(props: CookieBannerProps): JSX.Element;

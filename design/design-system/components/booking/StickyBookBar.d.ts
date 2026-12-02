export interface StickyBookBarProps {
  from?: number;
  unit?: string;
  score?: number;
  count?: number;
  cta?: string;
  onCta?: () => void;
  /** fixed (default, real pages) or static/absolute for previews inside a frame. */
  position?: 'fixed' | 'static' | 'absolute' | 'sticky';
  style?: React.CSSProperties;
}
export declare function StickyBookBar(props: StickyBookBarProps): JSX.Element;

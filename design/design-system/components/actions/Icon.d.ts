export interface IconProps {
  /** Lucide icon name, kebab-case (e.g. "calendar", "map-pin", "wifi"). */
  name: string;
  /** Pixel size. Default 20. */
  size?: number;
  /** Accessible label; omit for decorative icons. */
  label?: string;
  style?: React.CSSProperties;
}
export declare function Icon(props: IconProps): JSX.Element;

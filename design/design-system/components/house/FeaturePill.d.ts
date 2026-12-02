export interface FeaturePillProps {
  /** Lucide icon name (bed-double, bath, users, wifi, flame, car, dog, mountain-snow). */
  icon?: string;
  /** Short fact: "8 gasten", "4 slaapkamers", "Sauna". */
  children: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function FeaturePill(props: FeaturePillProps): JSX.Element;

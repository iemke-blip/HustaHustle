export interface WeatherCardProps {
  location?: string;
  /** 3–7 days. icon = Lucide weather icon. Temperatures in °C. */
  days?: { day: string; icon: string; max: number; min: number }[];
  /** Snow depths; omit in summer. */
  snow?: { valley: string; mountain: string; fresh?: string } | null;
  updated?: string;
  /** Live data missing → empty state. */
  empty?: boolean;
  style?: React.CSSProperties;
}
export declare function WeatherCard(props: WeatherCardProps): JSX.Element;

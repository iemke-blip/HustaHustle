export interface NearbyPlaceProps {
  /** Lucide icon (cable-car, croissant, shopping-basket, utensils, waves, mountain, bus). */
  icon?: string;
  name?: string;
  category?: string;
  /** "350 m", "2,4 km". */
  distance?: string;
  /** "5 min". */
  time?: string;
  mode?: 'walk' | 'bike' | 'car';
  /** Optional owner tip, short. */
  tip?: string;
  style?: React.CSSProperties;
}
export declare function NearbyPlace(props: NearbyPlaceProps): JSX.Element;

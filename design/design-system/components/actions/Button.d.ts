/**
 * Primary action. Min height 44px on every size.
 * @startingPoint section="Actions" subtitle="Boek-knop in 4 varianten, per template gestyled" viewport="700x340"
 */
export interface ButtonProps {
  /** primary = accent fill (boeken); secondary = outline; ghost = text-only; inverse = white on photos. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'inverse';
  /** sm 44px, md 48px, lg 56px. */
  size?: 'sm' | 'md' | 'lg';
  /** Lucide icon name before the label. */
  icon?: string;
  /** Lucide icon name after the label. */
  iconRight?: string;
  /** Stretch to container width (mobile CTAs). */
  full?: boolean;
  disabled?: boolean;
  /** Renders an <a> when set. */
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (e: any) => void;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Button(props: ButtonProps): JSX.Element;

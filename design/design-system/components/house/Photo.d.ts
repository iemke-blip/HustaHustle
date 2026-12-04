export interface PhotoProps {
  /** Owner photo (WebP/AVIF). Omit to render the template's placeholder tint. */
  src?: string;
  /** Required alt text when src is set. */
  alt?: string;
  /** CSS aspect-ratio, e.g. "4/3", "3/4" (portrait phone photo), "16/9". */
  ratio?: string;
  /** Placeholder caption (what photo goes here). */
  label?: string;
  /** Override corner radius; defaults to --radius-photo. */
  radius?: string;
  /** Adds the template's bottom protection gradient (--hero-scrim) for text on photo. */
  scrim?: boolean;
  /** Overlay content, absolutely positioned over the photo. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function Photo(props: PhotoProps): JSX.Element;

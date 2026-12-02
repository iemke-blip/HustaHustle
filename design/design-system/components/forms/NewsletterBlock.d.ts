export interface NewsletterBlockProps {
  title?: string;
  text?: string;
  placeholder?: string;
  cta?: string;
  privacy?: string;
  success?: string;
  onSubmit?: (email: string) => void;
  style?: React.CSSProperties;
}
export declare function NewsletterBlock(props: NewsletterBlockProps): JSX.Element;

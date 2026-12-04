export interface ErrorMessageProps {
  /** error = betaling mislukt / formulier; warning = let op; info = lege staat; success = gelukt. */
  variant?: 'error' | 'warning' | 'info' | 'success';
  title?: string;
  children?: React.ReactNode;
  /** Optional action (Button or link). */
  action?: React.ReactNode;
  style?: React.CSSProperties;
}
export declare function ErrorMessage(props: ErrorMessageProps): JSX.Element;

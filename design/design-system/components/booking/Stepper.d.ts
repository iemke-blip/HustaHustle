export interface StepperProps {
  /** Step labels; default = the 5 booking steps. */
  steps?: string[];
  /** 0-based current step. */
  current?: number;
  /** Mobile: label + "Stap 2 van 5" + segmented bar. */
  compact?: boolean;
  style?: React.CSSProperties;
}
export declare function Stepper(props: StepperProps): JSX.Element;

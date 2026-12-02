export interface FormFieldProps {
  label: string;
  hint?: string;
  /** Error text; turns border red and announces via role=alert. */
  error?: string;
  as?: 'input' | 'select' | 'textarea';
  type?: string;
  /** Options for as="select". */
  options?: string[];
  id?: string;
  required?: boolean;
  /** Suffix for non-required fields; null to hide. */
  optionalLabel?: string | null;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  autoComplete?: string;
  onChange?: (e: any) => void;
  style?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
}
export declare function FormField(props: FormFieldProps): JSX.Element;

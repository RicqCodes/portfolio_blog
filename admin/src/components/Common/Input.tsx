import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="ws-label">{label}</label>}
        <input
          ref={ref}
          className={`ws-field ${error ? "ws-field-error" : ""} ${className}`}
          {...props}
        />
        {error && <p className="mt-2 text-xs text-port">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;

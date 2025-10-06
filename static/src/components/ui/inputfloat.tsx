"use client";

import { forwardRef } from "react";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

const InputFloat = forwardRef<HTMLInputElement, Props>(function InputFloat(
  { label, error, className = "", ...props },
  ref
) {
  const hasValue = typeof props.value === "string" ? props.value.length > 0 : !!props.value;
  return (
    <div className="relative">
      <input
        ref={ref}
        {...props}
        className={
          `peer block w-full rounded-xl border px-3 py-3 text-gray-900 placeholder-transparent outline-none transition
           focus:ring-2 focus:ring-blue-200 focus:border-blue-400
           ${error ? "border-rose-300" : "border-gray-300"}
           ${className}`
        }
        placeholder={label}
      />
      <label
        className={`pointer-events-none absolute left-3 top-3 text-gray-500 transition-all
          peer-placeholder-shown:top-3 peer-placeholder-shown:text-sm
          peer-focus:-top-2 peer-focus:text-xs
          ${hasValue ? "-top-2 text-xs" : "text-sm"}
        `}
      >
        {label}
      </label>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
});

export default InputFloat;

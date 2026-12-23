import { forwardRef } from "react";

const Input = forwardRef(function Input(
  { label, error, id, type = "text", className = "", ...props },
  ref,
) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-700 mb-1.5"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        type={type}
        className={`w-full px-4 py-2.5 rounded-xl border transition-all duration-200 text-sm
          ${
            error
              ? "border-red-400 focus:ring-2 focus:ring-red-200 focus:border-red-500"
              : "border-slate-200 focus:ring-2 focus:ring-red-200 focus:border-red-500"
          }
          bg-white text-slate-800 placeholder:text-slate-400
          focus:outline-none
          disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed
          ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-xs text-red-500 font-medium">{error}</p>
      )}
    </div>
  );
});

export default Input;

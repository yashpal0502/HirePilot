import React from "react";

const Input = ({ label, error, icon: Icon, className = "", ...props }) => {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-2">
          {label}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        )}

        <input
          {...props}
          className={`
            w-full rounded-lg border bg-white
            px-3 py-2.5 text-sm text-slate-800
            placeholder:text-slate-400
            outline-none transition-all duration-200
            focus:border-primary focus:ring-4 focus:ring-indigo-100
            ${Icon ? "pl-10" : ""}
            ${error ? "border-red-400" : "border-slate-200"}
            ${className}
          `}
        />
      </div>

      {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default Input;

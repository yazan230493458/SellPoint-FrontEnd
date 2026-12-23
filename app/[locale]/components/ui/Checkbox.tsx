
"use client";

import React from "react";

interface CheckboxProps
 extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
 label: string;
 onChange?: (checked: boolean) => void;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
 ({ checked, onChange, label, id, className = "", ...props }, ref) => {
 return (
 <div className="flex items-center gap-3 p-4 bg-surface text-ink dark:bg-raised dark:text-ink border border-line-accent dark:border-line">
 <input
 {...props}
 ref={ref}
 checked={checked}
 className={`w-5 h-5 accent-ink dark:accent-ink cursor-pointer ${className}`}
 id={id}
 onChange={(event) => onChange?.(event.target.checked)}
 type="checkbox"
 />

 <label
 className="text-sm cursor-pointer select-none"
 htmlFor={id}
 >
 {label}
 </label>
 </div>
 );
 },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;

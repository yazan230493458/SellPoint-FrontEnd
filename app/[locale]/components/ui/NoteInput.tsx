"use client";
import React, {
 useRef,
 useImperativeHandle,
 forwardRef,
 TextareaHTMLAttributes,
} from "react";

interface NoteInputProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
 className?: string;
 id?: string;
 label?: string;
 classNameForContainer?: string;
 error?: string;
 helperText?: string;
 value?: string;
 variant?: "floating" | "fixed";
}

const NoteInput = forwardRef<HTMLTextAreaElement, NoteInputProps>(
 (
 {
 className = "",
 id = "note-input",
 label,
 classNameForContainer = "",
 placeholder,
 error,
 helperText,
 value,
 variant = "floating",
 ...props
 },
 ref,
 ) => {
 const internalRef = useRef<HTMLTextAreaElement>(null);

 useImperativeHandle(ref, () => internalRef.current!);

 const isFixed = variant === "fixed";
 const effectivePlaceholder = isFixed ? placeholder : (placeholder ?? " ");

 return (
 <div className={`${classNameForContainer}`}>
 {isFixed && label && (
 <label
 htmlFor={id}
 className="mb-1 text-sm font-medium text-ink"
 >
 {label}
 </label>
 )}

 <div className="relative flex w-full h-full min-w-0">
 <textarea
 {...props}
 autoComplete="false"
 id={id}
 ref={internalRef}
 value={value}
 placeholder={effectivePlaceholder}
 className={`peer w-full min-w-0 outline-none resize-none transition-all duration-200 ${
 isFixed ? "py-2.5 px-3.5" : "pt-4 pb-2.5 px-3.5"
 } ${props.disabled ? "opacity-50" : "opacity-100"} ${
 error ? "border-red-500 focus:ring-red-500" : ""
 } ${className}`}
 />

 {!isFixed && label && (
 <label
 htmlFor={id}
 className={`pointer-events-none absolute bg-raised dark:bg-raised px-1 text-base transition-all duration-200 ease-out start-3 top-5 -translate-y-1/2 peer-placeholder-shown:top-5 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-base peer-placeholder-shown:start-3 peer-placeholder-shown:text-subtle dark:peer-placeholder-shown:text-muted-ink peer-focus:start-3 peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-semibold text-subtle dark:text-muted-ink peer-focus:text-ink dark:peer-focus:text-ink peer-[:not(:placeholder-shown)]:start-3 peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-medium peer-[:not(:placeholder-shown)]:text-ink dark:peer-[:not(:placeholder-shown)]:text-ink`}
 >
 {label}
 </label>
 )}
 </div>

 {(error || helperText) && (
 <p className="text-xs text-subtle dark:text-muted-ink">
 {error || helperText}
 </p>
 )}
 </div>
 );
 },
);

NoteInput.displayName = "NoteInput";

export default NoteInput;

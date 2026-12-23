"use client";

import * as React from "react";
import { cn } from "cn";
import {
 isLtrValueInput,
 LTR_VALUE_INPUT_CLASS,
} from "@/lib/input-direction";
import { createBorder } from "@/lib/border";

export type InputProps = React.ComponentProps<"input"> & {
 label?: React.ReactNode;
 description?: React.ReactNode;
 error?: React.ReactNode;
 classNameForBox?: string;
};

const fieldClassName =
 "h-11 w-full min-w-0 overflow-hidden border border-line-accent bg-canvas px-3 text-sm text-ink outline-0 placeholder:text-subtle transition-colors duration-150 focus:border-violet-400/60 focus:ring-1 focus:ring-violet-500/40 disabled:cursor-not-allowed disabled:opacity-50";

const Input = React.forwardRef<HTMLInputElement, InputProps>(
 (
 {
 id,
 className,
 classNameForBox,
 label,
 description,
 error,
 disabled,
 required,
 ...props
 },
 ref,
 ) => {
 const generatedId = React.useId();
 const inputId = id ?? generatedId;
 const descriptionId = description ? `${inputId}-description` : undefined;
 const errorId = error ? `${inputId}-error` : undefined;
 const describedBy =
 [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
 const ltrValue =
 props.dir == null && isLtrValueInput(props.type, props.inputMode);

 const control = createBorder(
 <div className="w-full min-w-0 bg-canvas">
 <input
 id={inputId}
 ref={ref}
 disabled={disabled}
 required={required}
 aria-invalid={error ? true : undefined}
 aria-describedby={describedBy}
 className={cn(
 fieldClassName,
 "border-0 bg-transparent",
 error && "ring-1 ring-red-500 dark:ring-red-400",
 className,
 ltrValue && LTR_VALUE_INPUT_CLASS,
 )}
 {...props}
 dir={props.dir ?? (ltrValue ? "ltr" : undefined)}
 />
 </div>,
 );

 if (label == null && description == null && error == null) {
 return control;
 }

 return (
 <div className={`${classNameForBox} flex w-full min-w-0 flex-col items-start gap-1.5`}>
 {label != null && label !== "" ? (
 <label
 htmlFor={inputId}
 className="text-sm font-medium text-ink"
 >
 {label}
 {required ? (
 <span aria-hidden="true" className="ms-0.5">
 *
 </span>
 ) : null}
 </label>
 ) : null}
 {control}
 {description != null && description !== "" && !error ? (
 <p
 id={descriptionId}
 className="text-xs text-subtle dark:text-muted-ink"
 >
 {description}
 </p>
 ) : null}
 {error ? (
 <p
 id={errorId}
 role="alert"
 className="text-xs font-medium text-red-500 dark:text-danger-fg"
 >
 {error}
 </p>
 ) : null}
 </div>
 );
 },
);

Input.displayName = "Input";

export default Input;

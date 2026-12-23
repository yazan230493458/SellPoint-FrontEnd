"use client";
import { Eye, EyeOff, User } from "lucide-react";
import React, { forwardRef, InputHTMLAttributes, useState } from "react";
import { useTranslations } from "next-intl";
import {
 isLtrValueInput,
 LTR_VALUE_INPUT_CLASS,
} from "@/lib/input-direction";
import { createBorder } from "@/lib/border";
import Button from "./Button";

interface GreatInputProps extends InputHTMLAttributes<HTMLInputElement> {
 label?: string;
 error?: string;
 helperText?: string;
 leftIcon?: React.ReactNode | null;
 isMobileNumber?: boolean;
 countryCode?: string;
}

const GreatInput = forwardRef<HTMLInputElement, GreatInputProps>(
 (
 {
 label,
 type = "text",
 id = "floating-input",
 className = "",
 placeholder = " ",
 required = false,
 error,
 helperText,
 leftIcon = <User />,
 value,
 isMobileNumber = false,
 countryCode = "",
 disabled,
 ...props
 },
 ref,
 ) => {
 const t = useTranslations("AuthPage");
 const [passwordVisible, setPasswordVisible] = useState(false);
 const isPasswordField = type === "password";
 const inputType = isPasswordField && passwordVisible ? "text" : type;
 const ltrValue =
 props.dir == null &&
 (isMobileNumber || isLtrValueInput(type, props.inputMode));

 return (
 <div className={`w-full overflow-hidden ${className}`}>
 {createBorder(
 <div
 className={`relative flex items-center w-full h-14 bg-canvas transition-all duration-200 focus-within:ring-1 focus-within:ring-violet-400 ${
 error
 ? "ring-1 ring-red-500"
 : ""
 } ${disabled ? "opacity-50 cursor-not-allowed" : "opacity-100"}`}
 >
 {leftIcon && (
 <div className="ps-4 flex items-center justify-center text-subtle dark:text-muted-ink shrink-0">
 {leftIcon}
 </div>
 )}

 {isMobileNumber && (
 <div className="ps-4 pe-2 flex items-center justify-center font-medium text-sm text-ink border-e border-line-accent dark:border-line shrink-0 select-none">
 {countryCode}
 </div>
 )}

 <div className="relative w-full h-full flex items-center">
 <input
 autoComplete="off"
 ref={ref}
 type={inputType}
 id={id}
 value={value}
 disabled={disabled}
 placeholder={placeholder}
 required={required}
 aria-invalid={error ? true : undefined}
 aria-describedby={
 error || helperText ? `${id}-message` : undefined
 }
 {...props}
 dir={props.dir ?? (ltrValue ? "ltr" : undefined)}
 className={`peer w-full h-full px-4 bg-transparent text-base text-ink placeholder:text-subtle dark:placeholder:text-muted-ink focus:outline-none disabled:cursor-not-allowed ${
 isPasswordField ? "pe-12" : ""
 } ${ltrValue ? LTR_VALUE_INPUT_CLASS : ""}`}
 />
 {isPasswordField ? (
 <Button
 type="button"
 disabled={disabled}
 aria-label={passwordVisible ? t("hidePassword") : t("showPassword")}
 aria-pressed={passwordVisible}
 aria-controls={id}
 className="absolute end-2 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center text-muted-ink transition-colors duration-150 hover:bg-violet-500/15 hover:text-accent-fg focus-visible:bg-violet-500/15 focus-visible:text-accent-fg focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-violet-400 disabled:cursor-not-allowed"
 onMouseDown={(event) => event.preventDefault()}
 onClick={() => setPasswordVisible((visible) => !visible)}
 >
 {passwordVisible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
 </Button>
 ) : null}

 {label && (
 <label
 htmlFor={id}
 className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-sm text-subtle dark:text-muted-ink transition-all duration-200 ease-out origin-left rtl:origin-right
 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100
 peer-focus:top-1 peer-focus:translate-y-0 peer-focus:scale-75
 peer-[:not(:placeholder-shown)]:top-1 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:scale-75"
 >
 {label}
 </label>
 )}
 </div>
 </div>,
 )}

 {(error || helperText) && (
 <p
 id={`${id}-message`}
 role={error ? "alert" : undefined}
 className={`mt-1.5 ms-1 text-xs ${
 error
 ? "text-red-500 dark:text-danger-fg font-medium"
 : "text-subtle dark:text-muted-ink"
 }`}
 >
 {error || helperText}
 </p>
 )}
 </div>
 );
 },
);

GreatInput.displayName = "GreatInput";

export default GreatInput;

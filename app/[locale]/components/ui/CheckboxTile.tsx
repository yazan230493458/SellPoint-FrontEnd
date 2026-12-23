"use client";

import React, { ComponentPropsWithoutRef } from "react";
import { Check } from "lucide-react";
import Button from "./Button";

export interface CheckboxTileProps extends Omit<
 ComponentPropsWithoutRef<"button">,
 "onChange" | "title" | "description"
> {
 checked?: boolean;
 onCheckedChange?: (checked: boolean) => void;
 title: React.ReactNode;
 description?: React.ReactNode;
}

export const CheckboxTile: React.FC<CheckboxTileProps> = ({
 checked = false,
 onCheckedChange,
 title,
 description,
 className = "",
 onClick,
 disabled,
 ...props
}) => {
 const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
 if (disabled) return;
 onCheckedChange?.(!checked);
 onClick?.(e);
 };

 return (
 <Button
 type="button"
 role="checkbox"
 aria-checked={checked}
 disabled={disabled}
 onClick={handleClick}
 className={`relative flex w-full items-start gap-3.5 border p-4 text-start transition-all duration-200 ${
 disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
 } ${
 checked
 ? "border-line bg-raised dark:border-line dark:bg-raised"
 : "border-line bg-surface hover:border-line-accent dark:bg-raised dark:hover:border-line"
 } ${className}`}
 {...props}
 >
 <div
 className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-all duration-200 ${
 checked
 ? "border-line bg-surface text-ink dark:border-line dark:bg-surface dark:text-ink"
 : "border-line-accent bg-surface dark:border-line dark:bg-raised"
 }`}
 >
 <Check
 className={`h-3.5 w-3.5 transition-opacity ${
 checked
 ? "opacity-100 text-ink dark:text-ink"
 : "opacity-0 text-transparent"
 }`}
 />
 </div>
 <div className="text-sm leading-tight">
 <span className="font-semibold text-ink">
 {title}
 </span>
 {description && (
 <p className="mt-1 text-xs text-subtle dark:text-muted-ink">
 {description}
 </p>
 )}
 </div>
 </Button>
 );
};

export default CheckboxTile;

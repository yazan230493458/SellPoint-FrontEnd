"use client";

import React from "react";
import { cn } from "cn";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type ButtonProps = React.ComponentProps<typeof Button> & {
 loading?: boolean;
};

const BaseButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
 (
 {
 onClick,
 children,
 className,
 variant = "default",
 size,
 type = "button",
 loading = false,
 disabled,
 onTouchStart,
 ...props
 },
 ref,
 ) => {
 return (
 <Button
 ref={ref}
 type={type}
 variant={variant}
 size={size}
 disabled={Boolean(disabled || loading)}
 aria-busy={loading || undefined}
 onTouchStart={onTouchStart}
 onClick={onClick}
 className={cn(
 "h-10 min-h-10 px-5 cursor-pointer gap-2.5 transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-50",
 variant === "outline" &&
 "border border-line-accent bg-transparent text-ink shadow-none hover:bg-violet-500/10",
 variant === "secondary" &&
 "bg-raised text-ink shadow-none hover:bg-raised",
 variant === "ghost" &&
 "bg-transparent text-ink-secondary shadow-none hover:bg-violet-500/10 hover:text-ink",
 variant === "destructive" &&
 "bg-red-500/15 text-danger-fg shadow-none hover:bg-red-500/25",
 variant === "link" &&
 "h-auto bg-transparent px-0 text-accent-fg shadow-none hover:text-accent-fg",
 (variant === "default" || variant == null) &&
 "bg-violet-600 text-white shadow-[0_0_18px_rgba(124,58,237,0.28)] hover:bg-violet-500 active:bg-violet-700",
 loading && "pointer-events-none opacity-70",
 className,
 )}
 {...props}
 >
 {loading ? <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
 {children}
 </Button>
 );
 },
);

BaseButton.displayName = "BaseButton";

export type { ButtonProps };
export default BaseButton;

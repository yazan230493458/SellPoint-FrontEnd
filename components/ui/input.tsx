import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"
import {
 isLtrValueInput,
 LTR_VALUE_INPUT_CLASS,
} from "@/lib/input-direction"

function Input({ className, type, inputMode, dir, ...props }: React.ComponentProps<"input">) {
 const ltrValue = dir == null && isLtrValueInput(type, inputMode)

 return (
 <InputPrimitive
 type={type}
 inputMode={inputMode}
 data-slot="input"
 {...props}
 dir={dir ?? (ltrValue ? "ltr" : undefined)}
 className={cn(
 "h-11 w-full min-w-0 border border-line-accent bg-canvas px-3 py-2 text-sm text-ink transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-subtle focus-visible:border-violet-400/60 focus-visible:ring-1 focus-visible:ring-violet-500/40 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 aria-invalid:ring-1 aria-invalid:ring-red-500/30",
 ltrValue && LTR_VALUE_INPUT_CLASS,
 className
 )}
 />
 )
}

export { Input }

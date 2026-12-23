"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
 return (
 <CheckboxPrimitive.Root
 data-slot="checkbox"
 className={cn(
 "peer relative flex size-4 shrink-0 items-center justify-center border border-line-accent bg-canvas transition-colors outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-line-accent after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-violet-400 focus-visible:ring-1 focus-visible:ring-violet-400/40 disabled:cursor-not-allowed disabled:opacity-50 data-checked:border-violet-500 data-checked:bg-violet-600 data-checked:text-white",
 className
 )}
 {...props}
 >
 <CheckboxPrimitive.Indicator
 data-slot="checkbox-indicator"
 className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
 >
 <CheckIcon
 />
 </CheckboxPrimitive.Indicator>
 </CheckboxPrimitive.Root>
 )
}

export { Checkbox }

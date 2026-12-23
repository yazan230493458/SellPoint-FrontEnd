import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
 return (
 <textarea
 data-slot="textarea"
 className={cn(
 "flex field-sizing-content min-h-24 w-full border border-line-accent bg-canvas px-3 py-2.5 text-sm text-ink transition-colors outline-none placeholder:text-subtle focus-visible:border-violet-400/60 focus-visible:ring-1 focus-visible:ring-violet-500/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-400 aria-invalid:ring-1 aria-invalid:ring-red-500/30",
 className
 )}
 {...props}
 />
 )
}

export { Textarea }

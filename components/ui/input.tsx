import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-md border border-hairline bg-card px-3 text-[14px] text-primary transition-colors outline-none",
        "placeholder:text-quaternary",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-cobalt focus-visible:outline-offset-0",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-subtle disabled:text-tertiary",
        "aria-invalid:border-overdue aria-invalid:text-overdue",
        className
      )}
      {...props}
    />
  )
}

export { Input }

import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full resize-none rounded-md border border-hairline bg-card px-3 py-2 text-[14px] text-primary outline-none transition-colors",
        "placeholder:text-quaternary",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-cobalt focus-visible:outline-offset-0",
        "disabled:cursor-not-allowed disabled:bg-subtle disabled:text-tertiary",
        "aria-invalid:border-overdue aria-invalid:text-overdue",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }

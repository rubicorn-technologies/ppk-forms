import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream disabled:pointer-events-none disabled:opacity-50 btn-press [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-green text-cream shadow-[0_12px_26px_-16px_rgba(14,74,43,0.9)] hover:bg-green/90",
        gold: "bg-gold text-ink shadow-gold hover:bg-gold/90",
        outline: "border border-ink/20 bg-transparent text-ink hover:border-green hover:text-green",
        ghost: "text-ink hover:bg-ink/5",
        link: "rounded-none px-0 text-green underline-offset-4 hover:underline",
        dark: "bg-ink text-cream hover:bg-ink/90",
        destructive: "bg-ink text-cream hover:bg-ink/85",
        cream: "bg-cream text-green hover:bg-cream/90",
      },
      size: {
        sm: "h-9 px-4 text-sm [&_svg]:size-4",
        default: "h-11 px-5 text-sm [&_svg]:size-4",
        lg: "h-13 px-7 text-base [&_svg]:size-5",
        icon: "h-10 w-10 p-0 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { WhatsAppIcon } from "./icons";
import { cn } from "@/lib/utils";

interface WhatsAppButtonProps extends Omit<ButtonProps, "asChild" | "children"> {
  href: string;
  children: ReactNode;
  iconClassName?: string;
}

export function WhatsAppButton({ href, children, className, iconClassName, ...props }: WhatsAppButtonProps) {
  return (
    <Button asChild className={cn(className)} {...props}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        <WhatsAppIcon className={cn("size-4", iconClassName)} />
        {children}
      </a>
    </Button>
  );
}

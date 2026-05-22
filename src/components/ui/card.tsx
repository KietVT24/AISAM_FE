import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  children: ReactNode;
  className?: string;
}

interface CardSectionProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div className={cn("overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/90 shadow-lg shadow-slate-950/20", className)}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: CardSectionProps) {
  return <div className={cn("border-b border-slate-800/80 px-6 py-5", className)}>{children}</div>;
}

export function CardContent({ children, className }: CardSectionProps) {
  return <div className={cn("px-6 py-5 text-slate-300", className)}>{children}</div>;
}

export function CardFooter({ children, className }: CardSectionProps) {
  return <div className={cn("border-t border-slate-800/80 px-6 py-4", className)}>{children}</div>;
}

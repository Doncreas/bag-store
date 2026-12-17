"use client";

import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import clsx from "clsx";

export * from "./tokens";

export function Button({ variant="primary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary"|"secondary"|"ghost"|"icon"; children: ReactNode }) {
  return <button className={clsx("ui-button", `ui-button-${variant}`, className)} {...props} />;
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="ui-input" {...props} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="ui-textarea" {...props} />;
}

export function Badge({ children, tone="sage" }: { children: ReactNode; tone?: "sage"|"gold"|"blush" }) {
  return <span className={clsx("ui-badge", `ui-badge-${tone}`)}>{children}</span>;
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={clsx("ui-skeleton", className)} />;
}

export function SectionHeading({ eyebrow, title, description }: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode }) {
  return <header className="section-heading"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<h2>{title}</h2>{description && <p>{description}</p>}</div></header>;
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("ui-container", className)}>{children}</div>;
}

export function Rating({ value = 5 }: { value?: number }) {
  return <span aria-label={`${value} out of 5 stars`} className="ui-rating">{"★★★★★".slice(0, value)}<span className="ui-rating-muted">{"★★★★★".slice(value)}</span></span>;
}

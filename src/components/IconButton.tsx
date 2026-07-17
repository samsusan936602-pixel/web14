'use client';

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';

export interface IconButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { label, children, className = '', type = 'button', ...props },
    ref
  ) {
    return (
      <button
        {...props}
        ref={ref}
        type={type}
        aria-label={label}
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-current/20 transition-colors duration-300 ease-cinematic hover:border-ember hover:bg-ember hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        {children}
      </button>
    );
  }
);

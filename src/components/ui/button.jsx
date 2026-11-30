// Adapted from shadcn/ui new-york Button (MIT). Existing Little Days styling is retained.
import * as React from 'react';
import { Slot } from 'radix-ui';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva('inline-flex items-center justify-center', {
  variants: { variant: { default: 'primary', outline: 'secondary', ghost: 'text-button', upload: 'photo-add', icon: 'remove-photo' } },
  defaultVariants: { variant: 'default' },
});
const Button = React.forwardRef(({className, variant, asChild=false, type='button', ...props}, ref) => {
  const Comp = asChild ? Slot.Root : 'button';
  return <Comp ref={ref} className={cn(buttonVariants({variant}), className)} {...(!asChild ? {type} : {})} {...props}/>;
});
Button.displayName = 'Button';
export { Button, buttonVariants };

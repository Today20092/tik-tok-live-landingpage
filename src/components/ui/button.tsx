import type { ComponentProps } from 'react';
import { Button as ButtonPrimitive } from '@ui-sdk/react/button';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva('control', {
  variants: {
    variant: {
      default: 'control-primary',
      outline: 'control-outline',
      secondary: 'control-secondary',
      ghost: 'control-ghost',
      destructive: 'control-destructive',
      link: 'control-link',
    },
    size: {
      default: 'control-standard',
      xs: 'control-small',
      sm: 'control-small',
      lg: 'control-standard',
      icon: 'control-icon',
      'icon-xs': 'control-icon',
      'icon-sm': 'control-icon',
      'icon-lg': 'control-icon',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: Omit<ComponentProps<typeof ButtonPrimitive>, 'className'> &
  VariantProps<typeof buttonVariants> & { className?: string }) {
  return (
    <ButtonPrimitive
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };

import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { cn } from '../../theme/cn';

const buttonVariants = cva(
  'flex-row items-center justify-center rounded-md transition-colors disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-notion-purple',
        destructive: 'bg-destructive',
        outline: 'border border-input bg-background',
        secondary: 'bg-notion-badge-bg border border-notion-purple/20',
        ghost: '',
        link: '',
        pill: 'bg-notion-badge-bg rounded-full border border-notion-purple/20',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

const buttonTextVariants = cva('text-sm font-medium', {
    variants: {
      variant: {
        default: 'text-white',
        destructive: 'text-destructive-foreground',
        outline: 'text-foreground',
        secondary: 'text-notion-purple',
        ghost: 'text-foreground',
        link: 'text-notion-purple underline',
        pill: 'text-notion-badge-text',
      },
    },
    defaultVariants: {
        variant: 'default',
    }
});

interface ButtonProps
  extends TouchableOpacityProps,
    VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
}

const Button = React.forwardRef<React.ElementRef<typeof TouchableOpacity>, ButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <TouchableOpacity
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        activeOpacity={0.9}
        {...props}
      >
        {typeof children === 'string' ? (
             <Text className={cn(buttonTextVariants({ variant }))}>{children}</Text>
        ) : (
            children
        )}
      </TouchableOpacity>
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };

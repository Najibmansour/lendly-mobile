import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";
import { Text, View } from "react-native";
import { cn } from "../../theme/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-notion-badge-bg text-notion-badge-text",
        secondary: "border-transparent bg-notion-teal text-white",
        destructive: "border-transparent bg-notion-orange text-white",
        outline: "text-notion-badge-text",
        pill: "border-transparent bg-notion-badge-bg text-notion-badge-text",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends
    React.ComponentProps<typeof View>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <View className={cn(badgeVariants({ variant }), className)} {...props}>
      <Text className={cn(badgeVariants({ variant }), className)}>
        {children}
      </Text>
    </View>
  );
}

export { Badge, badgeVariants };


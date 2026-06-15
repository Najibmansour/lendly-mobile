import * as React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
import { cn } from "../../theme/cn";

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

const Input = React.forwardRef<React.ElementRef<typeof TextInput>, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <View className="space-y-2">
        {label && (
          <Text className="text-sm font-medium text-black/95">{label}</Text>
        )}
        <TextInput
          ref={ref}
          className={cn(
            "flex h-10 w-full rounded-md border border-border bg-notion-warm-white px-3 py-2 text-sm text-black/90 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-notion-warm-gray-300 focus:outline-none focus:border-notion-purple focus:ring-2 focus:ring-notion-purple/15 disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-destructive",
            className,
          )}
          placeholderTextColor="#a39e98"
          {...props}
        />
        {error && <Text className="text-xs text-destructive">{error}</Text>}
      </View>
    );
  },
);
Input.displayName = "Input";

export { Input };

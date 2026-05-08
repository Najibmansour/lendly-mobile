import { Check } from "lucide-react-native";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label?: string | React.ReactNode;
  error?: string;
  disabled?: boolean;
}

export function Checkbox({ checked, onCheckedChange, label, error, disabled }: CheckboxProps) {
  return (
    <View className="flex-col">
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={() => !disabled && onCheckedChange(!checked)}
          disabled={disabled}
          activeOpacity={0.8}
          className={`h-6 w-6 rounded border items-center justify-center mr-2 ${
            checked ? "bg-notion-purple border-notion-purple" : "bg-white border-black/20"
          } ${disabled ? "opacity-50" : "opacity-100"}`}
        >
          {checked && <Check size={16} color="white" />}
        </TouchableOpacity>
        {label && (
          <View className="flex-1">
            {typeof label === "string" ? (
              <Text className="text-black/95 text-base">{label}</Text>
            ) : (
              label
            )}
          </View>
        )}
      </View>
      {error && <Text className="text-destructive text-sm mt-1">{error}</Text>}
    </View>
  );
}

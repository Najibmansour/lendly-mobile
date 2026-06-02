import {
    getConditionColor,
    getConditionColorValue,
} from "@/src/lib/listing-utils";
import { Text, View } from "react-native";

interface StatusBadgesProps {
  condition?: string;
  availability?: "ACTIVE" | "INACTIVE" | string;
}

export function StatusBadges({ condition, availability }: StatusBadgesProps) {
  const conditionColor = condition ? getConditionColor(condition) : null;
  const conditionColorValue = conditionColor
    ? getConditionColorValue(conditionColor)
    : null;

  const isAvailable = availability === "ACTIVE";

  if (!condition && !availability) {
    return null;
  }

  return (
    <View className="flex-row gap-2 mb-4">
      {condition && conditionColor && (
        <View
          className="px-3 py-1.5 rounded-full border"
          style={{
            backgroundColor:
              conditionColor === "green"
                ? "#f0fdf4"
                : conditionColor === "teal"
                  ? "#f0fdfc"
                  : "#fef3c7",
            borderColor: conditionColorValue,
          }}
        >
          <Text
            className="text-xs font-semibold"
            style={{ color: conditionColorValue }}
          >
            {condition}
          </Text>
        </View>
      )}

      {availability && (
        <View
          className="px-3 py-1.5 rounded-full border"
          style={{
            backgroundColor: isAvailable ? "#f0fdf4" : "#fef2f2",
            borderColor: isAvailable ? "#1aae39" : "#ef4444",
          }}
        >
          <Text
            className="text-xs font-semibold"
            style={{ color: isAvailable ? "#1aae39" : "#ef4444" }}
          >
            {isAvailable ? "Available Now" : "Not Available"}
          </Text>
        </View>
      )}
    </View>
  );
}

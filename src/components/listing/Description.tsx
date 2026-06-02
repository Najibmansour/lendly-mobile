import { formatDescription } from "@/src/lib/listing-utils";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface DescriptionProps {
  description?: string;
  maxChars?: number;
}

export function Description({ description, maxChars = 300 }: DescriptionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!description) {
    return null;
  }

  const { displayText, isTruncated, fullText } = formatDescription(
    description,
    maxChars,
  );

  const textToShow = isExpanded ? fullText : displayText;

  return (
    <View className="mb-6">
      <Text className="text-lg font-semibold text-black/95 mb-3">
        Description
      </Text>
      <Text className="text-base text-notion-warm-gray-500 leading-6">
        {textToShow}
      </Text>

      {isTruncated && (
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          className="mt-2"
        >
          <Text className="text-base font-semibold text-notion-purple">
            {isExpanded ? "Read less" : "Read more"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

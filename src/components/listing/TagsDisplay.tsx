import { ScrollView, Text, View } from "react-native";

interface TagsDisplayProps {
  tags?: string[];
  tagNames?: Record<string, string>; // Map of tag ID -> tag name
  onTagPress?: (tagId: string) => void;
}

/**
 * Tags display component
 * Note: Backend returns tag UUIDs. Frontend should:
 * 1. Call taxonomy endpoint to fetch tag names
 * 2. Map tag IDs to names
 * 3. Pass tagNames mapping to this component
 *
 * Fallback: If no tag names available, component can show IDs or hide
 */
export function TagsDisplay({
  tags = [],
  tagNames = {},
  onTagPress,
}: TagsDisplayProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <View className="mb-6">
      <Text className="text-lg font-semibold text-black/95 mb-3">Features</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        className="flex-row"
      >
        {tags.map((tagId, index) => {
          const tagName = tagNames[tagId];

          // Only show if we have a name (don't show bare UUIDs)
          if (!tagName) {
            return null;
          }

          return (
            <View
              key={`${tagId}-${index}`}
              className="bg-notion-badge-bg border border-notion-purple/30 rounded-full px-3 py-2 mr-2 mb-0"
            >
              <Text className="text-sm font-medium text-notion-purple">
                {tagName}
              </Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

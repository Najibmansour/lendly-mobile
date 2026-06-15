import { FlatList, View } from "react-native";
import { Listing } from "../../types/api";
import { ListingCard } from "../domain/ListingCard";
import { SectionHeader } from "../ui/section-header";

interface RecentlyAddedGridProps {
  items: Listing[];
  onSeeAll?: () => void;
}

export function RecentlyAddedGrid({ items, onSeeAll }: RecentlyAddedGridProps) {
  if (!items || items.length === 0) {
    return null;
  }

  // Show only first 4-6 items
  const displayItems = items.slice(0, 6);

  return (
    <View className="py-2">
      <SectionHeader
        title="Recently Added"
        subtitle="Latest items in Paris"
        onActionPress={onSeeAll}
      />
      <FlatList
        data={displayItems}
        renderItem={({ item, index }) => (
          <View
            className="w-1/2 mb-4"
            style={{
              paddingLeft: index % 2 === 0 ? 16 : 6,
              paddingRight: index % 2 === 0 ? 6 : 16,
            }}
          >
            <ListingCard listing={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={{ justifyContent: "space-between" }}
      />
    </View>
  );
}

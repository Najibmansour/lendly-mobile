import { FlatList, View } from "react-native";
import { Listing } from "../../types/api";
import { ListingCard } from "./ListingCard";

interface HorizontalListingCarouselProps {
  items: Listing[];
  onSeeAll?: () => void;
}

export function HorizontalListingCarousel({
  items,
  onSeeAll,
}: HorizontalListingCarouselProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <View>
      <FlatList
        data={items}
        renderItem={({ item }) => <ListingCard listing={item} />}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: 4 }}
        snapToInterval={200}
      />
    </View>
  );
}

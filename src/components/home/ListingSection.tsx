import { View } from "react-native";
import { Listing } from "../../types/api";
import { HorizontalListingCarousel } from "../domain/HorizontalListingCarousel";
import { SectionHeader } from "../ui/section-header";

interface ListingSectionProps {
  title: string;
  subtitle?: string;
  items: Listing[];
  onSeeAll?: () => void;
}

export function ListingSection({
  title,
  subtitle,
  items,
  onSeeAll,
}: ListingSectionProps) {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <View className="py-2">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        onActionPress={onSeeAll}
      />
      <HorizontalListingCarousel items={items} />
    </View>
  );
}

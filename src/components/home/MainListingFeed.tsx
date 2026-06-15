import { useInfiniteQuery } from "@tanstack/react-query";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { getListings } from "../../api/listings";
import { COLORS } from "../../theme/tokens";
import { Listing } from "../../types/api";
import { ListingCard } from "../domain/ListingCard";

interface MainListingFeedProps {
  initialItems?: Listing[];
  city?: string;
  onLoadMore?: () => void;
}

export function MainListingFeed({
  initialItems = [],
  city = "Paris",
  onLoadMore,
}: MainListingFeedProps) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ["listings-feed", city],
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
      const result = await getListings({
        city,
        page: pageParam,
        limit: 20,
        sort: "newest",
      });
      return result;
    },
    getNextPageParam: (lastPage) => {
      if (!lastPage || !lastPage.items) return undefined;
      const lastPageNum = lastPage.page || 1;
      const total = lastPage.total || 0;
      const limit = lastPage.limit || 20;
      const totalPages = Math.ceil(total / limit);
      if (lastPageNum < totalPages) {
        return lastPageNum + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
    initialData:
      initialItems.length > 0
        ? {
            pages: [
              {
                items: initialItems,
                page: 1,
                limit: 20,
                total: initialItems.length,
              },
            ],
            pageParams: [1],
          }
        : undefined,
  });

  const listings =
    data?.pages?.flatMap((page) => page?.items || []) || initialItems || [];

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
      onLoadMore?.();
    }
  };

  if (isLoading && listings.length === 0) {
    return (
      <View className="flex-1 justify-center items-center py-8">
        <ActivityIndicator size="large" color={COLORS.light.primary} />
      </View>
    );
  }

  if (isError && listings.length === 0) {
    return (
      <View className="flex-1 justify-center items-center py-8 px-4">
        <Text className="text-center text-red-500 mb-4">
          Error loading listings
        </Text>
        <Text className="text-center text-notion-warm-gray-500 text-sm">
          {error instanceof Error ? error.message : "Unknown error"}
        </Text>
      </View>
    );
  }

  if (listings.length === 0) {
    return (
      <View className="flex-1 justify-center items-center py-8">
        <Text className="text-notion-warm-gray-500">
          No more listings available
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={listings}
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
      contentContainerStyle={{ paddingTop: 8 }}
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        isFetchingNextPage ? (
          <View className="py-6 items-center justify-center w-full">
            <ActivityIndicator size="small" color={COLORS.light.primary} />
          </View>
        ) : !hasNextPage && listings.length > 0 ? (
          <View className="py-6 items-center justify-center w-full">
            <Text className="text-notion-warm-gray-500 text-sm">
              You have reached the end
            </Text>
          </View>
        ) : null
      }
    />
  );
}

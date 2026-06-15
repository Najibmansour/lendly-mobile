import { useInfiniteQuery } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getListings } from "../api/listings";
import { ListingCard } from "../components/domain/ListingCard";
import { HomeSkeleton } from "../components/ui/home-skeleton";
import { SectionHeader } from "../components/ui/section-header";
import { useDebounce } from "../hooks/useDebounce";
import { useTaxonomy } from "../hooks/useTaxonomy";
import { COLORS } from "../theme/tokens";

export default function BrowseScreen() {
  const params = useLocalSearchParams();
  const [refreshing, setRefreshing] = useState(false);

  const city = (params.city as string) || "Paris";
  const category = (params.category as string) || "";
  const search = (params.search as string) || "";
  const sort = (params.sort as string) || "newest";

  const debouncedSearch = useDebounce(search, 500);

  const filters = useMemo(
    () => ({
      search: debouncedSearch,
      category,
      city,
      sort: sort as "newest" | "price",
    }),
    [debouncedSearch, category, city, sort],
  );

  const { data: taxonomy } = useTaxonomy();

  const categoryLabel = useMemo(() => {
    if (!category || !taxonomy?.categories) return "";
    return taxonomy.categories.find((item) => item.slug === category)?.name || "";
  }, [category, taxonomy]);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ["browse-listings", filters],
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
      try {
        const result = await getListings({
          search: filters.search,
          category: filters.category,
          city: filters.city,
          page: pageParam,
          limit: 20,
          sort: filters.sort,
        });

        if (!result || !result.items) {
          return {
            items: [],
            page: pageParam,
            limit: 20,
            total: 0,
          };
        }
        return result;
      } catch (error) {
        console.error("Error fetching listings:", error);
        throw error;
      }
    },
    getNextPageParam: (lastPage) => {
      if (lastPage && lastPage.items) {
        const lastPageNum = lastPage.page || 1;
        const total = lastPage.total || 0;
        const limit = lastPage.limit || 20;
        const totalPages = Math.ceil(total / limit);
        if (lastPageNum < totalPages) {
          return lastPageNum + 1;
        }
      }
      return undefined;
    },
    initialPageParam: 1,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const listings = data?.pages?.flatMap((page) => page?.items || []) || [];

  const filterParts = [city];
  if (category) {
    filterParts.push(
      categoryLabel || category.charAt(0).toUpperCase() + category.slice(1),
    );
  }
  if (search) {
    filterParts.push(`"${search}"`);
  }
  const filterDescription = filterParts.join(" - ");

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <HomeSkeleton />
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="px-4 py-4">
          <SectionHeader title="Browse" />
        </View>
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-lg font-semibold text-red-600 mb-2">
            Error loading listings
          </Text>
          <Text className="text-center text-notion-warm-gray-500">
            {error instanceof Error ? error.message : "Unknown error"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <FlatList
        ListHeaderComponent={
          <View className="px-4 py-4">
            <SectionHeader title="Browse Listings" />
            <Text className="text-sm text-notion-warm-gray-500 mt-2">
              {filterDescription}
            </Text>
            {listings.length > 0 && (
              <Text className="text-xs text-notion-warm-gray-500 mt-1">
                {listings.length} items
              </Text>
            )}
          </View>
        }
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
        contentContainerStyle={{ paddingBottom: 144 }}
        columnWrapperStyle={{ justifyContent: "space-between" }}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          !isLoading ? (
            <View className="flex-1 justify-center items-center py-16 px-6">
              <Text className="text-notion-warm-gray-500 text-center">
                No listings found matching your filters
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-6 items-center">
              <ActivityIndicator size="small" color={COLORS.light.primary} />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}

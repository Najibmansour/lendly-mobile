import { useInfiniteQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getListings } from "../../api/listings";
import { ListingCard } from "../../components/domain/ListingCard";
import { Input } from "../../components/ui/input";
import { useDebounce } from "../../hooks/useDebounce";

export default function HomeScreen() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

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
    queryKey: ["listings", debouncedSearch],
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
      try {
        const result = await getListings({
          search: debouncedSearch,
          page: pageParam,
          limit: 10,
          sort: "newest",
        });
        console.log("Listings API response page:", pageParam, result);
        if (!result || !result.items) {
          console.warn("Invalid API response structure:", result);
          return {
            items: [],
            page: pageParam,
            limit: 10,
            total: 0,
          };
        }
        return result;
      } catch (error) {
        console.error("Error fetching listings:", error);
        throw error;
      }
    },
    getNextPageParam: (lastPage: any) => {
      if (lastPage && lastPage.items) {
        const lastPageNum = lastPage.page || 1;
        const total = lastPage.total || 0;
        const limit = lastPage.limit || 10;
        const totalPages = Math.ceil(total / limit);
        if (lastPageNum < totalPages) {
          return lastPageNum + 1;
        }
      }
      return undefined;
    },
    initialPageParam: 1,
  });

  const listings = data?.pages?.flatMap((page: any) => page?.items || []) || [];
  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <View className="p-4 bg-white border-b border-black/10">
        <Input
          placeholder="Search listings..."
          value={search}
          onChangeText={setSearch}
          className="bg-notion-warm-white border-0"
        />
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#7c3aed" />
        </View>
      ) : isError ? (
        <View className="flex-1 justify-center items-center p-4">
          <Text className="text-destructive text-center mb-2">
            Error loading listings
          </Text>
          <Text className="text-notion-warm-gray-500 text-center text-sm">
            {error instanceof Error ? error.message : "Unknown error"}
          </Text>
        </View>
      ) : listings.length === 0 ? (
        <View className="flex-1 justify-center items-center py-20">
          <Text className="text-notion-warm-gray-500">No listings found</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          renderItem={({ item }) => <ListingCard listing={item} />}
          keyExtractor={(item) => item.id}
          numColumns={2}
          contentContainerStyle={{ padding: 8, paddingBottom: 100 }}
          columnWrapperStyle={{ justifyContent: "space-between" }}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              console.log(
                "Fetching next page, current items:",
                listings.length,
              );
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="py-4 items-center">
                <ActivityIndicator size="small" color="#7c3aed" />
              </View>
            ) : null
          }
          scrollEnabled={true}
        />
      )}
    </SafeAreaView>
  );
}

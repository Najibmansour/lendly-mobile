import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getHome, getListings } from "../../api/listings";
import { ListingCard } from "../../components/domain/ListingCard";
import { CategoryScroller } from "../../components/home/CategoryScroller";
import { FilterBottomSheet } from "../../components/home/FilterBottomSheet";
import { HomeHeader } from "../../components/home/HomeHeader";
import { HomeSearchBar } from "../../components/home/HomeSearchBar";
import { ListingSection } from "../../components/home/ListingSection";
import { QuickFilterChips } from "../../components/home/QuickFilterChips";
import { RecentlyAddedGrid } from "../../components/home/RecentlyAddedGrid";
import { HomeSkeleton } from "../../components/ui/home-skeleton";
import type { HomeResponseDto } from "../../types/api";

export default function HomeScreen() {
  const [city] = useState("Paris");
  const [refreshing, setRefreshing] = useState(false);
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);

  const {
    data: homeData,
    isLoading: isHomeLoading,
    isError: isHomeError,
    error: homeError,
    refetch: refetchHome,
  } = useQuery<HomeResponseDto, Error>({
    queryKey: ["home", city],
    queryFn: () => getHome(city),
  });

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isListingsLoading,
    isError: isListingsError,
    error: listingsError,
    refetch: refetchListings,
  } = useInfiniteQuery({
    queryKey: ["listings", city],
    queryFn: async ({ pageParam = 1 }: { pageParam?: number }) => {
      const result = await getListings({
        city,
        page: pageParam,
        limit: 20,
        sort: "newest",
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
    },
    getNextPageParam: (lastPage: any) => {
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

  const listings = useMemo(
    () => data?.pages?.flatMap((page: any) => page?.items || []) || [],
    [data],
  );

  const isInitialLoading =
    isHomeLoading || (isListingsLoading && listings.length === 0);
  const hasError = isHomeError || isListingsError;
  const error = homeError ?? listingsError;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([refetchHome(), refetchListings()]);
    } finally {
      setRefreshing(false);
    }
  }, [refetchHome, refetchListings]);

  if (isInitialLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <HomeSkeleton />
      </SafeAreaView>
    );
  }

  if (hasError && listings.length === 0 && !homeData) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <View className="flex-1 justify-center items-center p-6">
          <Text className="text-lg font-semibold text-red-600 mb-3">
            Error loading home data
          </Text>
          <Text className="text-center text-neutral-600 mb-4">
            {error instanceof Error
              ? error.message
              : "Unable to load home content."}
          </Text>
          <TouchableOpacity
            onPress={onRefresh}
            className="rounded-full bg-primary px-5 py-3"
          >
            <Text className="text-white font-semibold">Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <FlatList
        ListHeaderComponent={
          <View>
            <HomeHeader city={city} />
            {/* <HomeLocationHeader city={city} /> */}
            <HomeSearchBar onFilterPress={() => setFilterSheetVisible(true)} />

            <QuickFilterChips city={city} />
            {/* <HeroBannerCarousel banners={homeData?.sections?.banners ?? []} /> */}
            <CategoryScroller
              categories={homeData?.sections?.categories ?? []}
              city={city}
            />
            <ListingSection
              title="Available Today"
              items={homeData?.sections?.availableToday ?? []}
            />
            <ListingSection
              title="Affordable Picks"
              items={homeData?.sections?.affordablePicks ?? []}
            />
            <ListingSection
              title="Popular This Week"
              items={homeData?.sections?.popularThisWeek ?? []}
            />
            <RecentlyAddedGrid
              items={homeData?.sections?.recentlyAdded ?? []}
            />
          </View>
        }
        data={listings}
        renderItem={({ item }) => (
          <View className="w-1/2 mb-4" style={{ minWidth: 0 }}>
            <ListingCard listing={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 120 }}
        columnWrapperStyle={{ justifyContent: "space-between" }}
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
          <View className="flex-1 justify-center items-center py-20 px-6">
            <Text className="text-center text-neutral-600 text-base mb-3">
              No listings found in this city.
            </Text>
            <Text className="text-center text-neutral-500 text-sm mb-4">
              Try another category, remove filters, or browse all listings.
            </Text>
            <TouchableOpacity
              onPress={onRefresh}
              className="rounded-full bg-primary px-5 py-3"
            >
              <Text className="text-white font-semibold">Refresh</Text>
            </TouchableOpacity>
          </View>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <View className="py-4 items-center">
              <ActivityIndicator size="small" color="#7c3aed" />
            </View>
          ) : null
        }
      />
      <FilterBottomSheet
        visible={filterSheetVisible}
        onClose={() => setFilterSheetVisible(false)}
        city={city}
      />
    </SafeAreaView>
  );
}

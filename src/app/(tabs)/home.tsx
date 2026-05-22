import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    FlatList,
    RefreshControl,
    Text,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getHome } from "../../api/listings";
import { ListingCard } from "../../components/domain/ListingCard";
import { CategoryScroller } from "../../components/home/CategoryScroller";
import { EmptySectionFallback } from "../../components/home/EmptySectionFallback";
import { HeroBannerCarousel } from "../../components/home/HeroBannerCarousel";
import { HomeHeader } from "../../components/home/HomeHeader";
import { HomeSearchBar } from "../../components/home/HomeSearchBar";
import { ListingSection } from "../../components/home/ListingSection";
import { QuickFilterChips } from "../../components/home/QuickFilterChips";
import { RecentlyAddedGrid } from "../../components/home/RecentlyAddedGrid";
import { HomeSkeleton } from "../../components/ui/home-skeleton";

const CITY = "Paris"; // TODO: Make this dynamic based on user preference or location
const LIMIT_PER_SECTION = 10;

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const {
    data: homeData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["home", CITY],
    queryFn: () => getHome(CITY, LIMIT_PER_SECTION),
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const handleAvailableTodaySeeAll = () => {
    const params = new URLSearchParams();
    params.append("city", CITY);
    params.append("availability", "today");
    router.push(`/browse?${params.toString()}`);
  };

  const handleAffordablePicksSeeAll = () => {
    const params = new URLSearchParams();
    params.append("city", CITY);
    params.append("sort", "price");
    router.push(`/browse?${params.toString()}`);
  };

  const handleFeaturedThisWeekSeeAll = () => {
    const params = new URLSearchParams();
    params.append("city", CITY);
    router.push(`/browse?${params.toString()}`);
  };

  const handleRecentlyAddedSeeAll = () => {
    const params = new URLSearchParams();
    params.append("city", CITY);
    params.append("sort", "newest");
    router.push(`/browse?${params.toString()}`);
  };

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
        <View className="flex-1 justify-center items-center px-4">
          <Text className="text-lg font-semibold text-red-600 mb-2">
            Error loading homepage
          </Text>
          <Text className="text-center text-neutral-600 mb-6">
            {error instanceof Error ? error.message : "Unknown error occurred"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const isEmpty =
    !homeData ||
    ((!homeData.banners || homeData.banners.length === 0) &&
      (!homeData.categories || homeData.categories.length === 0) &&
      (!homeData.recentlyAdded || homeData.recentlyAdded.length === 0) &&
      (!homeData.availableToday || homeData.availableToday.length === 0) &&
      (!homeData.affordablePicks || homeData.affordablePicks.length === 0) &&
      (!homeData.popularThisWeek || homeData.popularThisWeek.length === 0));

  if (isEmpty) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
        <HomeHeader city={CITY} />
        <EmptySectionFallback city={CITY} />
      </SafeAreaView>
    );
  }

  // For the main feed, use recentlyAdded items initially
  const feedItems = homeData?.recentlyAdded || [];

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <FlatList
        ListHeaderComponent={
          <View>
            <HomeHeader city={CITY} />
            <HomeSearchBar
              onSearchPress={() => router.push(`/browse?city=${CITY}`)}
              onFilterPress={() => router.push(`/browse?city=${CITY}`)}
            />
            <QuickFilterChips city={CITY} />
            <HeroBannerCarousel banners={homeData?.banners || []} />
            <CategoryScroller
              categories={homeData?.categories || []}
              city={CITY}
            />
            <ListingSection
              title="Available Today"
              subtitle="Ready to rent in Paris"
              items={homeData?.availableToday || []}
              onSeeAll={handleAvailableTodaySeeAll}
            />
            <ListingSection
              title="Affordable Picks"
              subtitle="Lowest prices in Paris"
              items={homeData?.affordablePicks || []}
              onSeeAll={handleAffordablePicksSeeAll}
            />
            <ListingSection
              title="Featured This Week"
              subtitle="Items worth checking out"
              items={homeData?.popularThisWeek || []}
              onSeeAll={handleFeaturedThisWeekSeeAll}
            />
            <RecentlyAddedGrid
              items={homeData?.recentlyAdded || []}
              onSeeAll={handleRecentlyAddedSeeAll}
            />
            <View className="px-4 py-3">
              <Text className="text-lg font-semibold text-black/95 mb-2">
                More Items in Paris
              </Text>
            </View>
          </View>
        }
        data={feedItems}
        renderItem={({ item }) => (
          <View className="w-1/2">
            <ListingCard listing={item} />
          </View>
        )}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={{ paddingHorizontal: 4, paddingBottom: 120 }}
        columnWrapperStyle={{ gap: 4 }}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </SafeAreaView>
  );
}

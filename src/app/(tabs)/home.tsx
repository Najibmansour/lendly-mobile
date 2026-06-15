import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Check,
  LocateFixed,
  MapPin,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react-native";
import { getHome, getListings } from "../../api/listings";
import { ListingCard } from "../../components/domain/ListingCard";
import { CategoryScroller } from "../../components/home/CategoryScroller";
import { FilterBottomSheet } from "../../components/home/FilterBottomSheet";
import { HomeSearchBar } from "../../components/home/HomeSearchBar";
import { ListingSection } from "../../components/home/ListingSection";
import { QuickFilterChips } from "../../components/home/QuickFilterChips";
import { RecentlyAddedGrid } from "../../components/home/RecentlyAddedGrid";
import { HomeSkeleton } from "../../components/ui/home-skeleton";
import locations from "../../data/locations.json";
import { COLORS } from "../../theme/tokens";
import type { HomeResponseDto } from "../../types/api";

type LocationMode = "city" | "all" | "automatic";

type LocationOption = {
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  areas: string[];
};

const LOCATIONS = locations as LocationOption[];

const distanceBetween = (
  first: { latitude: number; longitude: number },
  second: { latitude: number; longitude: number },
) => {
  const latitudeDistance = first.latitude - second.latitude;
  const longitudeDistance = first.longitude - second.longitude;
  return latitudeDistance * latitudeDistance + longitudeDistance * longitudeDistance;
};

const findClosestCity = (coords: { latitude: number; longitude: number }) =>
  LOCATIONS.reduce((closest, location) =>
    distanceBetween(coords, location) < distanceBetween(coords, closest)
      ? location
      : closest,
  );

function DiscoveryPanel({ city }: { city?: string }) {
  const locationText = city ? `in ${city}` : "across all locations";

  return (
    <View className="mx-4 mt-3 rounded-2xl border border-border bg-notion-warm-white p-4 shadow-card">
      <View className="flex-row items-start justify-between gap-4">
        <View className="flex-1">
          <View className="mb-3 flex-row items-center gap-2">
            <View className="size-8 items-center justify-center rounded-lg bg-white border border-border">
              <Sparkles size={16} color={COLORS.light.notion.purple} />
            </View>
            <Text className="text-xs font-medium text-notion-warm-gray-500">
              Trusted rentals nearby
            </Text>
          </View>
          <Text className="text-2xl font-bold text-black/95">
            Browse useful things from neighbors {locationText}
          </Text>
        </View>
      </View>
      <View className="mt-4 flex-row gap-2">
        <View className="flex-row items-center gap-1 rounded-full bg-white px-3 py-2 border border-border">
          <MapPin size={14} color={COLORS.light.notion.warmGray500} />
          <Text className="text-xs font-medium text-notion-warm-gray-500">
            {city ?? "All locations"}
          </Text>
        </View>
        <View className="flex-row items-center gap-1 rounded-full bg-white px-3 py-2 border border-border">
          <ShieldCheck size={14} color={COLORS.light.notion.purple} />
          <Text className="text-xs font-medium text-notion-purple">
            Verified owners
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const [locationMode, setLocationMode] = useState<LocationMode>("city");
  const [selectedCity, setSelectedCity] = useState("Paris");
  const [locationSheetVisible, setLocationSheetVisible] = useState(false);
  const [findingLocation, setFindingLocation] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const city = locationMode === "all" ? undefined : selectedCity;
  const locationLabel =
    locationMode === "all"
      ? "All"
      : locationMode === "automatic"
        ? selectedCity || "Auto"
        : selectedCity;

  const {
    data: homeData,
    isLoading: isHomeLoading,
    isError: isHomeError,
    error: homeError,
    refetch: refetchHome,
  } = useQuery<HomeResponseDto, Error>({
    queryKey: ["home", city],
    queryFn: () => getHome(city ?? "Paris"),
    enabled: Boolean(city),
  });
  const showCitySections = Boolean(city && homeData);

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
    (Boolean(city) && isHomeLoading) ||
    (isListingsLoading && listings.length === 0);
  const hasError = isHomeError || isListingsError;
  const error = homeError ?? listingsError;

  const handleUseAutomaticLocation = useCallback(async () => {
    setFindingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Location permission",
          "Allow location access to automatically choose the closest city.",
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const nearestCity = findClosestCity(position.coords);
      setSelectedCity(nearestCity.city);
      setLocationMode("automatic");
      setLocationSheetVisible(false);
    } catch {
      Alert.alert(
        "Current location unavailable",
        "Choose a city manually or browse all locations.",
      );
    } finally {
      setFindingLocation(false);
    }
  }, []);

  const handleSelectCity = useCallback((nextCity: string) => {
    setSelectedCity(nextCity);
    setLocationMode("city");
    setLocationSheetVisible(false);
  }, []);

  const handleSelectAllLocations = useCallback(() => {
    setLocationMode("all");
    setLocationSheetVisible(false);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (city) {
        await Promise.all([refetchHome(), refetchListings()]);
      } else {
        await refetchListings();
      }
    } finally {
      setRefreshing(false);
    }
  }, [city, refetchHome, refetchListings]);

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
            <HomeSearchBar
              locationLabel={locationLabel}
              onLocationPress={() => setLocationSheetVisible(true)}
              onFilterPress={() => setFilterSheetVisible(true)}
            />
            <DiscoveryPanel city={city} />
            <QuickFilterChips city={city} />
            {/* <HeroBannerCarousel banners={homeData?.sections?.banners ?? []} /> */}
            <CategoryScroller
              categories={
                showCitySections ? homeData?.sections?.categories ?? [] : []
              }
              city={city}
            />
            <ListingSection
              title="Available Today"
              items={
                showCitySections
                  ? homeData?.sections?.availableToday ?? []
                  : []
              }
            />
            <ListingSection
              title="Affordable Picks"
              items={
                showCitySections
                  ? homeData?.sections?.affordablePicks ?? []
                  : []
              }
            />
            <ListingSection
              title="Popular This Week"
              items={
                showCitySections
                  ? homeData?.sections?.popularThisWeek ?? []
                  : []
              }
            />
            <RecentlyAddedGrid
              items={
                showCitySections ? homeData?.sections?.recentlyAdded ?? [] : []
              }
            />
          </View>
        }
        data={listings}
        renderItem={({ item, index }) => (
          <View
            className="w-1/2 mb-4"
            style={{
              minWidth: 0,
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
              {city
                ? "No listings found in this city."
                : "No listings found yet."}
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
              <ActivityIndicator size="small" color={COLORS.light.primary} />
            </View>
          ) : null
        }
      />
      <FilterBottomSheet
        visible={filterSheetVisible}
        onClose={() => setFilterSheetVisible(false)}
        city={city}
      />
      <Modal
        visible={locationSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLocationSheetVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="max-h-[72%] rounded-t-3xl bg-white">
            <View className="flex-row items-center justify-between border-b border-border p-4">
              <Text className="text-lg font-semibold text-black/95">
                Choose location
              </Text>
              <Pressable
                onPress={() => setLocationSheetVisible(false)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <X size={22} color={COLORS.light.notion.warmGray500} />
              </Pressable>
            </View>

            <ScrollView className="p-4" showsVerticalScrollIndicator={false}>
              <Pressable
                onPress={handleSelectAllLocations}
                className={`mb-3 flex-row items-center justify-between rounded-xl border px-4 py-4 ${
                  locationMode === "all"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-notion-warm-white"
                }`}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View className="flex-1 pr-3">
                  <Text className="text-base font-semibold text-black/95">
                    All locations
                  </Text>
                  <Text className="mt-1 text-sm text-notion-warm-gray-500">
                    Show every listing without a city filter.
                  </Text>
                </View>
                {locationMode === "all" ? (
                  <Check size={20} color={COLORS.light.primary} />
                ) : null}
              </Pressable>

              <Pressable
                onPress={handleUseAutomaticLocation}
                disabled={findingLocation}
                className={`mb-3 flex-row items-center justify-between rounded-xl border px-4 py-4 ${
                  locationMode === "automatic"
                    ? "border-primary bg-primary/10"
                    : "border-border bg-notion-warm-white"
                }`}
                style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
              >
                <View className="flex-row flex-1 items-center gap-3 pr-3">
                  <LocateFixed size={20} color={COLORS.light.notion.purple} />
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-black/95">
                      Automatic
                    </Text>
                    <Text className="mt-1 text-sm text-notion-warm-gray-500">
                      {findingLocation
                        ? "Finding closest city..."
                        : "Use your current location."}
                    </Text>
                  </View>
                </View>
                {locationMode === "automatic" ? (
                  <Check size={20} color={COLORS.light.primary} />
                ) : null}
              </Pressable>

              {LOCATIONS.map((location) => {
                const selected =
                  locationMode === "city" && selectedCity === location.city;

                return (
                  <Pressable
                    key={`${location.country}-${location.city}`}
                    onPress={() => handleSelectCity(location.city)}
                    className={`mb-3 flex-row items-center justify-between rounded-xl border px-4 py-4 ${
                      selected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-white"
                    }`}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View className="flex-1 pr-3">
                      <Text className="text-base font-semibold text-black/95">
                        {location.city}
                      </Text>
                      <Text className="mt-1 text-sm text-notion-warm-gray-500">
                        {location.country}
                      </Text>
                    </View>
                    {selected ? (
                      <Check size={20} color={COLORS.light.primary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

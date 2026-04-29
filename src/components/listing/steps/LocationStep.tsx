import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import locations from "../../../data/locations.json";
import { ListingFormData } from "../../../types/listing";
import { Button } from "../../ui/button";

type LocationOption = {
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  areas: string[];
};

type StructuredLocation = Extract<ListingFormData["location"], object>;

const LOCATIONS = locations as LocationOption[];

const buildLocationAddress = (
  location: LocationOption,
  area: string | null,
) => {
  if (area) {
    return `${area}, ${location.city}`;
  }
  return `${location.city}, ${location.country}`;
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

const getDistanceKm = (
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
) => {
  const earthRadiusKm = 6371;
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);
  const lat1 = toRadians(fromLat);
  const lat2 = toRadians(toLat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const findClosestLocation = (coords: {
  latitude: number;
  longitude: number;
}) => {
  return LOCATIONS.reduce<LocationOption>((closest, location) => {
    const distance = getDistanceKm(
      coords.latitude,
      coords.longitude,
      location.latitude,
      location.longitude,
    );

    const closestDistance = getDistanceKm(
      coords.latitude,
      coords.longitude,
      closest.latitude,
      closest.longitude,
    );

    return distance < closestDistance ? location : closest;
  }, LOCATIONS[0]);
};

interface LocationStepProps {
  data: ListingFormData;
  onUpdate: (updates: Partial<ListingFormData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const buildValues = (
  city: LocationOption,
  area: string | null,
): StructuredLocation => ({
  country: city.country,
  city: city.city,
  area,
  latitude: city.latitude,
  longitude: city.longitude,
  address: buildLocationAddress(city, area),
});

export function LocationStep({
  data,
  onUpdate,
  onNext,
  onPrev,
}: LocationStepProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<LocationOption | null>(null);
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  useEffect(() => {
    const existingLocation = data.location;
    if (!existingLocation) {
      return;
    }

    const matchedCity = LOCATIONS.find(
      (item) =>
        item.city === existingLocation.city &&
        item.country === existingLocation.country,
    );

    if (matchedCity) {
      setSelectedCity(matchedCity);
      setSelectedArea(existingLocation.area ?? null);
    }
  }, [data.location]);

  const updateSelectedLocation = useCallback(
    (city: LocationOption, area: string | null) => {
      onUpdate({
        location: buildValues(city, area),
      });
    },
    [onUpdate],
  );

  const handleCitySelect = useCallback(
    (city: LocationOption) => {
      setSelectedArea(null);
      setSelectedCity(city);
      setDropdownOpen(false);
      updateSelectedLocation(city, null);
    },
    [updateSelectedLocation],
  );

  const handleAreaSelect = useCallback(
    (area: string) => {
      if (!selectedCity) {
        return;
      }

      setSelectedArea(area);
      updateSelectedLocation(selectedCity, area);
    },
    [selectedCity, updateSelectedLocation],
  );

  const requestLocationPermission = useCallback(async () => {
    if (Platform.OS === "web") {
      return false;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Location permission",
        "Allow location access so we can choose the closest city for you.",
        [{ text: "OK" }],
      );
      return false;
    }

    return true;
  }, []);

  const handleUseMyLocation = useCallback(async () => {
    if (Platform.OS === "web") {
      Alert.alert(
        "Current location unavailable",
        "This feature is only available on mobile devices.",
      );
      return;
    }

    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      return;
    }

    setLoadingLocation(true);
    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const nearestCity = findClosestLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      setSelectedCity(nearestCity);
      setSelectedArea(null);
      setDropdownOpen(false);
      updateSelectedLocation(nearestCity, null);

      Toast.show({
        type: "success",
        text1: "Nearest city selected",
        text2: `${nearestCity.city}, ${nearestCity.country}`,
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Unable to access location",
        text2: "Try again or choose a city manually.",
      });
    } finally {
      setLoadingLocation(false);
    }
  }, [requestLocationPermission, updateSelectedLocation]);

  const selectedLocation = useMemo(() => {
    if (!selectedCity) {
      return null;
    }

    return buildValues(selectedCity, selectedArea);
  }, [selectedArea, selectedCity]);

  const cityHasAreas = selectedCity?.areas.length > 0;

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6 space-y-6">
          <View>
            <Text className="text-lg font-semibold text-black/95">
              Choose pickup city
            </Text>
            <Text className="text-sm text-notion-warm-gray-500 mt-1">
              Pick a city first, then refine the pin if you want.
            </Text>
          </View>

          <View className="space-y-3">
            <Text className="text-sm font-medium text-black/95">City</Text>
            <TouchableOpacity
              onPress={() => setDropdownOpen((prev) => !prev)}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-4"
            >
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-base font-semibold text-black/95">
                    {selectedCity ? selectedCity.city : "Select a city"}
                  </Text>
                  <Text className="text-sm text-notion-warm-gray-500 mt-1">
                    {selectedCity
                      ? selectedCity.country
                      : "Tap to choose a city"}
                  </Text>
                </View>
                <Text className="text-sm text-notion-warm-gray-500">
                  {dropdownOpen ? "▲" : "▼"}
                </Text>
              </View>
            </TouchableOpacity>

            {dropdownOpen && (
              <View className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
                {LOCATIONS.map((location) => (
                  <TouchableOpacity
                    key={`${location.country}-${location.city}`}
                    onPress={() => handleCitySelect(location)}
                    className="border-b border-gray-100 px-4 py-4 last:border-b-0"
                  >
                    <Text className="text-base font-medium text-black/95">
                      {location.city}
                    </Text>
                    <Text className="text-sm text-notion-warm-gray-500 mt-1">
                      {location.country}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {selectedCity && cityHasAreas && (
            <View className="space-y-3">
              <View>
                <Text className="text-base font-semibold text-black/95">
                  Optional area
                </Text>
                <Text className="text-sm text-notion-warm-gray-500 mt-1">
                  Select a neighborhood to make pickup more specific.
                </Text>
              </View>

              <View className="flex-row flex-wrap gap-2">
                {selectedCity.areas.map((area) => {
                  const isActive = selectedArea === area;
                  return (
                    <TouchableOpacity
                      key={area}
                      onPress={() => handleAreaSelect(area)}
                      className={`rounded-full border px-3 py-2 ${
                        isActive
                          ? "border-notion-purple bg-notion-purple/10"
                          : "border-gray-200 bg-white"
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          isActive ? "text-notion-purple" : "text-black/85"
                        }`}
                      >
                        {area}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <View className="space-y-3">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-base font-semibold text-black/95">
                  Use my location
                </Text>
                <Text className="text-sm text-notion-warm-gray-500 mt-1">
                  Select the closest city in the dataset using your current
                  position.
                </Text>
              </View>
              <View className="rounded-full border border-gray-200 bg-white px-3 py-1">
                <Text className="text-xs text-notion-warm-gray-500">
                  Optional
                </Text>
              </View>
            </View>

            <Button
              onPress={handleUseMyLocation}
              disabled={loadingLocation}
              className="w-full"
              variant="outline"
            >
              {loadingLocation ? "Finding location..." : "Use my location"}
            </Button>
          </View>

          {selectedLocation && (
            <View className="rounded-3xl bg-notion-warm-white p-4">
              <Text className="text-sm font-medium text-black/95 mb-1">
                Saved location
              </Text>
              <Text className="text-sm text-notion-warm-gray-500">
                {selectedLocation.address}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <View className="px-6 py-4 border-t border-gray-200 bg-white">
        <View className="flex-row space-x-3">
          <Button variant="outline" onPress={onPrev} className="flex-1">
            Back
          </Button>
          <Button onPress={onNext} disabled={!selectedCity} className="flex-1">
            Next: Review
          </Button>
        </View>
      </View>
    </View>
  );
}

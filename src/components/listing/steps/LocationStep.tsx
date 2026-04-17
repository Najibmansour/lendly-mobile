import { MapPin, Navigation } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
    Alert,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Toast from "react-native-toast-message";
import { ListingFormData } from "../../../types/listing";
import { Button } from "../../ui/button";

// Conditionally import Mapbox only for native platforms
let MapboxGL: any = null;
let Location: any = null;

if (Platform.OS !== "web") {
  try {
    MapboxGL = require("@rnmapbox/maps");
    Location = require("expo-location");
    // Set your Mapbox access token
    MapboxGL?.setAccessToken("YOUR_MAPBOX_ACCESS_TOKEN");
  } catch (e) {
    console.warn("Mapbox not available");
  }
}

interface LocationStepProps {
  data: ListingFormData;
  onUpdate: (updates: Partial<ListingFormData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function LocationStep({
  data,
  onUpdate,
  onNext,
  onPrev,
}: LocationStepProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedLocation, setSelectedLocation] = useState(data.location);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (data.location) {
      setSelectedLocation(data.location);
    }
  }, [data.location]);

  const requestLocationPermission = async () => {
    if (Platform.OS === "web") return true; // Web doesn't need permission for geolocation
    if (!Location) return false;

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Location Permission",
        "Location permission is required to use current location.",
        [{ text: "OK" }],
      );
      return false;
    }
    return true;
  };

  const getCurrentLocation = async () => {
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) return;

    setLoading(true);
    try {
      let location;
      if (Platform.OS === "web") {
        // Use web geolocation API
        location = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            (position) =>
              resolve({
                coords: {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                },
              }),
            reject,
            { enableHighAccuracy: true, timeout: 10000 },
          );
        });
      } else {
        // Use Expo Location for native
        location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
      }

      const { latitude, longitude } = location.coords;

      // Reverse geocode to get address
      const address = await reverseGeocode(latitude, longitude);

      const newLocation = {
        latitude,
        longitude,
        address: address || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      };

      setSelectedLocation(newLocation);
      onUpdate({ location: newLocation });

      Toast.show({
        type: "success",
        text1: "Location set",
        text2: "Current location has been set.",
      });
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Location Error",
        text2: "Failed to get current location.",
      });
    } finally {
      setLoading(false);
    }
  };

  const reverseGeocode = async (
    lat: number,
    lon: number,
  ): Promise<string | null> => {
    try {
      // For web, we could use a geocoding service, but for simplicity, return coordinates
      if (Platform.OS === "web") {
        return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
      }

      // For native, use Mapbox if available
      if (MapboxGL) {
        // In real app, use Mapbox Geocoding API
        // const response = await fetch(
        //   `https://api.mapbox.com/geocoding/v5/mapbox.places/${lon},${lat}.json?access_token=${MAPBOX_ACCESS_TOKEN}`
        // );
        // const data = await response.json();
        // return data.features[0]?.place_name || null;
      }

      // Simulate reverse geocoding
      return `Sample Address, City, Country`;
    } catch (error) {
      return null;
    }
  };

  const searchPlaces = async (query: string) => {
    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    try {
      if (Platform.OS === "web") {
        // For web, we could use Google Places API or similar
        // For now, simulate search results
        setSearchResults([
          {
            id: "1",
            place_name: "Sample Location 1",
            center: [-74.006, 40.7128],
          },
          {
            id: "2",
            place_name: "Sample Location 2",
            center: [-87.6298, 41.8781],
          },
        ]);
      } else if (MapboxGL) {
        // In real app, use Mapbox Geocoding API
        // const response = await fetch(
        //   `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_ACCESS_TOKEN}&limit=5`
        // );
        // const data = await response.json();
        // setSearchResults(data.features || []);

        // Simulate search results
        setSearchResults([
          {
            id: "1",
            place_name: "Sample Location 1",
            center: [-74.006, 40.7128],
          },
          {
            id: "2",
            place_name: "Sample Location 2",
            center: [-87.6298, 41.8781],
          },
        ]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchResults([]);
    }
  };

  const selectPlace = (place: any) => {
    const [longitude, latitude] = place.center;
    const newLocation = {
      latitude,
      longitude,
      address: place.place_name,
    };

    setSelectedLocation(newLocation);
    onUpdate({ location: newLocation });
    setSearchQuery("");
    setSearchResults([]);
  };

  const handleMapPress = (event: any) => {
    if (Platform.OS === "web") return; // No map on web

    const { geometry } = event;
    const [longitude, latitude] = geometry.coordinates;

    // Reverse geocode the tapped location
    reverseGeocode(latitude, longitude).then((address) => {
      const newLocation = {
        latitude,
        longitude,
        address: address || `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      };

      setSelectedLocation(newLocation);
      onUpdate({ location: newLocation });
    });
  };

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      searchPlaces(searchQuery);
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  const renderMap = () => {
    if (Platform.OS === "web") {
      // For web, show a placeholder or simple map
      return (
        <View className="h-64 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 items-center justify-center">
          <MapPin size={48} color="#7c3aed" />
          <Text className="text-notion-warm-gray-500 mt-2">
            Map not available on web
          </Text>
          <Text className="text-sm text-notion-warm-gray-300 text-center px-4">
            Use the address search above to set your location
          </Text>
        </View>
      );
    }

    // Native map implementation
    if (!MapboxGL) {
      return (
        <View className="h-64 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 items-center justify-center">
          <MapPin size={48} color="#7c3aed" />
          <Text className="text-notion-warm-gray-500 mt-2">
            Map not available
          </Text>
        </View>
      );
    }

    return (
      <View className="h-64 rounded-lg overflow-hidden border border-gray-200">
        <MapboxGL.MapView
          style={{ flex: 1 }}
          onPress={handleMapPress}
          styleURL={MapboxGL.StyleURL.Street}
        >
          <MapboxGL.Camera
            centerCoordinate={
              selectedLocation
                ? [selectedLocation.longitude, selectedLocation.latitude]
                : [-74.006, 40.7128] // Default to NYC
            }
            zoomLevel={12}
          />
          {selectedLocation && (
            <MapboxGL.PointAnnotation
              id="selected-location"
              coordinate={[
                selectedLocation.longitude,
                selectedLocation.latitude,
              ]}
            >
              <View className="w-8 h-8 bg-notion-purple rounded-full items-center justify-center border-2 border-white">
                <MapPin size={16} color="white" />
              </View>
            </MapboxGL.PointAnnotation>
          )}
        </MapboxGL.MapView>
      </View>
    );
  };

  return (
    <View className="flex-1">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-6 py-6 space-y-6">
          <View>
            <Text className="text-lg font-semibold text-black/95">
              Set pickup location
            </Text>
            <Text className="text-sm text-notion-warm-gray-500 mt-1">
              Where can renters pick up your item?
            </Text>
          </View>

          {/* Current Location Button */}
          <TouchableOpacity
            onPress={getCurrentLocation}
            disabled={loading}
            className="flex-row items-center bg-notion-badge-bg border border-notion-purple/20 rounded-lg p-4"
          >
            <Navigation size={20} color="#7c3aed" />
            <Text className="text-notion-purple font-medium ml-3">
              {loading ? "Getting location..." : "Use current location"}
            </Text>
          </TouchableOpacity>

          {/* Search Input */}
          <View className="relative">
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search for a location..."
              className="border border-gray-200 rounded-lg px-4 py-3 text-black/95"
              style={{ fontSize: 16 }}
            />
            {searchResults.length > 0 && (
              <View className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg mt-1 z-10 max-h-48">
                <ScrollView>
                  {searchResults.map((result) => (
                    <TouchableOpacity
                      key={result.id}
                      onPress={() => selectPlace(result)}
                      className="px-4 py-3 border-b border-gray-100 last:border-b-0"
                    >
                      <Text className="text-black/95">{result.place_name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Map */}
          {renderMap()}

          {/* Selected Address */}
          {selectedLocation && (
            <View className="bg-notion-warm-white rounded-lg p-4">
              <Text className="text-sm font-medium text-black/95 mb-1">
                Selected Location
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
          <Button
            onPress={onNext}
            disabled={!selectedLocation}
            className="flex-1"
          >
            Next: Review
          </Button>
        </View>
      </View>
    </View>
  );
}

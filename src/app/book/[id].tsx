import { useMutation, useQuery } from "@tanstack/react-query";
import { addDays, format, parseISO } from "date-fns";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { Calendar, DateData } from "react-native-calendars";
import { SafeAreaView } from "react-native-safe-area-context";
import { createBooking } from "../../api/bookings";
import { getAvailability, getAvailabilityCalendar, getListing } from "../../api/listings";
import { createQuote } from "../../api/quotes";
import { Button } from "../../components/ui/button";
import { Card, CardContent, CardTitle } from "../../components/ui/card";
import {
    calculateBookingPreview,
    hasListingRates,
    toUtcDate,
    toUtcIso,
} from "../../lib/booking";

export default function BookListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const { data: listing, isLoading: isLoadingListing } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => getListing(id!),
    enabled: !!id,
  });

  const { data: availability, isLoading: isLoadingAvailability } = useQuery({
    queryKey: ["availability", id],
    queryFn: () => getAvailability(id!),
    enabled: !!id,
  });

  const {
    data: availabilityCalendar,
    isLoading: isLoadingCalendarAvailability,
    isError: isCalendarAvailabilityError,
  } = useQuery({
    queryKey: ["availability-calendar", id, startDate, endDate],
    queryFn: () =>
      getAvailabilityCalendar(id!, toUtcIso(startDate!), toUtcIso(endDate!, true)),
    enabled: !!id && !!startDate && !!endDate,
  });

  const bookingPreview = useMemo(() => {
    if (!listing || !startDate || !endDate) return null;
    return calculateBookingPreview(listing, startDate, endDate);
  }, [listing, startDate, endDate]);

  const hasPricing = hasListingRates(listing);

  const formatBookingError = (error: any) => {
    const response = error?.response;
    const message =
      response?.data?.message ||
      error?.message ||
      "Connection error. Please try again.";

    if (response?.status === 401) {
      return "Please log in to make a booking";
    }

    if (
      message?.toLowerCase().includes("no rates") ||
      message?.toLowerCase().includes("pricing set")
    ) {
      return "This listing cannot be booked at the moment (no pricing set)";
    }

    if (message?.toLowerCase().includes("availability block")) {
      return "These dates are not available. Blocked dates overlap with your selection.";
    }

    if (
      message?.toLowerCase().includes("already booked") ||
      message?.toLowerCase().includes("accepted booking")
    ) {
      return "These dates are already booked. Please select different dates.";
    }

    if (
      response?.status === 400 &&
      message?.toLowerCase().includes("startat must be before endat")
    ) {
      return "Start date must be before end date";
    }

    if (!response) {
      return "Connection error. Please try again.";
    }

    return `Failed to create booking: ${message}`;
  };

  const { mutate: getQuote } = useMutation({
    mutationFn: createQuote,
  });

  const { mutate: book, isPending: isBookingLoading } = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      Alert.alert("Success", "Booking request sent!", [
        { text: "OK", onPress: () => router.replace("/(tabs)/bookings") },
      ]);
    },
    onError: (error: any) => {
      const message = formatBookingError(error);
      setBookingError(message);
      if (error?.response?.status === 401) {
        router.push("/(auth)/login");
      }
    },
  });

  const onDayPress = (day: DateData) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day.dateString);
      setEndDate(null);
    } else if (startDate && !endDate) {
      if (day.dateString < startDate) {
        setStartDate(day.dateString);
      } else {
        setEndDate(day.dateString);
      }
    }
  };

  const blockedOverlap = useMemo(() => {
    if (!availability || !startDate || !endDate) return false;

    const selectionStart = toUtcDate(startDate);
    const selectionEnd = toUtcDate(endDate, true);

    return availability.some((block) => {
      const blockStart = parseISO(block.startDate);
      const blockEnd = parseISO(block.endDate);
      return blockStart <= selectionEnd && blockEnd >= selectionStart;
    });
  }, [availability, startDate, endDate]);

  const hasCalendarUnavailableDays = useMemo(() => {
    if (!startDate || !endDate || !availabilityCalendar?.days?.length) {
      return false;
    }
    return availabilityCalendar.days.some((day) => !day.available);
  }, [availabilityCalendar, startDate, endDate]);

  useEffect(() => {
    if (startDate && endDate && id) {
      getQuote({
        listingId: id,
        startAt: toUtcIso(startDate),
        endAt: toUtcIso(endDate, true),
        unitPreference: "AUTO",
      });
    }
  }, [startDate, endDate, id, getQuote]);

  const markedDates = useMemo(() => {
    let marks: any = {};

    if (availability) {
      availability.forEach((block) => {
        let current = parseISO(block.startDate);
        const blockEnd = parseISO(block.endDate);

        while (current <= blockEnd) {
          const dateStr = format(current, "yyyy-MM-dd");
          marks[dateStr] = {
            disabled: true,
            disableTouchEvent: true,
            selected: true,
            selectedColor: "#fee2e2",
            color: "#fee2e2",
            textColor: "#991b1b",
          };
          current = addDays(current, 1);
        }
      });
    }

    if (startDate) {
      marks[startDate] = {
        startingDay: true,
        color: "#7c3aed",
        textColor: "white",
      };
      if (endDate) {
        marks[endDate] = {
          endingDay: true,
          color: "#7c3aed",
          textColor: "white",
        };

        let start = parseISO(startDate);
        let end = parseISO(endDate);
        let current = addDays(start, 1);

        while (current < end) {
          const dateStr = format(current, "yyyy-MM-dd");
          marks[dateStr] = { color: "#f5f3ff", textColor: "#7c3aed" };
          current = addDays(current, 1);
        }
      }
    }

    return marks;
  }, [startDate, endDate, availability]);

  const handleBook = () => {
    setValidationError(null);
    setBookingError(null);

    if (!startDate || !endDate || !id) {
      setValidationError("Please select a start and end date.");
      return;
    }

    if (startDate > endDate) {
      setValidationError("Start date must be before end date");
      return;
    }

    const startUtc = toUtcDate(startDate);
    const todayUtc = new Date();
    todayUtc.setUTCHours(0, 0, 0, 0);

    if (startUtc < todayUtc) {
      setValidationError("Please select a future date");
      return;
    }

    if (!hasPricing) {
      setValidationError(
        "This listing cannot be booked at the moment (no pricing set)",
      );
      return;
    }

    if (blockedOverlap) {
      setValidationError(
        "These dates are not available. Blocked dates overlap with your selection.",
      );
      return;
    }

    if (hasCalendarUnavailableDays) {
      setValidationError(
        "Some dates in your selected range are unavailable. Please choose a different range.",
      );
      return;
    }

    if (isCalendarAvailabilityError) {
      setValidationError(
        "We could not verify availability for these dates. Please try again.",
      );
      return;
    }

    book({
      listingId: id,
      startAt: toUtcIso(startDate),
      endAt: toUtcIso(endDate, true),
      unitPreference: bookingPreview?.unit,
    });
  };

  if (isLoadingListing) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator color="#7c3aed" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["bottom"]}>
      <Stack.Screen
        options={{ title: "Request Booking", headerBackTitle: "Back" }}
      />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Text className="text-xl font-bold mb-4 text-black/95">
          Select Dates
        </Text>

        <View className="mb-6 border border-black/10 rounded-notion overflow-hidden bg-white shadow-card">
          <Calendar
            onDayPress={onDayPress}
            markedDates={markedDates}
            markingType={"period"}
            disableAllTouchEventsForDisabledDays
            theme={{
              todayTextColor: "#7c3aed",
              arrowColor: "#7c3aed",
              textDayFontFamily: "Inter",
              textMonthFontFamily: "Inter",
              textDayHeaderFontFamily: "Inter",
            }}
          />
        </View>

        {!hasPricing && listing ? (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <Text className="font-semibold text-red-800">
              This listing cannot be booked at the moment (no pricing set)
            </Text>
          </View>
        ) : null}

        {blockedOverlap ? (
          <View className="mb-4 rounded-xl border border-yellow-200 bg-yellow-50 p-4">
            <Text className="font-semibold text-yellow-900">
              These dates are not available. Blocked dates overlap with your
              selection.
            </Text>
          </View>
        ) : null}

        {startDate && endDate && isLoadingCalendarAvailability ? (
          <View className="mb-4 rounded-xl border border-notion-purple/20 bg-notion-purple/5 p-4">
            <Text className="font-medium text-notion-purple">
              Checking availability for selected dates...
            </Text>
          </View>
        ) : null}

        {hasCalendarUnavailableDays ? (
          <View className="mb-4 rounded-xl border border-yellow-200 bg-yellow-50 p-4">
            <Text className="font-semibold text-yellow-900">
              Some dates in this range are unavailable. Please pick another date range.
            </Text>
          </View>
        ) : null}

        {isCalendarAvailabilityError && startDate && endDate ? (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4">
            <Text className="font-semibold text-red-800">
              We could not verify live availability for these dates. Please try again.
            </Text>
          </View>
        ) : null}

        {validationError ? (
          <Text className="mb-4 text-sm text-destructive">
            {validationError}
          </Text>
        ) : null}

        {bookingError ? (
          <Text className="mb-4 text-sm text-destructive">{bookingError}</Text>
        ) : null}

        {availability?.length ? (
          <View className="mb-6 rounded-xl border border-red-100 bg-red-50 p-4">
            <Text className="font-semibold text-red-900 mb-2">
              Blocked Dates
            </Text>
            {availability.map((block) => (
              <Text key={block.id} className="text-sm text-red-900">
                {format(parseISO(block.startDate), "MMM d, yyyy")} —{" "}
                {format(parseISO(block.endDate), "MMM d, yyyy")}
              </Text>
            ))}
          </View>
        ) : null}

        {startDate && endDate && bookingPreview ? (
          <Card className="mb-6 bg-notion-warm-white">
            <CardContent className="p-4 space-y-2">
              <CardTitle className="text-lg text-black/95">
                Price Breakdown
              </CardTitle>
              <View className="space-y-2">
                {bookingPreview.breakdown.map((line) => (
                  <Text key={line} className="text-notion-warm-gray-500">
                    {line}
                  </Text>
                ))}
                <Text className="text-sm text-muted-foreground">
                  Best pricing: {bookingPreview.unitLabel}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-notion-warm-gray-500">Service Fee</Text>
                <Text className="text-black/95">
                  ${bookingPreview.serviceFee.toFixed(2)}
                </Text>
              </View>
              <View className="h-[1px] bg-black/10 my-2" />
              <View className="flex-row justify-between">
                <Text className="font-bold text-black/95">Estimated Total</Text>
                <Text className="font-bold text-lg text-notion-purple">
                  ${bookingPreview.total.toFixed(2)}
                </Text>
              </View>
            </CardContent>
          </Card>
        ) : null}
      </ScrollView>
      <View className="p-4 border-t border-black/10 bg-white">
        <Button
          onPress={handleBook}
          className="w-full"
          disabled={
            !startDate ||
            !endDate ||
            isBookingLoading ||
            isLoadingAvailability ||
            isLoadingCalendarAvailability ||
            !hasPricing ||
            blockedOverlap ||
            hasCalendarUnavailableDays ||
            isCalendarAvailabilityError ||
            !bookingPreview
          }
        >
          {isBookingLoading ? "Sending Request..." : "Request to Book"}
        </Button>
      </View>
    </SafeAreaView>
  );
}

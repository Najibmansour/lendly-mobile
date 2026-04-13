import { useMutation, useQuery } from '@tanstack/react-query';
import { addDays, format, parseISO } from 'date-fns';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBooking } from '../../api/bookings';
import { getListing } from '../../api/listings';
import { createQuote } from '../../api/quotes';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardTitle } from '../../components/ui/card';

export default function BookListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);

  const { data: listing, isLoading: isLoadingListing } = useQuery({
    queryKey: ['listing', id],
    queryFn: () => getListing(id!),
    enabled: !!id,
  });

  const { mutate: getQuote, data: quote, isPending: isQuoteLoading } = useMutation({
    mutationFn: createQuote,
  });

  const { mutate: book, isPending: isBookingLoading } = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      Alert.alert('Success', 'Booking request sent!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)/bookings') }
      ]);
    },
    onError: (error: any) => {
        Alert.alert('Error', error.response?.data?.message || 'Failed to book');
    }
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

  useEffect(() => {
    if (startDate && endDate && id) {
        getQuote({
            listingId: id,
            startDate,
            endDate
        });
    }
  }, [startDate, endDate, id]);

  const markedDates = useMemo(() => {
    let marks: any = {};
    if (startDate) {
      marks[startDate] = { startingDay: true, color: '#7c3aed', textColor: 'white' };
      if (endDate) {
        marks[endDate] = { endingDay: true, color: '#7c3aed', textColor: 'white' };

        let start = parseISO(startDate);
        let end = parseISO(endDate);
        let current = addDays(start, 1);

        while (current < end) {
            const dateStr = format(current, 'yyyy-MM-dd');
            marks[dateStr] = { color: '#f5f3ff', textColor: '#7c3aed' };
            current = addDays(current, 1);
        }
      }
    }
    return marks;
  }, [startDate, endDate]);

  const handleBook = () => {
    if (!startDate || !endDate || !id) return;
    book({
        listingId: id,
        startDate,
        endDate
    });
  };

  if (isLoadingListing) {
      return <View className="flex-1 justify-center items-center bg-white"><ActivityIndicator color="#7c3aed" /></View>;
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
        <Stack.Screen options={{ title: 'Request Booking', headerBackTitle: 'Back' }} />
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text className="text-xl font-bold mb-4 text-black/95">Select Dates</Text>

            <View className="mb-6 border border-black/10 rounded-notion overflow-hidden bg-white shadow-card">
                <Calendar
                    onDayPress={onDayPress}
                    markedDates={markedDates}
                    markingType={'period'}
                    theme={{
                        todayTextColor: '#7c3aed',
                        arrowColor: '#7c3aed',
                        textDayFontFamily: 'Inter',
                        textMonthFontFamily: 'Inter',
                        textDayHeaderFontFamily: 'Inter',
                    }}
                />
            </View>

            {startDate && endDate && quote && (
                <Card className="mb-6 bg-notion-warm-white">
                    <CardContent className="p-4 space-y-2">
                        <CardTitle className="text-lg text-black/95">Price Breakdown</CardTitle>
                        <View className="flex-row justify-between">
                            <Text className="text-notion-warm-gray-500">${listing?.pricePerDay} x {quote.days} days</Text>
                            <Text className="text-black/95">${listing!.pricePerDay * quote.days}</Text>
                        </View>
                        <View className="flex-row justify-between">
                            <Text className="text-notion-warm-gray-500">Service Fee</Text>
                            <Text className="text-black/95">${quote.serviceFee}</Text>
                        </View>
                        <View className="h-[1px] bg-black/10 my-2" />
                         <View className="flex-row justify-between">
                            <Text className="font-bold text-black/95">Total</Text>
                            <Text className="font-bold text-lg text-notion-purple">${quote.totalPrice}</Text>
                        </View>
                    </CardContent>
                </Card>
            )}

        </ScrollView>
        <View className="p-4 border-t border-black/10 bg-white">
            <Button
                onPress={handleBook}
                className="w-full"
                disabled={!startDate || !endDate || isBookingLoading || !quote}
            >
                {isBookingLoading ? 'Sending Request...' : 'Request to Book'}
            </Button>
        </View>
    </SafeAreaView>
  );
}

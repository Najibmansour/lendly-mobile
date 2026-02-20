import { useMutation, useQuery } from '@tanstack/react-query';
import { addDays, format, parseISO } from 'date-fns';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBooking } from '../../src/api/bookings';
import { getListing } from '../../src/api/listings';
import { createQuote } from '../../src/api/quotes';
import { Button } from '../../src/components/ui/button';
import { Card, CardContent, CardTitle } from '../../src/components/ui/card';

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
      marks[startDate] = { startingDay: true, color: 'black', textColor: 'white' };
      if (endDate) {
        marks[endDate] = { endingDay: true, color: 'black', textColor: 'white' };
        
        let start = parseISO(startDate);
        let end = parseISO(endDate);
        let current = addDays(start, 1);
        
        while (current < end) {
            const dateStr = format(current, 'yyyy-MM-dd');
            marks[dateStr] = { color: '#ddd', textColor: 'black' };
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
      return <View className="flex-1 justify-center items-center"><ActivityIndicator /></View>;
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['bottom']}>
        <Stack.Screen options={{ title: 'Request Booking', headerBackTitle: 'Back' }} />
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text className="text-xl font-bold mb-4">Select Dates</Text>
            
            <View className="mb-6 border border-border rounded-lg overflow-hidden">
                <Calendar
                    onDayPress={onDayPress}
                    markedDates={markedDates}
                    markingType={'period'}
                    theme={{
                        todayTextColor: 'black',
                        arrowColor: 'black',
                    }}
                />
            </View>
            
            {startDate && endDate && quote && (
                <Card className="mb-6 bg-secondary/20">
                    <CardContent className="p-4 space-y-2">
                        <CardTitle className="text-lg">Price Breakdown</CardTitle>
                        <View className="flex-row justify-between">
                            <Text>{listing?.pricePerDay} x {quote.days} days</Text>
                            <Text>${listing!.pricePerDay * quote.days}</Text>
                        </View>
                        <View className="flex-row justify-between">
                            <Text>Service Fee</Text>
                            <Text>${quote.serviceFee}</Text>
                        </View>
                        <View className="h-[1px] bg-border my-2" />
                         <View className="flex-row justify-between">
                            <Text className="font-bold">Total</Text>
                            <Text className="font-bold text-lg">${quote.totalPrice}</Text>
                        </View>
                    </CardContent>
                </Card>
            )}

        </ScrollView>
        <View className="p-4 border-t border-border">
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

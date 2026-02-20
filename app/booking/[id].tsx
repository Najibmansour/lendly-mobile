import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import { acceptBooking, cancelBooking, declineBooking, getBooking } from '../../src/api/bookings';
import { Button } from '../../src/components/ui/button';
import { Card, CardContent } from '../../src/components/ui/card';
import { useAuth } from '../../src/hooks/useAuth';

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const { data: booking, isLoading } = useQuery({
    queryKey: ['booking', id],
    queryFn: () => getBooking(id!),
    enabled: !!id,
  });

  const { mutate: accept, isPending: isAccepting } = useMutation({
    mutationFn: acceptBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking', id] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      Alert.alert('Success', 'Booking accepted');
    }
  });

  const { mutate: decline, isPending: isDeclining } = useMutation({
    mutationFn: declineBooking,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['booking', id] });
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        Alert.alert('Success', 'Booking declined');
    }
  });

  const { mutate: cancel, isPending: isCancelling } = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['booking', id] });
        queryClient.invalidateQueries({ queryKey: ['bookings'] });
        Alert.alert('Success', 'Booking cancelled');
    }
  });

  if (isLoading || !booking) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const isOwner = user?.id === booking.listing?.ownerId; // Naive check, dependent on API data structure
  // Ideally checking if (booking.listing.ownerId === user.id) is better if listing is populated.
  // Assuming booking.listing.ownerId exists.

  // Actually, let's use a safer check or pass role via params, but getting it from data is best.
  // The API type says Booking has `listing?: Listing` and `renter?: User`.
  // Listing has `ownerId`.
  
  const isOwnerDerived = booking.listing?.ownerId === user?.id;

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Booking Details' }} />
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Card className="mb-6">
            <CardContent className="p-4 space-y-2">
                <Text className="text-2xl font-bold">{booking.listing?.title}</Text>
                <Text className="text-lg font-semibold capitalize text-primary">{booking.status}</Text>
                <View className="flex-row justify-between py-2 border-b border-border">
                    <Text className="text-muted-foreground">Dates</Text>
                    <Text>{format(parseISO(booking.startDate), 'MMM d')} - {format(parseISO(booking.endDate), 'MMM d, yyyy')}</Text>
                </View>
                <View className="flex-row justify-between py-2 border-b border-border">
                    <Text className="text-muted-foreground">Total Price</Text>
                    <Text className="font-bold">${booking.totalPrice}</Text>
                </View>
                <View className="flex-row justify-between py-2">
                    <Text className="text-muted-foreground">{isOwnerDerived ? 'Renter' : 'Owner'}</Text>
                    <Text>{isOwnerDerived ? booking.renter?.firstName : 'Host'}</Text>
                </View>
            </CardContent>
        </Card>

        {/* Actions */}
        <View className="space-y-4">
            {isOwnerDerived && booking.status === 'pending' && (
                <>
                    <Button onPress={() => accept(booking.id)} disabled={isAccepting}>
                        {isAccepting ? 'Accepting...' : 'Accept Booking'}
                    </Button>
                    <Button onPress={() => decline(booking.id)} variant="destructive" disabled={isDeclining}>
                         {isDeclining ? 'Declining...' : 'Decline Booking'}
                    </Button>
                </>
            )}

            {!isOwnerDerived && (booking.status === 'pending' || booking.status === 'confirmed') && (
                 <Button onPress={() => cancel(booking.id)} variant="destructive" disabled={isCancelling}>
                    {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
                </Button>
            )}
        </View>
      </ScrollView>
    </View>
  );
}

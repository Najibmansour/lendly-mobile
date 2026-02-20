import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getBookings } from '../../src/api/bookings';
import { BookingCard } from '../../src/components/domain/BookingCard';
import { useAuth } from '../../src/hooks/useAuth';
import { cn } from '../../theme/cn';

export default function BookingsScreen() {
  const [role, setRole] = useState<'renter' | 'owner'>('renter');
  const { user } = useAuth();

  const { data: bookings, isLoading, refetch } = useQuery({
    queryKey: ['bookings', role],
    queryFn: () => getBookings(role),
    enabled: !!user,
  });

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-4 py-3 border-b border-border flex-row">
        <TouchableOpacity 
            onPress={() => setRole('renter')} 
            className={cn("flex-1 py-2 items-center border-b-2", role === 'renter' ? 'border-primary' : 'border-transparent')}
        >
            <Text className={cn("font-medium", role === 'renter' ? 'text-primary' : 'text-muted-foreground')}>My Trips</Text>
        </TouchableOpacity>
        <TouchableOpacity 
            onPress={() => setRole('owner')} 
            className={cn("flex-1 py-2 items-center border-b-2", role === 'owner' ? 'border-primary' : 'border-transparent')}
        >
            <Text className={cn("font-medium", role === 'owner' ? 'text-primary' : 'text-muted-foreground')}>Reservations</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={({ item }) => <BookingCard booking={item} role={role} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Text className="text-muted-foreground">No bookings found</Text>
            </View>
          }
          onRefresh={refetch}
          refreshing={isLoading}
        />
      )}
    </SafeAreaView>
  );
}

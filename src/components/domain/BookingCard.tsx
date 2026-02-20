import { format, parseISO } from 'date-fns';
import { Link } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { cn } from '../../theme/cn';
import { Booking } from '../../types/api';
import { Card, CardContent } from '../ui/card';

interface BookingCardProps {
  booking: Booking;
  role: 'renter' | 'owner';
}

export function BookingCard({ booking, role }: BookingCardProps) {
  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
    completed: 'bg-blue-100 text-blue-800',
  };

  return (
    <Link href={`/booking/${booking.id}`} asChild>
      <TouchableOpacity activeOpacity={0.9}>
        <Card className="mb-4">
          <CardContent className="p-4">
            <View className="flex-row justify-between items-start mb-2">
                <View className="flex-1">
                    <Text className="font-bold text-lg mb-1">
                        {booking.listing?.title || 'Unknown Listing'}
                    </Text>
                    <Text className="text-sm text-muted-foreground">
                        {format(parseISO(booking.startDate), 'MMM d')} - {format(parseISO(booking.endDate), 'MMM d, yyyy')}
                    </Text>
                </View>
                <View className={cn("px-2 py-1 rounded", statusColors[booking.status] || 'bg-gray-100')}>
                    <Text className={cn("text-xs font-bold capitalize", statusColors[booking.status]?.split(' ')[1])}>
                        {booking.status}
                    </Text>
                </View>
            </View>
            
            <View className="flex-row justify-between items-end mt-2">
                <Text className="text-sm text-muted-foreground">
                    {role === 'owner' ? `Renter: ${booking.renter?.firstName}` : `Owner: ${booking.listing?.ownerId}`}
                </Text>
                <Text className="font-bold text-lg">${booking.totalPrice}</Text>
            </View>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}

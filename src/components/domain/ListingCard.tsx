import { Link } from 'expo-router';
import { MapPin } from 'lucide-react-native';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Listing } from '../../types/api';
import { Card, CardContent } from '../ui/card';

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link href={`/listing/${listing.id}`} asChild>
      <TouchableOpacity activeOpacity={0.9}>
        <Card className="w-full overflow-hidden mb-4">
          <View className="h-48 w-full bg-muted relative">
            {listing.images?.[0] ? (
              <Image 
                source={{ uri: listing.images[0] }} 
                className="w-full h-full object-cover"
                resizeMode="cover"
              />
            ) : (
              <View className="items-center justify-center flex-1 bg-secondary">
                 <Text className="text-muted-foreground">No Image</Text>
              </View>
            )}
            <View className="absolute top-2 right-2 bg-background/90 px-2 py-1 rounded text-xs font-bold shadow-sm">
                <Text className="text-foreground text-xs font-bold">${listing.pricePerDay}/day</Text>
            </View>
          </View>
          <CardContent className="p-4">
            <Text className="text-lg font-bold text-foreground mb-1" numberOfLines={1}>
              {listing.title}
            </Text>
            <View className="flex-row items-center text-muted-foreground mb-1">
                <MapPin size={14} className="text-muted-foreground mr-1" color="#888" />
                <Text className="text-sm text-muted-foreground">{listing.city}</Text>
            </View>
            <Text className="text-sm text-muted-foreground line-clamp-2" numberOfLines={2}>
                 {listing.category}
            </Text>
          </CardContent>
        </Card>
      </TouchableOpacity>
    </Link>
  );
}

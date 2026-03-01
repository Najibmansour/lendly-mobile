import { useInfiniteQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getListings } from '../../api/listings';
import { ListingCard } from '../../components/domain/ListingCard';
import { Input } from '../../components/ui/input';
import { useDebounce } from '../../hooks/useDebounce';

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['listings', debouncedSearch],
    queryFn: ({ pageParam = 1 }: { pageParam?: number }) =>
      getListings({
        search: debouncedSearch,
        page: pageParam,
        limit: 10,
        sort: 'newest', // Default sort
      }),
    getNextPageParam: (lastPage: any) => {
      if (lastPage.meta.page < lastPage.meta.lastPage) {
        return lastPage.meta.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });

  const listings = data?.pages.flatMap((page: any) => page.data) || [];

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="p-4 bg-background border-b border-border">
        <Input
          placeholder="Search listings..."
          value={search}
          onChangeText={setSearch}
          className="bg-secondary/50 border-0"
        />
      </View>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#000" />
        </View>
      ) : isError ? (
        <View className="flex-1 justify-center items-center p-4">
          <Text className="text-destructive text-center mb-2">Error loading listings</Text>
          <Text className="text-muted-foreground text-center text-sm">{error instanceof Error ? error.message : 'Unknown error'}</Text>
        </View>
      ) : (
        <FlatList
          data={listings}
          renderItem={({ item }) => <ListingCard listing={item} />}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          onEndReached={() => {
            if (hasNextPage) fetchNextPage();
          }}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator size="small" className="py-4" />
            ) : null
          }
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-20">
              <Text className="text-muted-foreground">No listings found</Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={refetch}
        />
      )}
    </SafeAreaView>
  );
}

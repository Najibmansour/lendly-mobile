import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';
import { addAvailabilityBlock, getAvailability, removeAvailabilityBlock } from '../../src/api/listings';
import { Button } from '../../src/components/ui/button';

export default function AvailabilityManagerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: availability, isLoading } = useQuery({
    queryKey: ['availability', id],
    queryFn: () => getAvailability(id!),
    enabled: !!id,
  });

  const { mutate: addBlock, isPending: isAdding } = useMutation({
    mutationFn: (date: string) => addAvailabilityBlock(id!, { startDate: date, endDate: date }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availability', id] });
      Alert.alert('Success', 'Date blocked');
      setSelectedDate(null);
    },
    onError: (error: any) => {
        Alert.alert('Error', error.response?.data?.message || 'Failed to block date');
    }
  });

  const { mutate: removeBlock, isPending: isRemoving } = useMutation({
    mutationFn: (blockId: string) => removeAvailabilityBlock(id!, blockId),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['availability', id] });
        Alert.alert('Success', 'Block removed');
    }
  });

  const markedDates = useMemo(() => {
    let marks: any = {};
    availability?.forEach(block => {
        marks[block.startDate.split('T')[0]] = { selected: true, selectedColor: 'red', disableTouchEvent: true };
        // Handle ranges if blocks are ranges. For simplicity assuming single day blocks or just start date marking for now.
        // If block has endDate different from startDate, loop and mark all.
    });
    if (selectedDate) {
        marks[selectedDate] = { selected: true, selectedColor: 'blue' };
    }
    return marks;
  }, [availability, selectedDate]);

  if (isLoading) {
      return <View className="flex-1 justify-center items-center"><ActivityIndicator /></View>;
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} className="flex-1 bg-background">
      <Stack.Screen options={{ title: 'Manage Availability' }} />
      <Text className="text-lg font-bold mb-4">Select dates to block</Text>
      
      <Calendar
        onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
        markedDates={markedDates}
        theme={{
            todayTextColor: 'black',
            arrowColor: 'black',
        }}
      />

      {selectedDate && (
        <View className="mt-4 p-4 bg-secondary rounded-lg">
            <Text className="text-lg font-medium mb-2">Block {selectedDate}?</Text>
            <Button onPress={() => addBlock(selectedDate)} disabled={isAdding}>
                {isAdding ? 'Blocking...' : 'Block Date'}
            </Button>
        </View>
      )}

      <Text className="text-lg font-bold mt-8 mb-4">Blocked Dates</Text>
      {availability?.map(block => (
        <View key={block.id} className="flex-row justify-between items-center p-3 bg-card border border-border rounded-lg mb-2">
            <Text>{format(parseISO(block.startDate), 'MMM d, yyyy')}</Text>
            <TouchableOpacity onPress={() => removeBlock(block.id)} disabled={isRemoving}>
                <Trash2 size={20} className="text-destructive" color="red" />
            </TouchableOpacity>
        </View>
      ))}
      {!availability?.length && <Text className="text-muted-foreground">No blocked dates.</Text>}
    </ScrollView>
  );
}

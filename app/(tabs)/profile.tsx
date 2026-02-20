import { Link, useRouter } from 'expo-router';
import { List, LogOut, Settings, User } from 'lucide-react-native';
import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/ui/button';
import { useAuth } from '../../src/hooks/useAuth';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  if (!user) return null;

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="items-center mb-8">
            <View className="h-24 w-24 rounded-full bg-secondary items-center justify-center mb-4 overflow-hidden">
                {user.avatarUrl ? (
                    <Image source={{ uri: user.avatarUrl }} className="h-full w-full" />
                ) : (
                    <User size={40} className="text-muted-foreground" color="#888" />
                )}
            </View>
            <Text className="text-2xl font-bold">{user.firstName} {user.lastName}</Text>
            <Text className="text-muted-foreground">{user.email}</Text>
        </View>

        <View className="space-y-4">
            <Link href="/profile/edit" asChild>
                <TouchableOpacity className="flex-row items-center p-4 bg-card rounded-lg border border-border">
                    <Settings size={20} className="text-foreground mr-4" color="#000" />
                    <Text className="text-lg font-medium">Edit Profile</Text>
                </TouchableOpacity>
            </Link>

            {/* Owner specific links could go here if we had a dedicated owner dashboard, 
                but for now we link to managing listings via the Home/Feed or a specific "My Listings" page.
                Let's add a "My Listings" button.
            */}
             <Link href="/(tabs)/home?ownerId=me" asChild>
                <TouchableOpacity className="flex-row items-center p-4 bg-card rounded-lg border border-border">
                    <List size={20} className="text-foreground mr-4" color="#000" />
                    <Text className="text-lg font-medium">My Listings</Text>
                </TouchableOpacity>
            </Link>
        </View>

        <View className="mt-8">
            <Button variant="destructive" onPress={signOut} className="flex-row space-x-2">
                <LogOut size={18} color="white" />
                <Text className="text-destructive-foreground ml-2">Sign Out</Text>
            </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

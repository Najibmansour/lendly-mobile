import { Tabs } from 'expo-router';
import { Calendar, Home, PlusCircle, User } from 'lucide-react-native';
// Need to handle colors properly, usually from a theme hook or constants
// For now hardcoding or using simple logic

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ 
        headerShown: false,
        tabBarStyle: {
            borderTopWidth: 1,
            elevation: 0,
            shadowOpacity: 0,
        }
    }}>
      <Tabs.Screen
        name="home"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'List Item',
          tabBarIcon: ({ color, size }) => <PlusCircle color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
            title: 'Bookings',
            tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
            title: 'Profile',
            tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}

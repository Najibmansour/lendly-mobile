import { Tabs, useRouter } from "expo-router";
import { useEffect } from "react";
import { Alert, BackHandler } from "react-native";
import { CustomTabBar } from "../../components/ui/custom-tab-bar";

export default function TabLayout() {
  const router = useRouter();

  useEffect(() => {
    const backAction = () => {
      if (!router.canGoBack()) {
        Alert.alert("Hold on!", "Are you sure you want to quit?", [
          {
            text: "Cancel",
            onPress: () => null,
            style: "cancel",
          },
          { text: "YES", onPress: () => BackHandler.exitApp() },
        ]);
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => backHandler.remove();
  }, [router]);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: { display: "none" },
      }}
      tabBar={(props) => <CustomTabBar />}
    >
      <Tabs.Screen name="home" />
      <Tabs.Screen name="create" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

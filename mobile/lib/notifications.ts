import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { apiRequest } from "./api";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  try {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("shra-orders", {
        name: "Shra Art Order Updates",
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: "#C96B84",
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      return null;
    }

    let pushToken = `local-${Platform.OS}-${Date.now()}`;
    if (Device.isDevice) {
      try {
        const expoPush = await Notifications.getExpoPushTokenAsync();
        pushToken = expoPush.data;
      } catch {
        // Fallback when projectId is not set in local Expo Go
      }
    }

    await apiRequest("/api/notifications/register", {
      method: "POST",
      body: JSON.stringify({ token: pushToken, platform: Platform.OS }),
    }).catch(() => undefined);

    return pushToken;
  } catch {
    return null;
  }
}

export async function sendLocalGiftNotification(title: string, body: string) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title, body, sound: true },
      trigger: null,
    });
  } catch {
    // ignore in unsupported simulators
  }
}

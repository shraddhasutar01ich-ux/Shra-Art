import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { MobileStoreProvider } from "../lib/MobileStoreContext";
import { COLORS } from "../lib/theme";

export default function RootLayout() {
  return (
    <MobileStoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.creamBg },
          headerTintColor: COLORS.ink,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: COLORS.creamBg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="shop" options={{ title: "Explore Gifts" }} />
        <Stack.Screen name="product/[slug]" options={{ title: "Customize & Order" }} />
        <Stack.Screen name="checkout" options={{ title: "Secure Checkout" }} />
        <Stack.Screen name="auth" options={{ title: "Shra Art Account" }} />
        <Stack.Screen name="orders/[orderNumber]" options={{ title: "Track Order" }} />
        <Stack.Screen name="notifications" options={{ title: "Notifications" }} />
      </Stack>
    </MobileStoreProvider>
  );
}

import React, { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { COLORS } from "../lib/theme";
import { useMobileStore } from "../lib/MobileStoreContext";
import { BrandMark } from "../components/BrandMark";

export default function MobileAuthScreen() {
  const router = useRouter();
  const { login, signup, googleLogin } = useMobileStore();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await signup(name, email, phone, password);
      }
      router.replace("/(tabs)/profile");
    } catch (err) {
      Alert.alert("Authentication Error", err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <View style={{ alignItems: "center", marginBottom: 8 }}>
          <BrandMark />
        </View>
        <Text style={styles.title}>
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </Text>

        {mode === "signup" && (
          <>
            <TextInput
              placeholder="Full Name *"
              value={name}
              onChangeText={setName}
              style={styles.input}
            />
            <TextInput
              placeholder="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
          </>
        )}

        <TextInput
          placeholder="Email Address *"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />
        <TextInput
          placeholder="Password *"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={styles.input}
        />

        <Pressable disabled={loading} onPress={handleSubmit} style={styles.primaryBtn}>
          <Text style={styles.primaryText}>
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Sign Up"}
          </Text>
        </Pressable>

        <Pressable
          disabled={loading}
          onPress={async () => {
            setLoading(true);
            try {
              await googleLogin();
              router.replace("/(tabs)/profile");
            } finally {
              setLoading(false);
            }
          }}
          style={styles.googleBtn}
        >
          <Text style={styles.googleText}>Continue with Google</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            setMode("login");
            setEmail("priya@example.com");
            setPassword("ShraLove@2026");
          }}
          style={styles.demoBtn}
        >
          <Text style={styles.demoText}>Fill Demo Customer Credentials</Text>
        </Pressable>

        <Pressable onPress={() => setMode(mode === "login" ? "signup" : "login")}>
          <Text style={styles.switchText}>
            {mode === "login"
              ? "New to Shra Art? Create an account"
              : "Already have an account? Sign in"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.creamBg },
  container: { padding: 20, justifyContent: "center", flexGrow: 1 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 28,
    padding: 22,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.blush200,
  },
  title: { fontSize: 24, fontWeight: "800", color: COLORS.ink, textAlign: "center" },
  input: {
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13.5,
    color: COLORS.ink,
  },
  primaryBtn: {
    backgroundColor: COLORS.berryDeep,
    borderRadius: 99,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 4,
  },
  primaryText: { color: COLORS.white, fontWeight: "800", fontSize: 14 },
  googleBtn: {
    backgroundColor: COLORS.creamBg,
    borderWidth: 1,
    borderColor: COLORS.blush200,
    borderRadius: 99,
    paddingVertical: 13,
    alignItems: "center",
  },
  googleText: { color: COLORS.ink, fontWeight: "700", fontSize: 13.5 },
  demoBtn: {
    backgroundColor: COLORS.lavender100,
    borderRadius: 99,
    paddingVertical: 10,
    alignItems: "center",
  },
  demoText: { color: COLORS.berryDeep, fontSize: 12, fontWeight: "700" },
  switchText: { textAlign: "center", color: COLORS.berryDeep, fontWeight: "700", fontSize: 12.5 },
});

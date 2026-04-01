import { router } from "expo-router";
import React, { useEffect } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Platform,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";

import { useAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

export default function WelcomeScreen() {
  const { user, isLoading, isOnboarded } = useAuth();
  const colors = useColors();

  const logoScale = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const btnsOpacity = useSharedValue(0);

  useEffect(() => {
    logoScale.value = withSpring(1, { damping: 12, stiffness: 100 });
    titleOpacity.value = withDelay(300, withTiming(1, { duration: 600 }));
    subtitleOpacity.value = withDelay(600, withTiming(1, { duration: 600 }));
    btnsOpacity.value = withDelay(900, withTiming(1, { duration: 600 }));
  }, []);

  useEffect(() => {
    if (!isLoading && user && isOnboarded) {
      router.replace("/(tabs)/home");
    }
  }, [isLoading, user, isOnboarded]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const titleStyle = useAnimatedStyle(() => ({ opacity: titleOpacity.value }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));
  const btnsStyle = useAnimatedStyle(() => ({ opacity: btnsOpacity.value }));

  if (isLoading) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[`${colors.primary}30`, colors.background, colors.background]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.content}>
        <Animated.View style={[styles.logoWrap, logoStyle]}>
          <View style={[styles.logoCircle, { backgroundColor: `${colors.primary}20`, borderColor: `${colors.primary}40` }]}>
            <View style={[styles.logoInner, { backgroundColor: colors.primary }]}>
              <Text style={styles.logoText}>ح</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View style={titleStyle}>
          <Text style={[styles.appName, { color: colors.foreground }]}>HifzAI</Text>
          <Text style={[styles.arabicTitle, { color: colors.accent }]}>حفظ القرآن الكريم</Text>
        </Animated.View>

        <Animated.View style={subtitleStyle}>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Memorize the Quran with AI-powered voice guidance, personalized lesson plans, and real-time feedback
          </Text>
        </Animated.View>

        <Animated.View style={[styles.buttons, btnsStyle]}>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text style={[styles.primaryBtnText, { color: colors.primaryForeground }]}>
              Begin Your Journey
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: colors.border, borderRadius: colors.radius }]}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text style={[styles.secondaryBtnText, { color: colors.foreground }]}>
              Sign In
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <View style={[styles.footer, { paddingBottom: Platform.OS === "web" ? 34 : 0 }]}>
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
          وَلَقَدْ يَسَّرْنَا الْقُرْآنَ لِلذِّكْرِ
        </Text>
        <Text style={[styles.footerSub, { color: colors.mutedForeground }]}>
          "We have made the Quran easy to remember" — 54:17
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingTop: Platform.OS === "web" ? 67 : 0,
    gap: 20,
  },
  logoWrap: { marginBottom: 8 },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  logoInner: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { fontSize: 44, color: "#FFFFFF", fontWeight: "700" },
  appName: { fontSize: 36, fontWeight: "800", textAlign: "center", letterSpacing: -0.5 },
  arabicTitle: { fontSize: 20, textAlign: "center", marginTop: 4 },
  subtitle: {
    fontSize: 15,
    textAlign: "center",
    lineHeight: 22,
    marginTop: 8,
  },
  buttons: { width: "100%", gap: 12, marginTop: 16 },
  primaryBtn: {
    paddingVertical: 16,
    alignItems: "center",
  },
  primaryBtnText: { fontSize: 16, fontWeight: "700" },
  secondaryBtn: {
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  secondaryBtnText: { fontSize: 16, fontWeight: "600" },
  footer: {
    paddingBottom: 24,
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 4,
  },
  footerText: { fontSize: 14, textAlign: "center" },
  footerSub: { fontSize: 11, textAlign: "center" },
});

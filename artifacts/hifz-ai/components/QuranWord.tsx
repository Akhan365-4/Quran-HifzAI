import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useColors } from "@/hooks/useColors";

export type WordState = "hidden" | "revealed" | "correct" | "mistake" | "current";

interface QuranWordProps {
  word: string;
  state: WordState;
  isRTL?: boolean;
}

export function QuranWord({ word, state, isRTL = true }: QuranWordProps) {
  const colors = useColors();
  const opacity = useSharedValue(state === "hidden" ? 0 : 1);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (state === "revealed" || state === "correct") {
      opacity.value = withTiming(1, { duration: 300 });
      scale.value = withSpring(1.05, { damping: 8 }, () => {
        scale.value = withSpring(1);
      });
    } else if (state === "hidden") {
      opacity.value = withTiming(0.15, { duration: 200 });
    } else if (state === "mistake") {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withSpring(1.1, { damping: 6 }, () => {
        scale.value = withSpring(1);
      });
    } else if (state === "current") {
      opacity.value = withTiming(0.5, { duration: 200 });
    }
  }, [state]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const getColor = () => {
    switch (state) {
      case "correct":
        return colors.correctWord;
      case "mistake":
        return colors.mistakeWord;
      case "current":
        return colors.accent;
      case "hidden":
        return colors.hiddenWord;
      default:
        return colors.revealedWord;
    }
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <Text
        style={[
          styles.word,
          {
            color: getColor(),
            textDecorationLine: state === "mistake" ? "line-through" : "none",
          },
        ]}
      >
        {word}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 4,
    marginVertical: 6,
  },
  word: {
    fontSize: 26,
    lineHeight: 44,
    textAlign: "right",
  },
});

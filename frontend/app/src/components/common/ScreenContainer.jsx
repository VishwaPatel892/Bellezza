import React from 'react';
import { View, ScrollView, KeyboardAvoidingView, Platform, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { SPACING } from '@/constants/theme';

const { width } = Dimensions.get('window');

export function ScreenContainer({
  children,
  scrollable = true,
  padded = true,
  style,
  contentStyle,
  keyboardAvoid = false,
  ...scrollProps
}) {
  const inner = scrollable ? (
    <ScrollView
      contentContainerStyle={[padded && styles.padded, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...scrollProps}
    >
      {children}
    </ScrollView>
  ) : children;

  const content = keyboardAvoid ? (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {inner}
    </KeyboardAvoidingView>
  ) : inner;

  return (
    <LinearGradient
      colors={['#FBF7F2', '#F4E9DC', '#ECDEC9']}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
      style={styles.gradientBg}
    >
      {/* Subtle ambient glass light orbs */}
      <View style={styles.orbTopRight} pointerEvents="none" />
      <View style={styles.orbBottomLeft} pointerEvents="none" />

      <SafeAreaView
        style={[styles.safe, style, { backgroundColor: 'transparent' }]}
        edges={['top', 'left', 'right']}
      >
        {content}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBg: { flex: 1 },
  safe: { flex: 1, backgroundColor: 'transparent' },
  padded: { padding: SPACING.md, paddingBottom: 100 },
  orbTopRight: {
    position: 'absolute',
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: width * 0.375,
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    top: -width * 0.22,
    right: -width * 0.2,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: width * 0.65,
    height: width * 0.65,
    borderRadius: width * 0.325,
    backgroundColor: 'rgba(255, 255, 255, 0.32)',
    bottom: -width * 0.15,
    left: -width * 0.2,
  },
});

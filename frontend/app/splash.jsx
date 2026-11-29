import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Platform,
  StatusBar,
  TouchableWithoutFeedback,
  Image,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
const SPLASH_BG = require('../assets/images/splash-bg.jpg');
const BG_COLOR = '#F4E9DC';

// Exact 9:16 portrait box so edge feathering sits directly on the image borders
const MAX_H = height * 0.86;
const MAX_W = width * 0.94;
const BOX_W = Math.min(MAX_W, MAX_H * (9 / 16));
const BOX_H = BOX_W * (16 / 9);

export default function SplashScreen() {
  const insets = useSafeAreaInsets();
  const contentFade = useRef(new Animated.Value(0)).current;
  const hasNavigated = useRef(false);

  const navigate = () => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;
    router.replace('/(auth)/onboarding');
  };

  useEffect(() => {
    const isWeb = Platform.OS === 'web';
    Animated.timing(contentFade, {
      toValue: 1,
      duration: 600,
      useNativeDriver: !isWeb,
    }).start();
  }, []);

  return (
    <TouchableWithoutFeedback onPress={navigate}>
      <LinearGradient
        colors={['#FBF7F2', BG_COLOR, '#ECDEC9']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={[
          styles.root,
          {
            paddingTop: Math.max(insets.top, 8),
            paddingBottom: Math.max(insets.bottom, 8),
          },
        ]}
      >
        <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

        {/* Ambient glass glow */}
        <View style={styles.glassOrb} pointerEvents="none" />

        <Animated.View style={[styles.imageWrap, { opacity: contentFade }]}>
          <Image
            source={SPLASH_BG}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Seamless 4-edge feathering */}
          <LinearGradient
            colors={['#F9F2EA', 'rgba(249,242,234,0)']}
            style={styles.fadeTop}
            pointerEvents="none"
          />
          <LinearGradient
            colors={['rgba(238,224,205,0)', '#EEE0CD']}
            style={styles.fadeBottom}
            pointerEvents="none"
          />
          <LinearGradient
            colors={[BG_COLOR, 'rgba(244,233,220,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.fadeLeft}
            pointerEvents="none"
          />
          <LinearGradient
            colors={['rgba(244,233,220,0)', BG_COLOR]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.fadeRight}
            pointerEvents="none"
          />
        </Animated.View>
      </LinearGradient>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glassOrb: {
    position: 'absolute',
    width: width * 0.85,
    height: width * 0.85,
    borderRadius: width * 0.425,
    backgroundColor: 'rgba(255,255,255,0.45)',
    top: -width * 0.2,
    right: -width * 0.2,
  },
  imageWrap: {
    width: BOX_W,
    height: BOX_H,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 44,
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 44,
  },
  fadeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 34,
  },
  fadeRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 34,
  },
});

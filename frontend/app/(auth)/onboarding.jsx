import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Animated,
  Platform,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Sparkles } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';

const { width, height } = Dimensions.get('window');

const IMG_SKIN = require('../../assets/images/onboarding-skin.jpg');
const IMG_SERUM = require('../../assets/images/onboarding-serum.jpg');

const BG_TOP = '#FBF7F2';
const BG_MID = '#F3E7D8';
const BG_BOTTOM = '#EAD8C3';

const ORB_D = Math.min(width * 0.52, height * 0.28);

function GlowScoreVisual() {
  return (
    <View style={v.orbWrap}>
      <View style={v.scoreRingOuter} />

      <View style={v.scoreOrb}>
        <LinearGradient
          colors={['rgba(255,255,255,0.9)', 'rgba(240,218,185,0.62)', 'rgba(201,169,110,0.22)']}
          style={v.scoreOrbGrad}
          start={{ x: 0.2, y: 0.1 }}
          end={{ x: 0.8, y: 0.9 }}
        />
        <View style={v.scoreOrbHL} />
        <View style={v.scoreContent}>
          <Sparkles size={14} color="#C9A96E" strokeWidth={1.5} style={{ marginBottom: 4 }} />
          <Text style={v.scoreLabel}>Glow Score</Text>
          <View style={v.scoreNumRow}>
            <Text style={v.scoreNum}>92</Text>
            <Text style={v.scoreSuffix}>/100</Text>
          </View>
        </View>
      </View>

      <View style={v.scoreTiltedRing} />

      <View style={[v.pearl, { width: 38, height: 38, top: 6, right: width * 0.08 }]} />
      <View style={[v.pearl, { width: 22, height: 22, top: 48, right: width * 0.2 }]} />
      <View style={[v.pearl, { width: 18, height: 18, bottom: 14, left: width * 0.1 }]} />
    </View>
  );
}

const SLIDES = [
  {
    id: 1,
    title: 'Know Your Skin',
    description: 'Discover personalized\nskincare insights with AI.',
    type: 'image',
    image: IMG_SKIN,
  },
  {
    id: 2,
    title: 'Your Personal Routine',
    description: 'Get tailored skincare routine\njust for you.',
    type: 'image',
    image: IMG_SERUM,
  },
  {
    id: 3,
    title: 'Track Your Glow',
    description: 'Monitor your skin\nprogress over time.',
    type: 'visual',
    Visual: GlowScoreVisual,
  },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const { completeOnboarding } = useAuth();
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goToLogin = async () => {
    await completeOnboarding();
    router.replace('/(auth)/login');
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 160,
        useNativeDriver: Platform.OS !== 'web',
      }).start(() => {
        setCurrentIndex((p) => p + 1);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: Platform.OS !== 'web',
        }).start();
      });
    } else {
      goToLogin();
    }
  };

  const slide = SLIDES[currentIndex];
  const isLast = currentIndex === SLIDES.length - 1;

  return (
    <LinearGradient
      colors={[BG_TOP, BG_MID, BG_BOTTOM]}
      style={styles.root}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 1 }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

      {/* Ambient glass orbs */}
      <View style={styles.glassOrb1} pointerEvents="none" />
      <View style={styles.glassOrb2} pointerEvents="none" />

      {/* Skip pill floating top-right */}
      {!isLast && (
        <TouchableOpacity
          style={[styles.skipBtn, { top: Math.max(insets.top, 16) + 6 }]}
          onPress={goToLogin}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Upper Visual Area — Full-width edge-to-edge so there are no vertical seams */}
      <Animated.View style={[styles.visualArea, { opacity: fadeAnim }]}>
        {slide.type === 'image' ? (
          <View style={styles.imageStage}>
            <Image
              source={slide.image}
              style={styles.slideImage}
              resizeMode="cover"
            />
            {/* Soft top fade for status bar */}
            <LinearGradient
              colors={['rgba(251,247,242,0.55)', 'rgba(251,247,242,0)']}
              style={[styles.fadeTop, { height: Math.max(insets.top, 20) + 28 }]}
              pointerEvents="none"
            />
            {/* Tall smooth bottom dissolve into the glass background */}
            <LinearGradient
              colors={[
                'rgba(243,231,216,0)',
                'rgba(243,231,216,0.55)',
                'rgba(243,231,216,0.92)',
                BG_MID,
              ]}
              locations={[0, 0.45, 0.8, 1]}
              style={styles.fadeBottom}
              pointerEvents="none"
            />
          </View>
        ) : (
          <View style={[styles.visualCentered, { paddingTop: Math.max(insets.top, 20) + 24 }]}>
            <slide.Visual />
          </View>
        )}
      </Animated.View>

      {/* Bottom Frosted Content Panel */}
      <Animated.View
        style={[
          styles.bottomPanel,
          {
            opacity: fadeAnim,
            paddingBottom: Math.max(insets.bottom, 22) + 10,
          },
        ]}
      >
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>

        {/* Progress Dots */}
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                currentIndex === i ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Primary CTA */}
        <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
          <Text style={styles.nextBtnText}>{isLast ? 'Get Started' : 'Next →'}</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
  },
  glassOrb1: {
    position: 'absolute',
    width: width * 0.75,
    height: width * 0.75,
    borderRadius: width * 0.375,
    backgroundColor: 'rgba(255,255,255,0.45)',
    bottom: -width * 0.2,
    right: -width * 0.2,
  },
  glassOrb2: {
    position: 'absolute',
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: width * 0.275,
    backgroundColor: 'rgba(255,255,255,0.35)',
    bottom: height * 0.12,
    left: -width * 0.2,
  },
  skipBtn: {
    position: 'absolute',
    right: 20,
    zIndex: 20,
    backgroundColor: 'rgba(255,255,255,0.72)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  skipText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 13,
    color: '#5C4033',
  },
  visualArea: {
    flex: 1,
    width: '100%',
  },
  imageStage: {
    width: '100%',
    height: '100%',
    position: 'relative',
    overflow: 'hidden',
  },
  slideImage: {
    width: '100%',
    height: '100%',
  },
  fadeTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  fadeBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 130,
  },
  visualCentered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomPanel: {
    paddingHorizontal: 28,
    paddingTop: 10,
    alignItems: 'center',
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    color: '#2C1A14',
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 8,
  },
  description: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: '#7A5C4A',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  dot: {
    height: 6,
    borderRadius: 99,
  },
  dotActive: {
    width: 22,
    backgroundColor: '#2C1A14',
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(44,26,20,0.22)',
  },
  nextBtn: {
    backgroundColor: '#1C1C1E',
    borderRadius: 999,
    paddingVertical: 15,
    paddingHorizontal: 52,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 200,
  },
  nextBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});

const v = StyleSheet.create({
  orbWrap: {
    width: width * 0.82,
    height: height * 0.38,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pearl: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  scoreRingOuter: {
    position: 'absolute',
    width: ORB_D + 44,
    height: ORB_D + 44,
    borderRadius: (ORB_D + 44) / 2,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.4)',
  },
  scoreOrb: {
    width: ORB_D,
    height: ORB_D,
    borderRadius: ORB_D / 2,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(201,169,110,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#C9A96E',
    shadowOffset: { width: 4, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 18,
    elevation: 10,
  },
  scoreOrbGrad: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: ORB_D / 2,
  },
  scoreOrbHL: {
    position: 'absolute',
    width: ORB_D * 0.38,
    height: ORB_D * 0.38,
    borderRadius: ORB_D * 0.19,
    backgroundColor: 'rgba(255,255,255,0.5)',
    top: ORB_D * 0.07,
    left: ORB_D * 0.08,
  },
  scoreContent: {
    alignItems: 'center',
  },
  scoreLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#5C4033',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  scoreNumRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  scoreNum: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 40,
    color: '#2C1A14',
    lineHeight: 46,
  },
  scoreSuffix: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: '#5C4033',
    marginBottom: 4,
    marginLeft: 1,
  },
  scoreTiltedRing: {
    position: 'absolute',
    width: ORB_D + 80,
    height: ORB_D + 80,
    borderRadius: (ORB_D + 80) / 2,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.22)',
    transform: [{ scaleY: 0.35 }, { rotate: '-12deg' }],
  },
});

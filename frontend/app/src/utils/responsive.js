import { Dimensions, PixelRatio, useWindowDimensions } from 'react-native';

const BASE_WIDTH = 390;
const BASE_HEIGHT = 844;

export function wp(percentage) {
  const { width } = Dimensions.get('window');
  return (width * percentage) / 100;
}

export function hp(percentage) {
  const { height } = Dimensions.get('window');
  return (height * percentage) / 100;
}

export function scale(size) {
  const { width } = Dimensions.get('window');
  const ratio = Math.min(Math.max(width / BASE_WIDTH, 0.85), 1.35);
  return Math.round(PixelRatio.roundToNearestPixel(size * ratio));
}

export function verticalScale(size) {
  const { height } = Dimensions.get('window');
  const ratio = Math.min(Math.max(height / BASE_HEIGHT, 0.82), 1.35);
  return Math.round(PixelRatio.roundToNearestPixel(size * ratio));
}

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isSmallScreen = width < 375;
  const isTablet = width >= 768;
  const numColumns = isTablet ? 3 : 2;
  const contentMaxWidth = isTablet ? 720 : width;

  return {
    width,
    height,
    isSmallScreen,
    isTablet,
    numColumns,
    contentMaxWidth,
    wp: (pct) => (width * pct) / 100,
    hp: (pct) => (height * pct) / 100,
    scale: (size) => {
      const ratio = Math.min(Math.max(width / BASE_WIDTH, 0.85), 1.35);
      return Math.round(PixelRatio.roundToNearestPixel(size * ratio));
    },
  };
}

import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { borderRadius, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';

interface ProgressBarProps {
  /** 0–100 */
  value: number;
  /** Color of the filled portion. Defaults to accent. */
  color?: string;
  /** Height in pixels. */
  height?: number;
  /** If true, color shifts green → yellow → red as value rises. */
  autoColor?: boolean;
  /** If true, inverts auto-color logic (for battery: low = red). */
  invertColor?: boolean;
  /** Dynamic accent color from settings. */
  accentColor?: string;
}

function getAutoColor(value: number, invert: boolean, accent: string, colors: AppColors): string {
  const v = invert ? 100 - value : value;
  if (v < 30) return accent;
  if (v < 60) return colors.warning;
  return colors.critical;
}

export default function ProgressBar({
  value,
  color,
  height = 8,
  autoColor = false,
  invertColor = false,
  accentColor,
}: ProgressBarProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);

  const ac = accentColor || colors.accent;
  const clamped = Math.max(0, Math.min(100, value));
  const barColor = autoColor ? getAutoColor(clamped, invertColor, ac, colors) : (color ?? ac);

  return (
    <View style={[styles.track, { height, borderRadius: height / 2 }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${clamped}%`,
            backgroundColor: barColor,
            height,
            borderRadius: height / 2,
          },
        ]}
      />
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  track: {
    width: '100%',
    backgroundColor: colors.surfaceLight,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});

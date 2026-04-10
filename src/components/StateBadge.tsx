import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { spacing, borderRadius, typography, stateColors, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';
import { RobotState } from '../types';
import ChargingIndicator from './ChargingIndicator';

interface StateBadgeProps {
  state: RobotState;
  large?: boolean;
}

const stateLabels: Record<RobotState, string> = {
  idle: 'Idle',
  searching: 'Searching',
  detecting: 'Detecting',
  approaching: 'Approaching',
  collecting: 'Collecting',
  disposing: 'Disposing',
  charging: 'Charging',
};

export default function StateBadge({ state, large = false }: StateBadgeProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);
  const color = stateColors[state] ?? colors.textSecondary;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: color + '20', borderColor: color + '40' },
        large && styles.badgeLarge,
      ]}
    >
      {state === 'charging' ? (
        <View style={styles.chargingIconWrap}>
          <ChargingIndicator size={large ? 16 : 12} color={color} />
        </View>
      ) : (
        <View style={[styles.dot, { backgroundColor: color }]} />
      )}
      <Text
        style={[
          large ? styles.labelLarge : styles.label,
          { color },
        ]}
      >
        {stateLabels[state]}
      </Text>
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  badgeLarge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  chargingIconWrap: {
    marginRight: spacing.xs,
  },
  label: {
    ...typography.caption,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  labelLarge: {
    ...typography.bodyBold,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
});

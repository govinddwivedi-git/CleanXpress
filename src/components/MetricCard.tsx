import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';
import ProgressBar from './ProgressBar';
import ChargingIndicator from './ChargingIndicator';

interface MetricCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  subtitle?: string;
  progress: number;
  progressColor?: string;
  autoColor?: boolean;
  invertColor?: boolean;
  warning?: boolean;
  accentColor?: string;
  isCharging?: boolean;
}

export default function MetricCard({
  icon,
  label,
  value,
  subtitle,
  progress,
  progressColor,
  autoColor,
  invertColor,
  warning = false,
  accentColor: accent,
  isCharging = false,
}: MetricCardProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);

  const ac = accent || colors.accent;
  const acDim = ac + '26';
  const iconColor = isCharging ? colors.success : (warning ? colors.critical : ac);
  const wrapColor = isCharging ? colors.success + '26' : (warning ? colors.criticalDim : acDim);
  const valColor = isCharging ? colors.success : (warning ? colors.critical : ac);
  return (
    <View
      style={[
        styles.card,
        warning && styles.cardWarning,
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: wrapColor }]}>
          {isCharging ? (
            <ChargingIndicator size={22} color={iconColor} />
          ) : (
            <Ionicons
              name={icon}
              size={22}
              color={iconColor}
            />
          )}
        </View>
        <View style={styles.labelWrap}>
          <Text style={styles.label}>{label}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <Text style={[styles.value, { color: valColor }]}>
          {value}
        </Text>
      </View>
      <View style={styles.barWrap}>
        <ProgressBar
          value={progress}
          color={progressColor}
          autoColor={autoColor}
          invertColor={invertColor}
          height={6}
        />
      </View>
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    ...shadows.card,
  },
  cardWarning: {
    borderColor: colors.critical + '60',
    backgroundColor: colors.criticalDim,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.accentDim,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  iconWrapWarning: {
    backgroundColor: colors.criticalDim,
  },
  labelWrap: {
    flex: 1,
  },
  label: {
    ...typography.bodyBold,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  value: {
    ...typography.h1,
    color: colors.accent,
  },
  valueWarning: {
    color: colors.critical,
  },
  barWrap: {
    marginTop: spacing.xs,
  },
});

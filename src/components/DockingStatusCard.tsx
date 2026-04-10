import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';
import ChargingIndicator from './ChargingIndicator';

interface DockingStatusCardProps {
  status: 'idle' | 'navigating' | 'aligning' | 'charging' | 'error';
  batteryPercent: number;
  accentColor?: string;
}

export default function DockingStatusCard({ status, batteryPercent, accentColor }: DockingStatusCardProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);
  const ac = accentColor || colors.accent;

  const getStatusInfo = () => {
    switch (status) {
      case 'idle':
        return { icon: 'home-outline', text: 'Not Docking', color: colors.textMuted };
      case 'navigating':
        return { icon: 'navigate-outline', text: 'Returning to Dock...', color: colors.warning };
      case 'aligning':
        return { icon: 'sync-outline', text: 'Aligning with Charger...', color: colors.info };
      case 'charging':
        return { icon: 'battery-charging-outline', text: 'Charging', color: colors.success };
      case 'error':
        return { icon: 'warning-outline', text: 'Docking Error', color: colors.critical };
      default:
        return { icon: 'help-circle-outline', text: 'Unknown', color: colors.textMuted };
    }
  };

  const info = getStatusInfo();

  return (
    <View style={[styles.card, { borderColor: info.color + '40' }]}>
      <View style={styles.content}>
        <View style={[styles.iconWrap, { backgroundColor: info.color + '20' }]}>
          {status === 'charging' ? (
            <ChargingIndicator size={24} color={info.color} />
          ) : (
            <Ionicons name={info.icon as any} size={24} color={info.color} />
          )}
        </View>
        <View style={styles.textWrap}>
          <Text style={styles.statusText}>{info.text}</Text>
          {status === 'charging' ? (
            <Text style={styles.subText}>Battery at {Math.round(batteryPercent)}%</Text>
          ) : (
            <Text style={styles.subText}>Please wait</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    marginTop: spacing.md,
    ...shadows.card,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textWrap: {
    flex: 1,
  },
  statusText: {
    ...typography.bodyBold,
    color: colors.text,
  },
  subText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});

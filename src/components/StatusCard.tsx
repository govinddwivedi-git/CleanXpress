import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';

interface StatusCardProps {
  isConnected: boolean;
  lastUpdated: string;
  accentColor?: string;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function StatusCard({ isConnected, lastUpdated, accentColor }: StatusCardProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);
  const ac = accentColor || colors.accent;
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.item}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isConnected ? ac : colors.critical },
            ]}
          />
          <Text style={styles.label}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.item}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
          <Text style={styles.label}>Updated {formatTime(lastUpdated)}</Text>
        </View>
      </View>
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  divider: {
    width: 1,
    height: 16,
    backgroundColor: colors.surfaceBorder,
    marginHorizontal: spacing.lg,
  },
});

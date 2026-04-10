import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { spacing, typography, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
  accentColor?: string;
}

export default function SectionHeader({ title, actionLabel, onAction, accentColor }: SectionHeaderProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {actionLabel && onAction ? (
        <TouchableOpacity onPress={onAction} activeOpacity={0.6}>
          <Text style={[styles.action, accentColor ? { color: accentColor } : undefined]}>{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  title: {
    ...typography.small,
    color: colors.textSecondary,
  },
  action: {
    ...typography.caption,
    color: colors.accent,
  },
});

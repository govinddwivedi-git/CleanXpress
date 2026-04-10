import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated as RNAnimated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Swipeable } from 'react-native-gesture-handler';
import { spacing, borderRadius, typography, AppColors } from '../theme';
import { Alert as AlertType } from '../types';
import { useAppTheme } from '../context/ThemeContext';

interface AlertItemProps {
  alert: AlertType;
  onPress?: () => void;
  onDelete?: () => void;
}

const getSeverityConfig = (colors: AppColors): Record<
  AlertType['type'],
  { icon: keyof typeof Ionicons.glyphMap; color: string; bg: string }
> => ({
  info: { icon: 'information-circle', color: colors.info, bg: colors.infoDim },
  warning: { icon: 'warning', color: colors.warning, bg: colors.warningDim },
  critical: { icon: 'alert-circle', color: colors.critical, bg: colors.criticalDim },
});

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function AlertItem({ alert, onPress, onDelete }: AlertItemProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);
  const severityConfig = getSeverityConfig(colors);
  const cfg = severityConfig[alert.type];

  const renderRightActions = (
    progress: RNAnimated.AnimatedInterpolation<number>,
    dragX: RNAnimated.AnimatedInterpolation<number>
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity
        style={styles.deleteAction}
        onPress={onDelete}
        activeOpacity={0.7}
      >
        <RNAnimated.View style={{ transform: [{ scale }] }}>
          <Ionicons name="trash-outline" size={24} color={colors.surface} />
        </RNAnimated.View>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      friction={2}
      rightThreshold={40}
      renderRightActions={onDelete ? renderRightActions : undefined}
    >
      <TouchableOpacity
        style={[styles.container, !alert.read && styles.unread]}
        activeOpacity={0.7}
        onPress={onPress}
      >
        <View style={[styles.iconWrap, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={20} color={cfg.color} />
        </View>

        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.title} numberOfLines={1}>
              {alert.title}
            </Text>
            <Text style={styles.time}>{formatTimestamp(alert.timestamp)}</Text>
          </View>
          <Text style={styles.message} numberOfLines={2}>
            {alert.message}
          </Text>
        </View>

        {!alert.read && <View style={[styles.unreadDot, { backgroundColor: cfg.color }]} />}
      </TouchableOpacity>
    </Swipeable>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  unread: {
    backgroundColor: colors.surfaceLight,
    borderColor: colors.surfaceLight,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    ...typography.bodyBold,
    color: colors.text,
    flex: 1,
    marginRight: spacing.sm,
  },
  time: {
    ...typography.caption,
    color: colors.textMuted,
  },
  message: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 17,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: spacing.sm,
  },
  deleteAction: {
    backgroundColor: colors.critical,
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    marginLeft: spacing.sm,
  },
});

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows, AppColors } from '../theme';
import { useAppTheme } from '../context/ThemeContext';

interface ControlButtonProps {
  icon: keyof typeof Ionicons.glyphMap;
  label?: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'default' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  accentOverride?: string;
}

export default function ControlButton({
  icon,
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'default',
  size = 'md',
  accentOverride,
}: ControlButtonProps) {
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);

  const sizeValue = size === 'lg' ? 72 : size === 'sm' ? 48 : 60;
  const iconSize = size === 'lg' ? 32 : size === 'sm' ? 20 : 26;
  const accent = accentOverride || colors.accent;

  const bgColor =
    variant === 'danger'
      ? colors.critical
      : variant === 'accent'
      ? accent
      : colors.surfaceLight;

  const iconColor =
    variant === 'default' ? colors.text : colors.background;

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            width: sizeValue,
            height: sizeValue,
            borderRadius: sizeValue / 2,
            backgroundColor: disabled ? colors.surfaceBorder : bgColor,
          },
          variant !== 'default' && shadows.subtle,
        ]}
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.6}
      >
        {loading ? (
          <ActivityIndicator size="small" color={iconColor} />
        ) : (
          <Ionicons
            name={icon}
            size={iconSize}
            color={disabled ? colors.textMuted : iconColor}
          />
        )}
      </TouchableOpacity>
      {label ? (
        <Text style={[styles.label, disabled && styles.labelDisabled]}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  wrapper: {
    alignItems: 'center',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  labelDisabled: {
    color: colors.textMuted,
  },
});

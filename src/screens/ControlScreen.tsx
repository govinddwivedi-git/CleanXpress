import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows, AppColors } from '../theme';
import { useApp } from '../context/AppContext';
import { useAppTheme } from '../context/ThemeContext';
import ControlButton from '../components/ControlButton';
import StateBadge from '../components/StateBadge';

export default function ControlScreen() {
  const { telemetry, sendCommand, isCommandLoading, accentColor } = useApp();
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);

  const [speed, setSpeed] = useState(50);
  const disabled = !telemetry.isConnected;

  const isTaskOngoing = 
    telemetry.state === 'searching' || 
    telemetry.state === 'disposing' || 
    telemetry.state === 'collecting' || 
    telemetry.isDocking || 
    telemetry.isCharging;

  const navDisabled = disabled || isTaskOngoing;

  const getOngoingTaskLabel = () => {
    if (telemetry.isDocking) return 'Docking in progress...';
    if (telemetry.isCharging) return 'Charging in progress...';
    if (telemetry.state === 'searching') return 'Search mode active...';
    if (telemetry.state === 'disposing') return 'Emptying trash bin...';
    if (telemetry.state === 'collecting') return 'Collecting trash...';
    return 'Task in progress...';
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.heading}>Manual Control</Text>
        <View style={styles.stateRow}>
          <StateBadge state={telemetry.state} />
          <Text style={styles.modeLabel}>
            Mode: {telemetry.robotMode.toUpperCase()}
          </Text>
        </View>

        {/* Warning Banner */}
        <View style={styles.warningBanner}>
          <Ionicons name="warning-outline" size={18} color={colors.warning} />
          <Text style={styles.warningText}>
            Manual control is for supervised operation only.
          </Text>
        </View>

        {/* Disconnected Overlay Message */}
        {disabled && (
          <View style={styles.disconnectedBanner}>
            <Ionicons name="cloud-offline-outline" size={18} color={colors.critical} />
            <Text style={styles.disconnectedText}>
              Robot disconnected — controls disabled.
            </Text>
          </View>
        )}

        {/* Active Task Banner */}
        {!disabled && isTaskOngoing && (
          <View style={styles.ongoingTaskBanner}>
            <View style={styles.ongoingTaskInfo}>
              <Ionicons name="pulse" size={24} color={colors.critical} />
              <View style={styles.ongoingTaskTextWrap}>
                <Text style={styles.ongoingTaskTitle}>Active Task</Text>
                <Text style={styles.ongoingTaskText}>{getOngoingTaskLabel()}</Text>
              </View>
            </View>
            <ControlButton
              icon="stop"
              variant="danger"
              size="sm"
              onPress={() => sendCommand('stop')}
              loading={isCommandLoading}
            />
          </View>
        )}

        {/* D-Pad */}
        <View style={styles.dpadContainer}>
          {/* Row 1: Forward */}
          <View style={styles.dpadRow}>
            <ControlButton
              icon="arrow-up"
              label="Forward"
              onPress={() => sendCommand('forward')}
              disabled={navDisabled}
              loading={isCommandLoading}
            />
          </View>

          {/* Row 2: Left · Stop · Right */}
          <View style={styles.dpadRow}>
            <ControlButton
              icon="arrow-back"
              label="Left"
              onPress={() => sendCommand('left')}
              disabled={navDisabled}
              loading={isCommandLoading}
            />
            <ControlButton
              icon="stop"
              label="STOP"
              variant="danger"
              size="lg"
              onPress={() => sendCommand('stop')}
              loading={isCommandLoading}
            />
            <ControlButton
              icon="arrow-forward"
              label="Right"
              onPress={() => sendCommand('right')}
              disabled={navDisabled}
              loading={isCommandLoading}
            />
          </View>

          {/* Row 3: Backward */}
          <View style={styles.dpadRow}>
            <ControlButton
              icon="arrow-down"
              label="Backward"
              onPress={() => sendCommand('backward')}
              disabled={navDisabled}
              loading={isCommandLoading}
            />
          </View>
        </View>

        {/* Scoop Button */}
        <View style={styles.scoopSection}>
          <ControlButton
            icon="hand-left-outline"
            label="Scoop / Collect"
            variant="accent"
            size="lg"
            onPress={() => sendCommand('collect')}
            disabled={navDisabled}
            loading={isCommandLoading}
            accentOverride={accentColor}
          />
        </View>

        {/* Docking Button */}
        <View style={styles.scoopSection}>
          <ControlButton
            icon="home-outline"
            label="RETURN TO DOCK"
            variant="accent"
            size="lg"
            onPress={() => sendCommand('return_home')}
            disabled={navDisabled}
            loading={isCommandLoading}
            accentOverride={colors.info}
          />
        </View>

        {/* Speed Slider */}
        <View style={styles.sliderCard}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Speed</Text>
            <Text style={[styles.sliderValue, { color: accentColor }]}>{speed}%</Text>
          </View>
          <View style={styles.sliderTrack}>
            <View style={[styles.sliderFill, { width: `${speed}%`, backgroundColor: accentColor }]} />
          </View>
          <View style={styles.sliderButtons}>
            <ControlButton
              icon="remove"
              size="sm"
              onPress={() => setSpeed((s) => Math.max(10, s - 10))}
              disabled={disabled}
            />
            <ControlButton
              icon="add"
              size="sm"
              onPress={() => setSpeed((s) => Math.min(100, s + 10))}
              disabled={disabled}
            />
          </View>
        </View>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (colors: AppColors) => StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  heading: {
    ...typography.h1,
    color: colors.text,
  },
  stateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.md,
  },
  modeLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  // Banners
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningDim,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning + '30',
  },
  warningText: {
    ...typography.caption,
    color: colors.warning,
    flex: 1,
  },
  disconnectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.criticalDim,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.sm,
    borderWidth: 1,
    borderColor: colors.critical + '30',
  },
  disconnectedText: {
    ...typography.caption,
    color: colors.critical,
    flex: 1,
  },
  // Ongoing task
  ongoingTaskBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.criticalDim,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: colors.critical + '30',
  },
  ongoingTaskInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  ongoingTaskTextWrap: {
    marginLeft: spacing.sm,
  },
  ongoingTaskTitle: {
    ...typography.small,
    color: colors.critical,
    marginBottom: 2,
  },
  ongoingTaskText: {
    ...typography.bodyBold,
    color: colors.text,
  },
  // D-Pad
  dpadContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  dpadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xl,
  },
  // Scoop
  scoopSection: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  // Slider
  sliderCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sliderLabel: {
    ...typography.bodyBold,
    color: colors.text,
  },
  sliderValue: {
    ...typography.h2,
    color: colors.accent,
  },
  sliderTrack: {
    height: 6,
    backgroundColor: colors.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  sliderFill: {
    height: 6,
    backgroundColor: colors.accent,
    borderRadius: 3,
  },
  sliderButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.xl,
  },
});

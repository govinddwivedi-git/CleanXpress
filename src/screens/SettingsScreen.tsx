import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows, AppColors } from '../theme';
import { useApp } from '../context/AppContext';
import { useAppTheme } from '../context/ThemeContext';
import ControlButton from '../components/ControlButton';

const ACCENT_OPTIONS = ['#00E5A0', '#00B4D8', '#A78BFA', '#F472B6', '#FBBF24'];

export default function SettingsScreen() {
  const { settings, updateSettings, toggleAutoDock, updateBatteryThreshold, accentColor, accentDim } = useApp();
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Settings</Text>

        {/* ── Robot Connection ────────────────────────── */}
        <Text style={styles.sectionTitle}>ROBOT CONNECTION</Text>
        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.label}>Robot Name</Text>
            <TextInput
              style={styles.input}
              value={settings.robotName}
              onChangeText={(v) => updateSettings({ robotName: v })}
              placeholderTextColor={colors.textMuted}
              selectionColor={accentColor}
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.field}>
            <Text style={styles.label}>API Endpoint</Text>
            <TextInput
              style={styles.input}
              value={settings.apiEndpoint}
              onChangeText={(v) => updateSettings({ apiEndpoint: v })}
              placeholder="192.168.1.100:8080"
              placeholderTextColor={colors.textMuted}
              selectionColor={accentColor}
              autoCapitalize="none"
            />
          </View>
        </View>

        {/* ── Notifications ──────────────────────────── */}
        <Text style={styles.sectionTitle}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="notifications-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.label}>Push Notifications</Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={(v) =>
                updateSettings({ notificationsEnabled: v })
              }
              trackColor={{
                false: colors.surfaceBorder,
                true: accentColor + '50',
              }}
              thumbColor={
                settings.notificationsEnabled ? accentColor : colors.textSecondary
              }
            />
          </View>
        </View>

        {/* ── Appearance ─────────────────────────────── */}
        <Text style={styles.sectionTitle}>APPEARANCE</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Accent Color</Text>
          <View style={styles.colorRow}>
            {ACCENT_OPTIONS.map((c) => (
              <TouchableOpacity
                key={c}
                style={[
                  styles.colorDot,
                  { backgroundColor: c },
                  settings.accentColor === c && styles.colorDotActive,
                ]}
                onPress={() => updateSettings({ accentColor: c })}
                activeOpacity={0.7}
              />
            ))}
          </View>
          <View style={styles.separator} />
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="moon-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.label}>Dark Theme</Text>
            </View>
            <Switch
              value={settings.themeMode === 'dark' || !settings.themeMode}
              onValueChange={(v) =>
                updateSettings({ themeMode: v ? 'dark' : 'light' })
              }
              trackColor={{
                false: colors.surfaceBorder,
                true: accentColor + '50',
              }}
              thumbColor={
                (settings.themeMode === 'dark' || !settings.themeMode) ? accentColor : colors.textSecondary
              }
            />
          </View>
        </View>

        {/* ── Docking Settings ────────────────────────── */}
        <Text style={styles.sectionTitle}>DOCKING SETTINGS</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="home-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.label}>Auto Dock on Low Battery</Text>
            </View>
            <Switch
              value={settings.autoDockEnabled}
              onValueChange={toggleAutoDock}
              trackColor={{
                false: colors.surfaceBorder,
                true: accentColor + '50',
              }}
              thumbColor={
                settings.autoDockEnabled ? accentColor : colors.textSecondary
              }
            />
          </View>
          <View style={styles.separator} />
          <View style={styles.field}>
            <Text style={styles.label}>Battery Threshold ({settings.batteryThreshold}%)</Text>
            <Text style={styles.descriptionText}>
              Robot will automatically return to charging station when battery drops below {settings.batteryThreshold}%.
            </Text>
            <View style={styles.thresholdControls}>
              <ControlButton
                icon="remove"
                size="sm"
                variant="default"
                disabled={settings.batteryThreshold <= 5}
                onPress={() => updateBatteryThreshold(settings.batteryThreshold - 5)}
              />
              <View style={styles.thresholdValueContainer}>
                <Text style={[styles.thresholdValue, { color: accentColor }]}>{settings.batteryThreshold}%</Text>
              </View>
              <ControlButton
                icon="add"
                size="sm"
                variant="default"
                disabled={settings.batteryThreshold >= 50}
                onPress={() => updateBatteryThreshold(settings.batteryThreshold + 5)}
              />
            </View>
          </View>
        </View>

        {/* ── Mode (Future) ──────────────────────────── */}
        <Text style={styles.sectionTitle}>OPERATION MODE</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchLabel}>
              <Ionicons name="swap-horizontal-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.label}>Auto / Manual Toggle</Text>
            </View>
            <View style={styles.comingSoon}>
              <Text style={styles.comingSoonText}>Coming Soon</Text>
            </View>
          </View>
        </View>

        {/* ── About ──────────────────────────────────── */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>CleanXpress</Text>
          <Text style={styles.footerVersion}>Version 1.0.0 · Build 1</Text>
          <Text style={styles.footerCopy}>
            Autonomous Indoor Trash Collection
          </Text>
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
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.small,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  field: {
    marginBottom: spacing.xs,
  },
  label: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    color: colors.text,
    ...typography.body,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
  },
  separator: {
    height: 1,
    backgroundColor: colors.surfaceBorder,
    marginVertical: spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  activePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.accentDim,
    borderRadius: borderRadius.full,
  },
  activeText: {
    ...typography.caption,
    color: colors.accent,
  },
  comingSoon: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceLight,
    borderRadius: borderRadius.full,
  },
  comingSoonText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  descriptionText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  thresholdControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  thresholdValueContainer: {
    width: 60,
    alignItems: 'center',
  },
  thresholdValue: {
    ...typography.h2,
  },
  // Colors
  colorRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.transparent,
  },
  colorDotActive: {
    borderColor: colors.text,
    borderWidth: 3,
  },
  // Footer
  footer: {
    alignItems: 'center',
    paddingTop: spacing.xxl,
    paddingBottom: spacing.lg,
  },
  footerLogo: {
    ...typography.h2,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  footerVersion: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: 4,
  },
  footerCopy: {
    ...typography.caption,
    color: colors.textMuted,
  },
});

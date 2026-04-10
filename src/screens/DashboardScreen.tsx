import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { spacing, borderRadius, typography, shadows, stateColors, AppColors } from '../theme';
import { useApp } from '../context/AppContext';
import { useAppTheme } from '../context/ThemeContext';
import StateBadge from '../components/StateBadge';
import MetricCard from '../components/MetricCard';
import StatusCard from '../components/StatusCard';
import SectionHeader from '../components/SectionHeader';
import AlertItem from '../components/AlertItem';
import ControlButton from '../components/ControlButton';
import DockingStatusCard from '../components/DockingStatusCard';

export default function DashboardScreen() {
  const {
    telemetry,
    alerts,
    settings,
    sendCommand,
    isCommandLoading,
    markAlertRead,
    deleteAlert,
    accentColor,
  } = useApp();
  const { colors } = useAppTheme();
  const styles = React.useMemo(() => getStyles(colors), [colors]);
  const navigation = useNavigation<any>();

  const batteryWarning = telemetry.batteryPercent < 20;
  const binWarning = telemetry.binFullnessPercent > 85;
  const recentAlerts = alerts.slice(0, 3);
  
  const isTaskOngoing = 
    telemetry.state === 'searching' || 
    telemetry.state === 'disposing' || 
    telemetry.state === 'collecting' || 
    telemetry.isDocking || 
    telemetry.isCharging;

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
        {/* ── Hero Card ─────────────────────────────── */}
        <View style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.heroInfo}>
              <Text style={styles.heroTitle}>{settings.robotName}</Text>
              <Text style={styles.heroSubtitle}>Autonomous Trash Collector</Text>
            </View>
            <View
              style={[
                styles.heroIndicator,
                {
                  backgroundColor: telemetry.isConnected
                    ? accentColor + '20'
                    : colors.critical + '20',
                },
              ]}
            >
              <Ionicons
                name={telemetry.isConnected ? 'radio' : 'radio-outline'}
                size={20}
                color={telemetry.isConnected ? accentColor : colors.critical}
              />
            </View>
          </View>
          <StateBadge state={telemetry.state} large />
        </View>

        {/* ── Active Task Banner ─────────────────────── */}
        {isTaskOngoing && (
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

        {/* ── Telemetry Cards ───────────────────────── */}
        <SectionHeader title="Telemetry" accentColor={accentColor} />

        <MetricCard
          icon="battery-half-outline"
          label="Battery"
          value={`${Math.round(telemetry.batteryPercent)}%`}
          subtitle={`${telemetry.batteryVoltage.toFixed(1)} V`}
          progress={telemetry.batteryPercent}
          invertColor
          autoColor
          warning={batteryWarning}
          accentColor={accentColor}
          isCharging={telemetry.isCharging}
        />

        <View style={{ height: spacing.md }} />

        <MetricCard
          icon="trash-outline"
          label="Bin Fullness"
          value={`${Math.round(telemetry.binFullnessPercent)}%`}
          progress={telemetry.binFullnessPercent}
          autoColor
          warning={binWarning}
          accentColor={accentColor}
        />

        {/* ── Docking Status ──────────────────────── */}
        <View style={{ height: spacing.md }} />
        <SectionHeader 
          title="Docking System" 
          actionLabel={`Auto Dock: ${settings.autoDockEnabled ? 'ON' : 'OFF'}`} 
          accentColor={accentColor} 
        />
        <DockingStatusCard 
          status={telemetry.dockStatus} 
          batteryPercent={telemetry.batteryPercent} 
          accentColor={accentColor} 
        />

        {/* ── Connection Status ─────────────────────── */}
        <View style={{ height: spacing.md }} />
        <StatusCard
          isConnected={telemetry.isConnected}
          lastUpdated={telemetry.lastUpdated}
          accentColor={accentColor}
        />

        {/* ── Quick Actions ─────────────────────────── */}
        <SectionHeader title="Quick Actions" accentColor={accentColor} />
        <View style={styles.quickActions}>
          <ControlButton
            icon="search-outline"
            label="Search"
            variant="accent"
            size="sm"
            onPress={() => sendCommand('start_search')}
            disabled={!telemetry.isConnected}
            loading={isCommandLoading}
            accentOverride={accentColor}
          />
          <ControlButton
            icon="trash-bin-outline"
            label="Empty"
            variant="accent"
            size="sm"
            onPress={() => sendCommand('empty_bin')}
            disabled={!telemetry.isConnected}
            loading={isCommandLoading}
            accentOverride={accentColor}
          />
          <ControlButton
            icon="hand-left-outline"
            label="Collect"
            variant="accent"
            size="sm"
            onPress={() => sendCommand('collect')}
            disabled={!telemetry.isConnected}
            loading={isCommandLoading}
            accentOverride={accentColor}
          />
          <ControlButton
            icon="home-outline"
            label="Return"
            size="sm"
            onPress={() => sendCommand('return_home')}
            disabled={!telemetry.isConnected || telemetry.isDocking || telemetry.isCharging}
            loading={isCommandLoading}
            accentOverride={accentColor}
          />
        </View>

        {/* ── Recent Alerts ─────────────────────────── */}
        <SectionHeader
          title="Recent Alerts"
          actionLabel="View All"
          onAction={() => navigation.navigate('Alerts')}
          accentColor={accentColor}
        />
        {recentAlerts.length === 0 ? (
          <View style={styles.emptyAlerts}>
            <Ionicons name="checkmark-circle-outline" size={28} color={colors.textMuted} />
            <Text style={styles.emptyText}>No recent alerts</Text>
          </View>
        ) : (
          recentAlerts.map((a) => (
            <AlertItem
              key={a.id}
              alert={a}
              onPress={() => markAlertRead(a.id)}
              onDelete={() => deleteAlert(a.id)}
            />
          ))
        )}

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
  // Hero
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.surfaceBorder,
    ...shadows.card,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  heroInfo: {},
  heroTitle: {
    ...typography.h1,
    color: colors.text,
  },
  heroSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 4,
  },
  heroIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Quick
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  // Empty
  emptyAlerts: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm,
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
});

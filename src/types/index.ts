/**
 * Core data models for CleanXpress telemetry and alerts.
 * Designed to mirror a real robot API response shape.
 */

export type RobotState =
  | 'idle'
  | 'searching'
  | 'detecting'
  | 'approaching'
  | 'collecting'
  | 'disposing'
  | 'charging';

export interface RobotTelemetry {
  batteryPercent: number;
  batteryVoltage: number;
  binFullnessPercent: number;
  state: RobotState;
  isConnected: boolean;
  lastUpdated: string;
  robotMode: 'auto' | 'manual';
  isDocking: boolean;
  isCharging: boolean;
  dockStatus: 'idle' | 'navigating' | 'aligning' | 'charging' | 'error';
}

export interface Alert {
  id: string;
  type: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export type RobotCommand =
  | 'forward'
  | 'backward'
  | 'left'
  | 'right'
  | 'stop'
  | 'collect'
  | 'start_search'
  | 'return_home'
  | 'empty_bin';

export interface AppSettings {
  robotName: string;
  apiEndpoint: string;
  notificationsEnabled: boolean;
  accentColor: string;
  autoDockEnabled: boolean;
  batteryThreshold: number;
  themeMode: 'light' | 'dark';
}

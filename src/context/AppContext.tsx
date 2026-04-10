/**
 * Global application state — telemetry, alerts, settings.
 *
 * Uses React Context + useReducer. The provider polls the
 * mock service on a 2-second interval to simulate live data.
 */

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import { RobotTelemetry, Alert, RobotCommand, AppSettings } from '../types';
import * as api from '../services/mockService';

// ---------------------------------------------------------------------------
// State shape
// ---------------------------------------------------------------------------

interface AppState {
  telemetry: RobotTelemetry;
  alerts: Alert[];
  settings: AppSettings;
  isCommandLoading: boolean;
}

const initialTelemetry: RobotTelemetry = {
  batteryPercent: 87,
  batteryVoltage: 12.4,
  binFullnessPercent: 23,
  state: 'idle',
  isConnected: true,
  lastUpdated: new Date().toISOString(),
  robotMode: 'auto',
  isDocking: false,
  isCharging: false,
  dockStatus: 'idle',
};

const initialSettings: AppSettings = {
  robotName: 'CleanXpress',
  apiEndpoint: '192.168.1.100:8080',
  notificationsEnabled: true,
  accentColor: '#00E5A0',
  autoDockEnabled: true,
  batteryThreshold: 15,
  themeMode: 'dark',
};

const initialState: AppState = {
  telemetry: initialTelemetry,
  alerts: [],
  settings: initialSettings,
  isCommandLoading: false,
};

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

type Action =
  | { type: 'SET_TELEMETRY'; payload: RobotTelemetry }
  | { type: 'SET_ALERTS'; payload: Alert[] }
  | { type: 'SET_COMMAND_LOADING'; payload: boolean }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<AppSettings> };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_TELEMETRY':
      return { ...state, telemetry: action.payload };
    case 'SET_ALERTS':
      return { ...state, alerts: action.payload };
    case 'SET_COMMAND_LOADING':
      return { ...state, isCommandLoading: action.payload };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface AppContextValue extends AppState {
  sendCommand: (cmd: RobotCommand) => Promise<void>;
  markAlertRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  clearAlerts: () => Promise<void>;
  deleteAlert: (id: string) => Promise<void>;
  updateSettings: (patch: Partial<AppSettings>) => void;
  toggleAutoDock: () => void;
  updateBatteryThreshold: (val: number) => void;
  unreadCount: number;
  accentColor: string;
  accentDim: string;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  // Poll telemetry every 2 seconds
  const refresh = useCallback(async () => {
    api.tickTelemetry();
    const [telemetry, alerts] = await Promise.all([
      api.getTelemetry(),
      api.getAlerts(),
    ]);

    // Check Auto-dock logic
    if (
      state.settings.autoDockEnabled &&
      telemetry.batteryPercent < state.settings.batteryThreshold &&
      !telemetry.isDocking &&
      !telemetry.isCharging
    ) {
      await api.sendControlCommand('return_home');
      // re-fetch after triggering
      const [newTele, newAlerts] = await Promise.all([
        api.getTelemetry(),
        api.getAlerts(),
      ]);
      dispatch({ type: 'SET_TELEMETRY', payload: newTele });
      dispatch({ type: 'SET_ALERTS', payload: newAlerts });
      return;
    }

    dispatch({ type: 'SET_TELEMETRY', payload: telemetry });
    dispatch({ type: 'SET_ALERTS', payload: alerts });
  }, [state.settings.autoDockEnabled, state.settings.batteryThreshold]);

  useEffect(() => {
    refresh(); // initial load
    intervalRef.current = setInterval(refresh, 2000);
    return () => clearInterval(intervalRef.current);
  }, [refresh]);

  // Commands
  const sendCommand = useCallback(async (cmd: RobotCommand) => {
    dispatch({ type: 'SET_COMMAND_LOADING', payload: true });
    try {
      await api.sendControlCommand(cmd);
      await refresh();
    } finally {
      dispatch({ type: 'SET_COMMAND_LOADING', payload: false });
    }
  }, [refresh]);

  // Alert actions
  const markAlertRead = useCallback(async (id: string) => {
    await api.markAlertRead(id);
    const alerts = await api.getAlerts();
    dispatch({ type: 'SET_ALERTS', payload: alerts });
  }, []);

  const markAllRead = useCallback(async () => {
    await api.markAllAlertsRead();
    const alerts = await api.getAlerts();
    dispatch({ type: 'SET_ALERTS', payload: alerts });
  }, []);

  const clearAllAlerts = useCallback(async () => {
    await api.clearAllAlerts();
    dispatch({ type: 'SET_ALERTS', payload: [] });
  }, []);

  const deleteAlert = useCallback(async (id: string) => {
    await api.deleteAlert(id);
    const alerts = await api.getAlerts();
    dispatch({ type: 'SET_ALERTS', payload: alerts });
  }, []);

  // Settings
  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: patch });
  }, []);

  const toggleAutoDock = useCallback(() => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: { autoDockEnabled: !state.settings.autoDockEnabled },
    });
  }, [state.settings.autoDockEnabled]);

  const updateBatteryThreshold = useCallback((val: number) => {
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: { batteryThreshold: val },
    });
  }, []);

  const unreadCount = state.alerts.filter((a) => !a.read).length;
  const accentColor = state.settings.accentColor || '#00E5A0';
  const accentDim = accentColor + '26'; // ~15% opacity

  return (
    <AppContext.Provider
      value={{
        ...state,
        sendCommand,
        markAlertRead,
        markAllRead,
        clearAlerts: clearAllAlerts,
        deleteAlert,
        updateSettings,
        toggleAutoDock,
        updateBatteryThreshold,
        unreadCount,
        accentColor,
        accentDim,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

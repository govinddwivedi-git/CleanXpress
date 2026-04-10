/**
 * Mock service layer for CleanXpress.
 *
 * Simulates robot telemetry updates and command handling.
 * Swap this module with a real REST/WebSocket client to
 * connect to a Raspberry Pi or robot controller.
 */

import { RobotTelemetry, Alert, RobotCommand, RobotState } from '../types';

// ---------------------------------------------------------------------------
// Internal mock state
// ---------------------------------------------------------------------------

let _telemetry: RobotTelemetry = {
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

let _alerts: Alert[] = [
  {
    id: '1',
    type: 'info',
    title: 'System Boot',
    message: 'CleanXpress initialized successfully.',
    timestamp: new Date(Date.now() - 300_000).toISOString(),
    read: true,
  },
  {
    id: '2',
    type: 'info',
    title: 'Calibration Done',
    message: 'Sensors calibrated. Robot is ready.',
    timestamp: new Date(Date.now() - 120_000).toISOString(),
    read: false,
  },
];

let _alertIdCounter = 3;

// ---------------------------------------------------------------------------
// Alert helpers
// ---------------------------------------------------------------------------

function pushAlert(type: Alert['type'], title: string, message: string) {
  _alerts.unshift({
    id: String(_alertIdCounter++),
    type,
    title,
    message,
    timestamp: new Date().toISOString(),
    read: false,
  });

  // Keep only last 50 alerts
  if (_alerts.length > 50) _alerts = _alerts.slice(0, 50);
}

// ---------------------------------------------------------------------------
// Docking Simulation
// ---------------------------------------------------------------------------

let dockingTimeout: ReturnType<typeof setTimeout> | null = null;
let aligningTimeout: ReturnType<typeof setTimeout> | null = null;

function cancelDocking() {
  _telemetry.isDocking = false;
  _telemetry.isCharging = false;
  _telemetry.dockStatus = 'idle';
  if (_telemetry.state === 'charging') {
    _telemetry.state = 'idle';
  }
  if (dockingTimeout) clearTimeout(dockingTimeout);
  if (aligningTimeout) clearTimeout(aligningTimeout);
}

export function startDockingSequence() {
  if (_telemetry.isDocking || _telemetry.isCharging) return;

  _telemetry.state = 'charging';
  _telemetry.isDocking = true;
  _telemetry.dockStatus = 'navigating';

  pushAlert('info', 'Docking in progress', 'Returning to charging station.');

  if (dockingTimeout) clearTimeout(dockingTimeout);
  if (aligningTimeout) clearTimeout(aligningTimeout);

  dockingTimeout = setTimeout(() => {
    if (!_telemetry.isDocking) return;
    _telemetry.dockStatus = 'aligning';
    
    aligningTimeout = setTimeout(() => {
      if (!_telemetry.isDocking) return;
      _telemetry.dockStatus = 'charging';
      _telemetry.isCharging = true;
      _telemetry.isDocking = false;
      pushAlert('info', 'Charging started', 'Robot successfully docked and is charging.');
    }, 2000);
  }, 3000);
}

// ---------------------------------------------------------------------------
// State transition map (command → resulting state)
// ---------------------------------------------------------------------------

const commandStateMap: Partial<Record<RobotCommand, RobotState>> = {
  forward: 'searching',
  backward: 'searching',
  left: 'searching',
  right: 'searching',
  stop: 'idle',
  collect: 'collecting',
  start_search: 'searching',
  return_home: 'disposing',
  empty_bin: 'disposing',
};

// ---------------------------------------------------------------------------
// Simulated telemetry tick — call this every ~2 seconds
// ---------------------------------------------------------------------------

export function tickTelemetry(): void {
  // Battery drains slowly if not charging
  if (!_telemetry.isCharging && _telemetry.batteryPercent > 0) {
    _telemetry.batteryPercent = Math.max(
      0,
      _telemetry.batteryPercent - (Math.random() * 0.3 + 0.1)
    );
    _telemetry.batteryVoltage = 10.5 + (_telemetry.batteryPercent / 100) * 2.1;
    
    if (_telemetry.batteryPercent === 0 && _telemetry.isDocking) {
       cancelDocking();
       pushAlert('critical', 'Battery Depleted', 'Robot ran out of battery before reaching dock.');
    }
  }

  // Charge when in charging phase
  if (_telemetry.isCharging && _telemetry.dockStatus === 'charging') {
    _telemetry.batteryPercent = Math.min(100, _telemetry.batteryPercent + 1.0);
    _telemetry.batteryVoltage = 10.5 + (_telemetry.batteryPercent / 100) * 2.1;
    
    if (_telemetry.batteryPercent >= 100) {
      cancelDocking();
      pushAlert('info', 'Charging Complete', 'Battery is fully charged. Robot ready.');
    }
  }

  // Bin fills during collecting
  if (_telemetry.state === 'collecting') {
    _telemetry.binFullnessPercent = Math.min(
      100,
      _telemetry.binFullnessPercent + (Math.random() * 3 + 1)
    );
  }

  // Bin empties during disposing
  if (_telemetry.state === 'disposing') {
    _telemetry.binFullnessPercent = Math.max(
      0,
      _telemetry.binFullnessPercent - 5
    );
    if (_telemetry.binFullnessPercent <= 0) {
      _telemetry.state = 'idle';
      pushAlert('info', 'Bin Emptied', 'Trash bin has been emptied successfully.');
    }
  }

  // Threshold alerts
  if (_telemetry.batteryPercent < 20 && _telemetry.batteryPercent > 19.5) {
    pushAlert('warning', 'Low Battery', `Battery is at ${Math.round(_telemetry.batteryPercent)}%. Consider charging soon.`);
  }
  if (_telemetry.batteryPercent < 10 && _telemetry.batteryPercent > 9.5) {
    pushAlert('critical', 'Critical Battery', `Battery is at ${Math.round(_telemetry.batteryPercent)}%! Charging required immediately.`);
  }
  if (_telemetry.binFullnessPercent > 90 && _telemetry.binFullnessPercent < 92) {
    pushAlert('warning', 'Bin Almost Full', `Bin is ${Math.round(_telemetry.binFullnessPercent)}% full. Dispose soon.`);
  }
  if (_telemetry.binFullnessPercent >= 100) {
    pushAlert('critical', 'Bin Full', 'Trash bin is completely full. Collecting paused.');
    _telemetry.state = 'idle';
  }

  _telemetry.lastUpdated = new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Public API — mirrors a real backend service contract
// ---------------------------------------------------------------------------

/** Returns current robot telemetry snapshot. */
export async function getTelemetry(): Promise<RobotTelemetry> {
  // Simulate network latency
  await delay(80);
  return { ..._telemetry };
}

/** Send a manual command to the robot. */
export async function sendControlCommand(
  command: RobotCommand
): Promise<{ success: boolean; newState: RobotState }> {
  await delay(250);

  if (command === 'return_home') {
    startDockingSequence();
    _telemetry.lastUpdated = new Date().toISOString();
    return { success: true, newState: 'charging' };
  }

  if (_telemetry.isDocking || _telemetry.isCharging) {
    if (command === 'stop') {
      cancelDocking();
      pushAlert('info', 'Docking Cancelled', 'Robot stopped by manual command during docking.');
      _telemetry.lastUpdated = new Date().toISOString();
      return { success: true, newState: 'idle' };
    }
    // Block other commands
    return { success: false, newState: _telemetry.state };
  }

  const newState = commandStateMap[command] ?? _telemetry.state;
  _telemetry.state = newState;
  _telemetry.robotMode = 'manual';
  _telemetry.lastUpdated = new Date().toISOString();

  if (command === 'stop') {
    pushAlert('info', 'Emergency Stop', 'Robot stopped by manual command.');
  }

  if (command === 'empty_bin') {
    pushAlert('info', 'Emptying Bin', 'Bin emptying process has started.');
  }

  return { success: true, newState };
}

/** Get all alerts. */
export async function getAlerts(): Promise<Alert[]> {
  await delay(50);
  return [..._alerts];
}

/** Mark a single alert as read. */
export async function markAlertRead(id: string): Promise<void> {
  const alert = _alerts.find((a) => a.id === id);
  if (alert) alert.read = true;
}

/** Mark all alerts as read. */
export async function markAllAlertsRead(): Promise<void> {
  await delay(200);
  _alerts.forEach((a) => {
    a.read = true;
  });
}

export async function clearAllAlerts(): Promise<void> {
  await delay(200);
  _alerts = [];
}

export async function deleteAlert(id: string): Promise<void> {
  await delay(200);
  _alerts = _alerts.filter((a) => a.id !== id);
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

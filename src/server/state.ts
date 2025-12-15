import { existsSync, readFileSync, writeFileSync } from 'fs';
import { resolve } from 'path';

import { config } from './config.js';
import { logger } from './logger.js';

interface DeviceState {
  albumAssetsChecksum: string | null;
  lastAssetId: string | null;
  batteryHistory: Array<{ timestamp: number; voltage: number }> | null;
}

class State {
  private filePath: string;
  private saveTimeout: NodeJS.Timeout | null = null;

  private _deviceStates: Record<string, DeviceState> = {};

  public get deviceStates() {
    return this._deviceStates;
  }

  constructor(filePath: string) {
    this.filePath = filePath;
    this.load();
  }

  private load() {
    if (!existsSync(this.filePath)) {
      this.saveSync();
      return;
    }

    try {
      const json = JSON.parse(readFileSync(this.filePath, 'utf8'));

      if (typeof json.deviceStates === 'object') {
        this._deviceStates = json.deviceStates;
      }
    } catch (err) {
      logger.error('Failed to load state file:', err);
    }
  }

  private scheduleSave() {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => this.saveSync(), 100);
  }

  private saveSync() {
    const data = {
      deviceStates: this.deviceStates,
    };

    try {
      writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (err) {
      logger.error('Failed to save state:', err);
    }
  }

  /** Get or initialize device state */
  getDeviceState(deviceId: string): DeviceState {
    if (!this.deviceStates[deviceId]) {
      this.deviceStates[deviceId] = {
        albumAssetsChecksum: null,
        lastAssetId: null,
        batteryHistory: [],
      };

      this.scheduleSave();
    }

    return this.deviceStates[deviceId];
  }

  updateDeviceState(deviceId: string, newState: Partial<DeviceState>) {
    const current = this.getDeviceState(deviceId);
    this.deviceStates[deviceId] = { ...current, ...newState };
    this.scheduleSave();
  }
}

export const state = new State(resolve(process.cwd(), config.APP_STATE_PATH));

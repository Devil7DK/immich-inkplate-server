import { existsSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

import { config } from "./config.js";

interface DeviceState {
  albumAssetsChecksum: string | null;
  lastAssetId: string | null;
}

class State {
  private filePath: string;
  private saveTimeout: NodeJS.Timeout | null = null;

  private _authorizedDevices: string[] = [];
  private _deviceStates: Record<string, DeviceState> = {};

  public get authorizedDevices() {
    return this._authorizedDevices;
  }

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
      const json = JSON.parse(readFileSync(this.filePath, "utf8"));

      if (Array.isArray(json.authorizedDevices)) {
        this._authorizedDevices = json.authorizedDevices;
      }

      if (typeof json.deviceStates === "object") {
        this._deviceStates = json.deviceStates;
      }
    } catch (err) {
      console.error("Failed to load state file:", err);
    }
  }

  private scheduleSave() {
    if (this.saveTimeout) clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => this.saveSync(), 100);
  }

  private saveSync() {
    const data = {
      authorizedDevices: this.authorizedDevices,
      deviceStates: this.deviceStates,
    };

    try {
      writeFileSync(this.filePath, JSON.stringify(data, null, 2));
    } catch (err) {
      console.error("Failed to save state:", err);
    }
  }

  /** Get or initialize device state */
  getDeviceState(deviceId: string): DeviceState {
    if (!this.deviceStates[deviceId]) {
      this.deviceStates[deviceId] = {
        albumAssetsChecksum: null,
        lastAssetId: null,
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

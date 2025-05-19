/**
 * Device identification and authorization utilities
 */

// Local storage keys
const DEVICE_ID_KEY = 'backup_device_id';
const AUTHORIZED_DEVICES_KEY = 'backup_authorized_devices';

/**
 * Generate a unique device identifier based on browser and system information
 */
export function generateDeviceId(): string {
  const nav = window.navigator;
  const screen = window.screen;
  
  // Collect various device characteristics - remove deviceMemory as it's not standard
  const info = [
    nav.userAgent,
    nav.language,
    new Date().getTimezoneOffset(),
    screen.colorDepth,
    screen.width + 'x' + screen.height,
    nav.hardwareConcurrency
  ].filter(Boolean).join('|');
  
  // Generate a hash from the info
  let hash = 0;
  for (let i = 0; i < info.length; i++) {
    const char = info.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  
  // Convert to hex string with timestamp for uniqueness
  const timestamp = Date.now().toString(16);
  return Math.abs(hash).toString(16) + '-' + timestamp;
}

/**
 * Get the current device ID, creating one if it doesn't exist
 */
export function getDeviceId(): string {
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  
  if (!deviceId) {
    deviceId = generateDeviceId();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  
  return deviceId;
}

/**
 * Get list of authorized devices
 */
export function getAuthorizedDevices(): string[] {
  const devices = localStorage.getItem(AUTHORIZED_DEVICES_KEY);
  return devices ? JSON.parse(devices) : [];
}

/**
 * Save authorized devices list
 */
export function saveAuthorizedDevices(devices: string[]): void {
  localStorage.setItem(AUTHORIZED_DEVICES_KEY, JSON.stringify(devices));
}

/**
 * Check if the current device is authorized for backup operations
 */
export function isDeviceAuthorized(): boolean {
  const deviceId = getDeviceId();
  const authorizedDevices = getAuthorizedDevices();
  
  // If no devices are authorized yet, this device becomes the first authorized one
  if (authorizedDevices.length === 0) {
    authorizeDevice(deviceId);
    return true;
  }
  
  return authorizedDevices.includes(deviceId);
}

/**
 * Authorize a device for backup operations
 */
export function authorizeDevice(deviceId: string = getDeviceId()): void {
  const authorizedDevices = getAuthorizedDevices();
  
  if (!authorizedDevices.includes(deviceId)) {
    authorizedDevices.push(deviceId);
    saveAuthorizedDevices(authorizedDevices);
  }
}

/**
 * Revoke authorization for a device
 */
export function revokeDeviceAuthorization(deviceId: string): void {
  const authorizedDevices = getAuthorizedDevices();
  const updatedDevices = authorizedDevices.filter(id => id !== deviceId);
  saveAuthorizedDevices(updatedDevices);
}

/**
 * Get a friendly name for a device from its ID
 */
export function getDeviceFriendlyName(deviceId: string): string {
  // Extract timestamp from device ID
  const timestamp = deviceId.split('-')[1];
  if (timestamp) {
    try {
      // Convert hex timestamp back to date
      const date = new Date(parseInt(timestamp, 16));
      return `Dispositivo registrado em ${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
    } catch (e) {
      // Fallback
      return `Dispositivo ${deviceId.substring(0, 6)}`;
    }
  }
  return `Dispositivo ${deviceId.substring(0, 6)}`;
}

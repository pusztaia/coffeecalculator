// BOOKOO Mini protocol: https://github.com/BooKooCode/OpenSource/blob/main/bookoo_mini_scale/protocols.md
const SERVICE = 0x0ffe;
const WEIGHT_CHAR = 0xff11;
const COMMAND_CHAR = 0xff12;
const TARE = new Uint8Array([0x03, 0x0a, 0x01, 0x00, 0x00, 0x08]);

interface Characteristic extends EventTarget {
  value?: DataView;
  startNotifications(): Promise<unknown>;
  writeValue(data: Uint8Array): Promise<void>;
}

interface Device extends EventTarget {
  gatt: {
    connect(): Promise<{
      getPrimaryService(id: number): Promise<{ getCharacteristic(id: number): Promise<Characteristic> }>;
    }>;
    disconnect(): void;
  };
}

interface Bluetooth {
  requestDevice(options: object): Promise<Device>;
}

const bluetooth = () => (globalThis.navigator as { bluetooth?: Bluetooth } | undefined)?.bluetooth;

export const scaleSupported = () => !!bluetooth();

export function parseWeight(data: DataView): number | null {
  if (data.byteLength !== 20 || data.getUint8(0) !== 0x03 || data.getUint8(1) !== 0x0b) return null;
  let sum = 0;
  for (let i = 0; i < 19; i++) sum ^= data.getUint8(i);
  if (sum !== data.getUint8(19)) return null;
  const grams = ((data.getUint8(7) << 16) | data.getUint16(8)) / 100;
  // The protocol doc does not list the sign values; '-' (0x2D) is assumed.
  return data.getUint8(6) === 0x2d ? -grams : grams;
}

// Module state, so the connection survives closing the timer.
let weight: number | null = null;
let command: Characteristic | null = null;
const listeners = new Set<() => void>();

const publish = (value: number | null) => {
  weight = value;
  listeners.forEach((l) => l());
};

export const getScaleWeight = () => weight;

export function subscribeScale(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function connectScale() {
  const device = await bluetooth()!.requestDevice({
    filters: [{ namePrefix: 'BOOKOO' }, { services: [SERVICE] }],
    optionalServices: [SERVICE],
  });
  device.addEventListener('gattserverdisconnected', () => {
    command = null;
    publish(null);
  });
  try {
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(SERVICE);
    const notify = await service.getCharacteristic(WEIGHT_CHAR);
    notify.addEventListener('characteristicvaluechanged', () => {
      const grams = notify.value ? parseWeight(notify.value) : null;
      if (grams !== null) publish(grams);
    });
    await notify.startNotifications();
    command = await service.getCharacteristic(COMMAND_CHAR);
    publish(weight ?? 0);
  } catch (error) {
    device.gatt.disconnect();
    throw error;
  }
}

export function tareScale() {
  command?.writeValue(TARE).catch(() => {});
}

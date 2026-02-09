import { makeAutoObservable, runInAction } from 'mobx';
import { type Device, getDevices } from '@/api/device';
import { type Plan } from '@/api/plan';

export const MAX_SITE_WIDTH = 100;
export const ROW_DEPTH = 10;

// color mapping for each device type
const DEVICE_COLORS: Record<string, string> = {
  megapack_xl: '#3B82F6', // blue
  megapack_2: '#10B981', // green
  megapack: '#8B5CF6', // purple
  powerpack: '#F59E0B', // amber
  transformer: '#6B7280', // gray
};

export const BATTERY_KEYS = ['megapack_xl', 'megapack_2', 'megapack', 'powerpack'] as const;

export type BatteryKey = 'megapack_xl' | 'megapack_2' | 'megapack' | 'powerpack';

export interface LayoutDevice {
  deviceId: string;
  name: string;
  width: number;
  depth: number;
  color: string;
}

export interface LayoutRow {
  devices: LayoutDevice[];
  totalWidth: number;
}

class SiteConfigureStore {
  devices: Device[] = [];
  loading: boolean = false;

  counts: Record<BatteryKey, number> = {
    megapack_xl: 0,
    megapack_2: 0,
    megapack: 0,
    powerpack: 0,
  };

  currentPlanId: number | null = null;
  currentPlanName: string = '';

  constructor() {
    makeAutoObservable(this);
  }

  async fetchDevices() {
    if (this.devices.length > 0) {
      return;
    }

    runInAction(() => {
      this.loading = true;
    });

    try {
      const res = await getDevices();
      if (res.status === 0 && res.data) {
        runInAction(() => {
          this.devices = res.data;
        });
      }
    } catch (error) {
      console.error('Failed to fetch devices:', error);
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  get batteryDevices(): Device[] {
    return this.devices.filter((d) => d.device_id !== 'transformer');
  }

  get transformerDevice(): Device | undefined {
    return this.devices.find((d) => d.device_id === 'transformer');
  }

  get totalBatteries(): number {
    return BATTERY_KEYS.reduce((sum, key) => sum + this.counts[key], 0);
  }

  // formula: ceil(totalBatteries / 2)
  get transformers(): number {
    if (this.totalBatteries === 0) {
      return 0;
    }
    return Math.ceil(this.totalBatteries / 2);
  }

  get totalCost(): number {
    const costMap = this.buildCostMap();
    let cost = BATTERY_KEYS.reduce((sum, key) => sum + this.counts[key] * (costMap[key] ?? 0), 0);
    cost += this.transformers * (costMap['transformer'] ?? 0);
    return cost;
  }

  get totalEnergy(): number {
    const energyMap = this.buildEnergyMap();
    let energy = BATTERY_KEYS.reduce((sum, key) => sum + this.counts[key] * (energyMap[key] ?? 0), 0);
    energy += this.transformers * (energyMap['transformer'] ?? 0);
    return energy;
  }

  get totalArea(): number {
    const areaMap = this.buildAreaMap();
    let area = BATTERY_KEYS.reduce((sum, key) => sum + this.counts[key] * (areaMap[key] ?? 0), 0);
    area += this.transformers * (areaMap['transformer'] ?? 0);
    return area;
  }

  get hasDevices(): boolean {
    return this.totalBatteries > 0;
  }

  get siteLayout(): LayoutRow[] {
    const allDevices: LayoutDevice[] = [];
    const deviceMap = this.buildDeviceMap();

    // add batteries
    for (const key of BATTERY_KEYS) {
      const device = deviceMap[key];
      if (!device) {
        continue;
      }
      for (let i = 0; i < this.counts[key]; i++) {
        allDevices.push({
          deviceId: key,
          name: device.device_name,
          width: device.width,
          depth: device.depth,
          color: DEVICE_COLORS[key],
        });
      }
    }

    // add transformers
    const transformer = deviceMap['transformer'];
    if (transformer) {
      for (let i = 0; i < this.transformers; i++) {
        allDevices.push({
          deviceId: 'transformer',
          name: transformer.device_name,
          width: transformer.width,
          depth: transformer.depth,
          color: DEVICE_COLORS['transformer'],
        });
      }
    }

    // sort by width descending for better row packing
    allDevices.sort((a, b) => b.width - a.width);

    //for each device, find the row with the least, remaining space that can still fit it, minimizing the wasted gaps.
    const rows: LayoutRow[] = [];

    for (const device of allDevices) {
      let bestIndex = -1;
      let bestRemaining = MAX_SITE_WIDTH + 1; // a value that is larger than MAX_SITE_WIDTH

      // iterate all rows to find the row with the least remaining space
      for (let i = 0; i < rows.length; i++) {
        const remaining = MAX_SITE_WIDTH - rows[i].totalWidth;
        if (device.width <= remaining && remaining < bestRemaining) {
          bestIndex = i;
          bestRemaining = remaining;
        }
      }

      if (bestIndex !== -1) {
        // it found a row that can fit the device, add it to the row
        rows[bestIndex].devices.push(device);
        rows[bestIndex].totalWidth += device.width;
      } else {
        // no row can fit it, open a new row
        rows.push({ devices: [device], totalWidth: device.width });
      }
    }

    return rows;
  }

  // formula: siteWidth x siteDepth
  get siteSize(): { siteWidth: number; siteDepth: number } {
    const rows = this.siteLayout;
    if (rows.length === 0) {
      return { siteWidth: 0, siteDepth: 0 };
    }
    const siteWidth = Math.max(...rows.map((r) => r.totalWidth));
    const siteDepth = rows.length * ROW_DEPTH; // each row is 10ft deep (all devices are 10ft depth)
    return { siteWidth, siteDepth };
  }

  increment(deviceId: BatteryKey) {
    this.counts[deviceId] += 1;
  }

  decrement(deviceId: BatteryKey) {
    this.counts[deviceId] -= 1;
  }

  loadPlan(plan: Plan) {
    this.currentPlanId = plan.id;
    this.currentPlanName = plan.name;
    this.counts = {
      megapack_xl: plan.megapack_xl,
      megapack_2: plan.megapack_2,
      megapack: plan.megapack,
      powerpack: plan.powerpack,
    };
  }

  reset() {
    this.counts = {
      megapack_xl: 0,
      megapack_2: 0,
      megapack: 0,
      powerpack: 0,
    };
    this.currentPlanId = null;
    this.currentPlanName = '';
  }

  private buildDeviceMap(): Record<string, Device> {
    const map: Record<string, Device> = {};
    for (const d of this.devices) {
      map[d.device_id] = d;
    }
    return map;
  }

  private buildCostMap(): Record<string, number> {
    const map: Record<string, number> = {};
    for (const d of this.devices) {
      map[d.device_id] = d.cost;
    }
    return map;
  }

  private buildEnergyMap(): Record<string, number> {
    const map: Record<string, number> = {};
    for (const d of this.devices) {
      map[d.device_id] = d.energy;
    }
    return map;
  }

  private buildAreaMap(): Record<string, number> {
    const map: Record<string, number> = {};
    for (const d of this.devices) {
      map[d.device_id] = d.width * d.depth;
    }
    return map;
  }
}

// when Vite HMR is enabled, the store instance is preserved across updates, so we don't need to create a new instance every time
// see: https://vite.dev/guide/api-hmr.html#hot-data
const createStore = (): SiteConfigureStore => {
  if (import.meta.hot) {
    if (!import.meta.hot.data.store) {
      import.meta.hot.data.store = new SiteConfigureStore();
    }
    import.meta.hot.accept();
    return import.meta.hot.data.store;
  }
  return new SiteConfigureStore();
};

export const siteConfigureStore = createStore();

import { observer } from 'mobx-react-lite';
import { Minus, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { type Device } from '@/api/device';
import { siteConfigureStore, type BatteryKey } from '@/stores/sit-configure-store';

interface DeviceCardProps {
  device: Device;
}

const DeviceCard = observer(({ device }: DeviceCardProps) => {
  const isTransformer = device.device_id === 'transformer';
  const count = isTransformer
    ? siteConfigureStore.transformers
    : (siteConfigureStore.counts[device.device_id as BatteryKey] ?? 0);

  return (
    <Card className="py-4">
      <CardContent className="px-4 py-0">
        <div className="mb-2">
          <p className="flex items-center justify-between text-sm font-semibold">
            <span>{device.device_name}</span>
            <span>{count}</span>
          </p>
          {isTransformer ? (
            <span className="text-xs text-muted-foreground">Auto calculated: 1 per 2 batteries</span>
          ) : (
            device.release_year > 0 && (
              <span className="text-xs text-muted-foreground">Released in {device.release_year}</span>
            )
          )}
        </div>

        <div className="mb-3 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span>Size</span>
            <span className="font-medium text-foreground">
              {device.width}×{device.depth}ft
            </span>
          </div>
          <div className="flex justify-between">
            <span>Energy</span>
            <span className="font-medium text-foreground">{device.energy} MWh</span>
          </div>
          <div className="flex justify-between">
            <span>Cost</span>
            <span className="font-medium text-foreground">
              ${device.cost.toLocaleString()}
              {isTransformer ? ' each' : ''}
            </span>
          </div>
        </div>

        {!isTransformer && (
          <div className="flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6"
              onClick={() => siteConfigureStore.decrement(device.device_id as BatteryKey)}
              disabled={count <= 0}
            >
              <Minus className="h-3 w-3" />
            </Button>
            <span className="w-8 text-center font-bold">{count}</span>
            <Button
              variant="outline"
              size="icon"
              className="h-6 w-6"
              onClick={() => siteConfigureStore.increment(device.device_id as BatteryKey)}
            >
              <Plus className="h-3 w-3" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
});

export default DeviceCard;

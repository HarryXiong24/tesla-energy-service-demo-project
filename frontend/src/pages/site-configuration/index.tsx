import { useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { RotateCcw, Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import DeviceCard from '@/components/site-configure/device-card';
import SummaryPanel from '@/components/site-configure/summary-panel';
import SiteLayout from '@/components/site-configure/site-layout';
import SavePlanDialog from '@/components/site-configure/save-plan-dialog';
import { siteConfigureStore } from '@/stores/sit-configure-store';

const SiteConfigurationPage = observer(() => {
  useEffect(() => {
    siteConfigureStore.fetchDevices();
  }, []);

  if (siteConfigureStore.loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="text-muted-foreground">Loading devices...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">
            {siteConfigureStore.currentPlanName ? siteConfigureStore.currentPlanName : 'Unsaved Plan'}
          </h1>
          <p className="text-muted-foreground py-2 text-sm">
            Configure your industrial energy battery site layout. If you want to save your plan, please sign in first.
          </p>
        </div>
        <div className="flex items-end gap-4">
          <Button
            variant="outline"
            onClick={() => siteConfigureStore.reset()}
            disabled={!siteConfigureStore.hasDevices}
          >
            <RotateCcw className="mr-1 h-4 w-4" />
            Reset
          </Button>
          <SavePlanDialog />
          {siteConfigureStore.currentPlanId && (
            <Button
              key="new-plan"
              variant="default"
              disabled={!siteConfigureStore.hasDevices}
              onClick={() => {
                siteConfigureStore.reset();
              }}
            >
              <Plus className="mr-1 h-4 w-4" />
              New Plan
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-6">
        <div className="col-span-2">
          <h2 className="mb-2 text-sm font-bold">Battery Devices</h2>
          <div className="mb-2 grid grid-cols-1 gap-4 md:grid-cols-2">
            {siteConfigureStore.devices.map((device) => (
              <DeviceCard key={device.device_id} device={device} />
            ))}
            <SummaryPanel />
          </div>
        </div>

        <div className="col-span-3 flex flex-col">
          <h2 className="mb-2 text-sm font-bold">Site Layout Preview</h2>
          <SiteLayout />
        </div>
      </div>
    </div>
  );
});

export default SiteConfigurationPage;

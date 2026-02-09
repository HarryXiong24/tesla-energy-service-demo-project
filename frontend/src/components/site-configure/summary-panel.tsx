import { observer } from 'mobx-react-lite';
import { DollarSign, Zap, LandPlot, Grid3x2 } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { siteConfigureStore } from '@/stores/sit-configure-store';

const SummaryPanel = observer(() => {
  const items = [
    {
      label: 'Total Cost',
      value: `$${siteConfigureStore.totalCost.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-500',
    },
    {
      label: 'Total Energy',
      value: `${siteConfigureStore.totalEnergy} MWh`,
      icon: Zap,
      color: 'text-yellow-500',
    },
    {
      label: 'Land Required',
      value: `${siteConfigureStore.totalArea.toLocaleString()} ft²`,
      icon: Grid3x2,
      color: 'text-blue-500',
    },
    {
      label: 'Site Size',
      value: `${siteConfigureStore.siteSize.siteWidth}ft × ${siteConfigureStore.siteSize.siteDepth}ft`,
      icon: LandPlot,
      color: 'text-blue-500',
    },
  ];

  return (
    <Card className="py-3 shadow-none">
      <CardContent className="px-4 py-0">
        <h3 className="mb-2 text-sm font-semibold">Summary</h3>
        <div className="flex flex-col gap-2.5">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <item.icon className={`h-4 w-4 ${item.color}`} />
                <span className="text-xs text-muted-foreground">{item.label}</span>
              </div>
              <span className="text-sm font-semibold">{item.value}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

export default SummaryPanel;

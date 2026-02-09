import { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { siteConfigureStore, MAX_SITE_WIDTH, ROW_DEPTH, type LayoutRow } from '@/stores/sit-configure-store';

const MIN_SCALE = 6;

const SiteLayout = observer(() => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  const { siteWidth, siteDepth } = siteConfigureStore.siteSize;
  const rows = siteConfigureStore.siteLayout;
  const hasDevices = siteConfigureStore.hasDevices;

  // dynamically compute scale to make the canvas fill the container width
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      const contentWidth = entries[0].contentRect.width;
      if (contentWidth > 0) {
        setScale(Math.max(MIN_SCALE, contentWidth / MAX_SITE_WIDTH));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className={`mb-2 flex-1 rounded-lg border ${
        hasDevices
          ? 'border-border overflow-x-auto bg-white p-4 dark:bg-zinc-900'
          : 'bg-muted/30 flex items-center justify-center'
      }`}
    >
      {!hasDevices ? (
        <p className="text-muted-foreground text-sm">Add devices on the left to preview the site layout</p>
      ) : (
        scale > 0 && (
          <>
            <div className="mb-2 font-semibold">
              <span className="text-muted-foreground text-xs">
                {siteWidth}ft × {siteDepth}ft (max width: {MAX_SITE_WIDTH}ft)
              </span>
            </div>

            <div className="mb-1 flex items-end" style={{ width: MAX_SITE_WIDTH * scale }}>
              <span className="text-muted-foreground text-xs">0ft</span>
              <div className="flex-1" />
              <span className="text-muted-foreground text-xs">50ft</span>
              <div className="flex-1" />
              <span className="text-muted-foreground text-xs">{MAX_SITE_WIDTH}ft</span>
            </div>

            <div
              className="relative border border-dashed border-zinc-300 dark:border-zinc-600"
              style={{ width: MAX_SITE_WIDTH * scale }}
            >
              {rows.map((row, index) => (
                <LayoutRowComponent key={index} row={row} scale={scale} />
              ))}
            </div>

            {rows.length > 0 && (
              <div className="text-muted-foreground mt-1 text-xs">
                Total depth: {siteDepth}ft ({rows.length} row{rows.length > 1 ? 's' : ''})
              </div>
            )}
          </>
        )
      )}
    </div>
  );
});

const LayoutRowComponent = ({ row, scale }: { row: LayoutRow; scale: number }) => {
  return (
    <div className="flex" style={{ height: ROW_DEPTH * scale }}>
      {row.devices.map((device, deviceIndex) => (
        <div
          key={`${deviceIndex}`}
          className="flex flex-col items-center justify-center border border-white/30 text-xs text-white"
          style={{
            width: device.width * scale,
            height: device.depth * scale,
            backgroundColor: device.color,
          }}
        >
          <span>{device.name}</span>
          <span className="opacity-70">
            {device.width}×{device.depth}
          </span>
        </div>
      ))}
    </div>
  );
};

export default SiteLayout;

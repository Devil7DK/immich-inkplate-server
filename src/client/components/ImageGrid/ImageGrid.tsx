import './ImageGrid.scss';

import axios, { isCancel } from 'axios';
import { type FC, useEffect, useMemo, useState } from 'react';
import {
  AutoSizer as AutoSizer_,
  type AutoSizerProps,
  Grid as Grid_,
  type GridProps,
} from 'react-virtualized';

import { type IAsset } from '../../../common';
import { useDevices } from '../Devices';
import { LoadingOverlay } from '../LoadingOverlay/LoadingOverlay';
import { AssetImage } from './AssetImage';

const AutoSizer = AutoSizer_ as unknown as FC<AutoSizerProps>;
const Grid = Grid_ as unknown as FC<GridProps>;

export const ImageGrid = () => {
  const { selectedDeviceId } = useDevices();

  const [loading, setLoading] = useState(() => !!selectedDeviceId);
  const [assets, setAssets] = useState<IAsset[]>([]);

  const [columnCount, setColumnCount] = useState(1);

  const rowCount = useMemo(
    () => Math.ceil(assets.length / columnCount),
    [assets, columnCount],
  );

  const cellRenderer: GridProps['cellRenderer'] = ({
    columnIndex,
    rowIndex,
    key,
    style,
  }) => {
    const assetIndex = rowIndex * columnCount + columnIndex;

    if (assetIndex >= assets.length || !selectedDeviceId) {
      return null;
    }

    const asset = assets[assetIndex];

    return (
      <div key={key} style={style} className='image-grid-cell'>
        <AssetImage deviceId={selectedDeviceId} assetId={asset.id} />
      </div>
    );
  };

  useEffect(() => {
    // Calculate column count based on window width. Behaviour similar to CSS grid with auto-fit and minmax(200px, 1fr)
    const updateColumnCount = () => {
      const width = window.innerWidth;
      const newColumnCount = Math.max(1, Math.floor(width / 350));
      setColumnCount(newColumnCount);
    };

    updateColumnCount();
    window.addEventListener('resize', updateColumnCount);

    return () => window.removeEventListener('resize', updateColumnCount);
  }, []);

  useEffect(() => {
    if (!selectedDeviceId) {
      setAssets([]);
      setLoading(false);
      return;
    }

    const abortController = new AbortController();

    setLoading(true);
    axios
      .get(`/api/immich/assets/${selectedDeviceId}`, {
        signal: abortController.signal,
      })
      .then((response) => {
        if (response.data && Array.isArray(response.data.data)) {
          setAssets(response.data.data);
          setLoading(false);
        } else {
          throw new Error('Invalid response data');
        }
      })
      .catch((error) => {
        if (!isCancel(error)) {
          console.error('Failed to fetch assets:', error);
          setLoading(false);
        }
      });

    return () => {
      abortController.abort();
    };
  }, [selectedDeviceId]);

  return (
    <div className='image-grid'>
      <div className='image-grid-container'>
        {assets.length > 0 && selectedDeviceId && (
          <AutoSizer>
            {({ height, width }) => (
              <Grid
                height={height}
                width={width}
                columnCount={columnCount}
                rowCount={rowCount}
                rowHeight={Math.floor(width / columnCount) - 2}
                columnWidth={Math.floor(width / columnCount) - 2}
                cellRenderer={cellRenderer}
              />
            )}
          </AutoSizer>
        )}
      </div>

      {loading && <LoadingOverlay />}
    </div>
  );
};

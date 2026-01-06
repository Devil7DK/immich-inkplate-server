import './BatteryChart.scss';

import { MenuItem, Select, Slider } from '@mui/material';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { Line, LineChart, XAxis, YAxis } from 'recharts';

import type { IDevice } from '../../../../../common';

interface IProps {
  device: IDevice;
}

export const BatteryChart: React.FC<IProps> = ({ device }) => {
  const [chartLength, setChartLength] = useState(15);
  const [startIndex, setStartIndex] = useState(0);

  const logs = useMemo(() => {
    if (!device.logs) {
      return [];
    }

    if (device.logs.length <= chartLength) {
      return device.logs;
    }

    return device.logs.slice(startIndex, startIndex + chartLength);
  }, [device.logs, startIndex, chartLength]);

  const xAxisTicks = useMemo(() => {
    const ticks: Date[] = [];

    if (logs) {
      if (logs.length > 1) {
        ticks.push(logs[0].createdAt);
      }

      if (logs.length > 2) {
        ticks.push(logs[Math.ceil(logs.length / 2) - 1].createdAt);
      }

      if (logs.length > 3) {
        ticks.push(logs[logs.length - 1].createdAt);
      }
    }

    return ticks.map((x) => x.toString());
  }, [logs]);

  return (
    <div className='battery-chart-container'>
      {device.logs ? (
        <>
          <div className='slider-container'>
            <Select
              value={chartLength}
              onChange={(e) => setChartLength(Number(e.target.value))}
            >
              <MenuItem value={15}>15</MenuItem>
              <MenuItem value={30}>25</MenuItem>
              <MenuItem value={50}>55</MenuItem>
            </Select>
            <label>
              {dayjs(device.logs[startIndex].createdAt).format(
                'DD/MM/YYYY hh:mm A',
              )}
            </label>
            <Slider
              min={0}
              max={Math.max(device.logs.length - chartLength, 0)}
              onChange={(_, value) => setStartIndex(value)}
            />
            <label>
              {dayjs(
                device.logs[
                  Math.min(startIndex + chartLength - 1, device.logs.length - 1)
                ].createdAt,
              ).format('DD/MM/YYYY hh:mm A')}
            </label>
          </div>
          <div className='chart-container'>
            <div className='absolute-container'>
              <LineChart
                style={{ width: '100%', height: '100%' }}
                data={logs}
                margin={{ bottom: 30, left: 10, right: 10, top: 10 }}
                responsive
              >
                <XAxis
                  dataKey='createdAt'
                  padding={{ left: 10, right: 10 }}
                  ticks={xAxisTicks}
                  tickFormatter={(x) => dayjs(x).format('DD/MM/YYYY hh:mm A')}
                  tickCount={xAxisTicks.length}
                  tickSize={5}
                  tick={{ fontSize: 15 }}
                />
                <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
                <Line
                  dataKey='voltage'
                  stroke='red'
                  isAnimationActive={false}
                  label={{ dy: -15 }}
                />
              </LineChart>
            </div>
          </div>
        </>
      ) : (
        <div className='no-data'>No battery data available.</div>
      )}
    </div>
  );
};

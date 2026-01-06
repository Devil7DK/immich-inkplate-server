import './BatteryChart.scss';

import { ExpandMore } from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Slider,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import {
  Line,
  LineChart,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  YAxis,
} from 'recharts';

import type { IDevice, IDeviceLog } from '../../../../../common';

interface IProps {
  device: IDevice;
}

const TooltipContent: React.FC<
  Partial<TooltipContentProps<number, string>>
> = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const device = payload[0].payload as IDeviceLog;
    const day = dayjs(device.createdAt);

    return (
      <div className='battery-tooltip'>
        <div>Date</div>
        <div>{day.format('DD-MM-YYYY')}</div>
        <div>Time</div>
        <div>{day.format('hh:mm:ss A')}</div>
        <div>Voltage</div>
        <div>{device.voltage.toFixed(2)} V</div>
      </div>
    );
  }

  return null;
};

export const BatteryChart: React.FC<IProps> = ({ device }) => {
  const [startIndex, setStartIndex] = useState(0);
  const [chartLength, setChartLength] = useState(100);

  const logs = useMemo(() => {
    if (!device.logs) {
      return [];
    }

    if (device.logs.length <= chartLength) {
      return device.logs;
    }

    return device.logs.slice(startIndex, startIndex + chartLength);
  }, [device.logs, startIndex, chartLength]);

  return (
    <div className='battery-chart-container'>
      {device.logs ? (
        <>
          <div className='slider-container'>
            <Accordion defaultExpanded={false}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant='h6'>Battery Voltage History</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <div className='sliders'>
                  <label>Chart Length</label>
                  <Slider
                    min={10}
                    max={Math.max(device.logs.length, 10)}
                    value={chartLength}
                    onChange={(_, value) => {
                      setChartLength(value);
                      setStartIndex(0);
                    }}
                  />

                  <label>Start Index</label>
                  <Slider
                    min={0}
                    max={Math.max(device.logs.length - chartLength, 0)}
                    value={startIndex}
                    onChange={(_, value) => setStartIndex(value)}
                  />
                </div>
              </AccordionDetails>
            </Accordion>
          </div>
          <div className='chart-container'>
            <div className='absolute-container'>
              <LineChart
                style={{ width: '100%', height: '100%' }}
                data={logs}
                responsive
              >
                <XAxis
                  dataKey='createdAt'
                  padding={{ left: 10, right: 10 }}
                  hide
                />
                <YAxis domain={[2, 5]} hide />
                <Line
                  dataKey='voltage'
                  stroke='var(--mui-palette-primary-dark)'
                  strokeWidth={3}
                  isAnimationActive={false}
                  type='monotone'
                  dot={{ r: 0 }}
                  activeDot={{ r: 0 }}
                />
                <Tooltip content={<TooltipContent />} />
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

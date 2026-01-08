import './BatteryChart.scss';

import { ExpandMore } from '@mui/icons-material';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Slider,
  Typography,
} from '@mui/material';
import axios, { isCancel } from 'axios';
import dayjs from 'dayjs';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Line,
  LineChart,
  Tooltip,
  type TooltipContentProps,
  YAxis,
} from 'recharts';

import { type IArrayResponse, type IDeviceLog } from '../../../../../common';
import { LoadingOverlay } from '../../../LoadingOverlay/LoadingOverlay';
import { useSocket } from '../../../Socket';
import { useDevices } from '../../Provider';
import { ClearLogs } from './ClearLogs';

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

export const BatteryChart: React.FC = () => {
  const { selectedDeviceId } = useDevices();
  const socket = useSocket();

  const abortControllerRef = useRef<AbortController | null>(null);

  const [loading, setLoading] = useState(() => !!selectedDeviceId);
  const [allLogs, setAllLogs] = useState<IDeviceLog[]>([]);
  const [pagination, setPagination] = useState({
    index: 0,
    length: 50,
  });

  const logs = useMemo(() => {
    if (!allLogs) {
      return [];
    }

    if (allLogs.length <= pagination.length) {
      return allLogs;
    }

    return allLogs.slice(
      pagination.index,
      pagination.index + pagination.length,
    );
  }, [allLogs, pagination.index, pagination.length]);

  const refreshLogs = useCallback(() => {
    if (selectedDeviceId) {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();

      setLoading(true);

      axios
        .get<IArrayResponse<IDeviceLog>>(
          `/api/devices/${selectedDeviceId}/logs`,
          {
            signal: abortControllerRef.current.signal,
          },
        )
        .then((res) => {
          setAllLogs(res.data.data);
          setLoading(false);
          setPagination((prev) => ({
            ...prev,
            index: Math.max(0, res.data.data.length - prev.length),
          }));
        })
        .catch((err) => {
          if (!isCancel(err)) {
            console.error('Failed to fetch device logs:', err);
            setLoading(false);
          }
        });
    }
  }, [selectedDeviceId]);

  useEffect(() => {
    refreshLogs();
  }, [refreshLogs]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const listener = (payload: { deviceId: string }) => {
      if (payload.deviceId === selectedDeviceId) {
        refreshLogs();
      }
    };

    socket.on('refresh-logs', listener);

    return () => {
      socket.off('refresh-logs', listener);
    };
  }, [refreshLogs, selectedDeviceId, socket]);

  return (
    <div className='battery-chart-container'>
      {loading ? (
        <LoadingOverlay />
      ) : logs.length ? (
        <>
          <div className='slider-container'>
            <Accordion defaultExpanded={false}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant='subtitle1'>
                  Battery Voltage History
                </Typography>
                <div className='flex-fill'></div>
                <ClearLogs />
              </AccordionSummary>
              <AccordionDetails>
                <div className='sliders'>
                  <label>Chart Length</label>
                  <Slider
                    min={10}
                    max={Math.max(allLogs.length, 10)}
                    value={pagination.length}
                    onChange={(_, value) => {
                      setPagination((prev) => ({
                        ...prev,
                        length: value,
                        index: Math.max(0, allLogs.length - value),
                      }));
                    }}
                  />

                  <label>Start Index</label>
                  <Slider
                    min={0}
                    max={Math.max(allLogs.length - pagination.length, 0)}
                    value={pagination.index}
                    onChange={(_, value) =>
                      setPagination((prev) => ({
                        ...prev,
                        index: value,
                      }))
                    }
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

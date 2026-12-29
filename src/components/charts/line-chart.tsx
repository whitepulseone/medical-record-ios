import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';

import type { Point } from '@/data/types';
import { useT } from '@/state/settings';
import { chartColors } from '@/theme';
import { textStyle } from '@/theme/fonts';

export interface ChartSeries {
  name: string;
  color: string;
  points: Point[];
}

interface Props {
  series: ChartSeries[];
  /** A shaded healthy range. */
  band?: { from: number; to: number };
  /** The lowest and highest values the chart shows, when they should not follow the data. */
  domain?: [number, number];
  height?: number;
  format?: (value: number) => string;
  /** The date under each end of the chart. */
  dateLabel: (day: string) => string;
  /** A label at the newest point of the first line. */
  lastLabel?: string;
  /** What VoiceOver reads instead of the drawing. */
  accessibilityLabel: string;
}

const PAD = { left: 34, right: 14, top: 18, bottom: 22 };
const time = (day: string) => new Date(`${day}T00:00:00Z`).getTime();

/** Lines over time, drawn to the width it is given. */
export function LineChart({
  series,
  band,
  domain,
  height = 200,
  format = (value) => String(Math.round(value)),
  dateLabel,
  lastLabel,
  accessibilityLabel,
}: Props) {
  const { lang } = useT();
  const [width, setWidth] = useState(0);
  const { fontFamily } = textStyle('caption', lang);
  const points = series.flatMap((line) => line.points);
  if (points.length === 0) return null;

  const times = points.map(({ date }) => time(date));
  const first = Math.min(...times);
  const last = Math.max(...times);
  const values = [...points.map(({ value }) => value), ...(band ? [band.from, band.to] : [])];
  let [low, high] = domain ?? [Math.min(...values), Math.max(...values)];
  if (!domain) {
    const room = (high - low) * 0.15 || Math.abs(high) * 0.1 || 1;
    // A measurement that can't be negative shouldn't get a negative axis.
    low = Math.min(...values) >= 0 ? Math.max(low - room, 0) : low - room;
    high += room;
  }
  const plotWidth = Math.max(width - PAD.left - PAD.right, 1);
  const plotHeight = height - PAD.top - PAD.bottom;
  const x = (day: string) => PAD.left + (last === first ? plotWidth / 2 : ((time(day) - first) / (last - first)) * plotWidth);
  const y = (value: number) => PAD.top + (1 - (value - low) / (high - low)) * plotHeight;
  const ticks = [low, (low + high) / 2, high];
  const newest = series[0]?.points.at(-1);
  const firstDay = points.find(({ date }) => time(date) === first)!.date;
  const lastDay = points.find(({ date }) => time(date) === last)!.date;
  const label = { fontFamily, fontSize: 11, fill: chartColors.label };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.box, { height }]}>
      {width > 0 ? (
        <Svg width={width} height={height}>
          {band ? (
            <Rect
              x={PAD.left}
              y={y(Math.min(band.to, high))}
              width={plotWidth}
              height={Math.max(y(Math.max(band.from, low)) - y(Math.min(band.to, high)), 0)}
              fill={chartColors.band}
            />
          ) : null}
          {ticks.map((tick) => (
            <Line key={tick} x1={PAD.left} x2={PAD.left + plotWidth} y1={y(tick)} y2={y(tick)} stroke={chartColors.grid} />
          ))}
          {ticks.map((tick) => (
            <SvgText key={`label-${tick}`} {...label} x={PAD.left - 6} y={y(tick) + 4} textAnchor="end">
              {format(tick)}
            </SvgText>
          ))}
          {series.map(({ name, color, points: line }) => (
            <Path
              key={name}
              d={line.map((point, i) => `${i === 0 ? 'M' : 'L'}${x(point.date)},${y(point.value)}`).join(' ')}
              stroke={color}
              strokeWidth={2.5}
              fill="none"
            />
          ))}
          {series.flatMap(({ name, color, points: line }) =>
            line.map((point, i) => (
              <Circle key={`${name}-${i}`} cx={x(point.date)} cy={y(point.value)} r={3.5} fill={chartColors.band} stroke={color} strokeWidth={2} />
            )),
          )}
          {lastLabel && newest ? (
            <SvgText {...label} fill={series[0].color} x={x(newest.date)} y={Math.max(y(newest.value) - 10, 12)} textAnchor="end">
              {lastLabel}
            </SvgText>
          ) : null}
          <SvgText {...label} x={PAD.left} y={height - 4}>
            {dateLabel(firstDay)}
          </SvgText>
          {last !== first ? (
            <SvgText {...label} x={PAD.left + plotWidth} y={height - 4} textAnchor="end">
              {dateLabel(lastDay)}
            </SvgText>
          ) : null}
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%' },
});

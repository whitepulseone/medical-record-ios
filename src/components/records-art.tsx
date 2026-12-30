import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Polyline, Rect, Text } from 'react-native-svg';

import { artColors as art } from '@/theme';
import { textStyle } from '@/theme/fonts';

/** A prescription, a lab report and a doctor's note, as on the sign-in page. Decorative. */
export function RecordsArt() {
  const { fontFamily } = textStyle('title', 'en');
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={styles.art}>
      <Svg width="100%" height="100%" viewBox="0 20 390 236" preserveAspectRatio="xMidYMax meet">
        {/* Prescription, leaning left */}
        <G transform="rotate(-8 90 160)">
          <Rect x={8} y={70} width={150} height={190} rx={14} fill={art.prescription} />
          <Text x={34} y={124} fontSize={34} fontFamily={fontFamily} fill={art.prescriptionMark}>
            Rx
          </Text>
          <Rect x={34} y={146} width={116} height={6} rx={3} fill={art.prescriptionLine} />
          <Rect x={34} y={164} width={90} height={6} rx={3} fill={art.prescriptionLine} />
          <Rect x={34} y={182} width={108} height={6} rx={3} fill={art.prescriptionLine} />
          <Rect x={34} y={200} width={70} height={6} rx={3} fill={art.prescriptionLine} />
        </G>

        {/* Doctor's note, leaning right */}
        <G transform="rotate(7 300 160)">
          <Rect x={232} y={62} width={152} height={200} rx={14} fill={art.note} />
          <Rect x={252} y={90} width={116} height={6} rx={3} fill={art.noteLine} />
          <Rect x={262} y={108} width={92} height={6} rx={3} fill={art.noteLine} />
          <Path
            d="M258 162 c6 -18 12 -26 15 -10 s4 22 10 2 c4 -14 9 -18 13 -4 s7 10 13 2 c4 -5 9 -6 14 2"
            stroke={art.noteSignature}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        </G>

        {/* Lab report, in front */}
        <Rect x={124} y={38} width={150} height={200} rx={14} fill={art.shadow} transform="translate(0, 4)" />
        <Rect x={124} y={34} width={150} height={200} rx={14} fill={art.report} />
        <Rect x={142} y={52} width={82} height={5} rx={2.5} fill={art.reportLine} />
        <Path d="M142 76 H256 M142 112 H256" stroke={art.reportGrid} strokeWidth={1.5} />
        <Polyline
          points="144,128 168,114 190,120 214,96 236,100 256,84"
          stroke={art.reportChart}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        {[
          [168, 114],
          [214, 96],
          [256, 84],
        ].map(([cx, cy]) => (
          <Circle key={cx} cx={cx} cy={cy} r={4.5} fill={art.report} stroke={art.reportChart} strokeWidth={2.5} />
        ))}
        <Rect x={142} y={150} width={92} height={6} rx={3} fill={art.reportLine} />
        <Rect x={142} y={168} width={66} height={6} rx={3} fill={art.reportLine} />
        <Rect x={142} y={186} width={82} height={6} rx={3} fill={art.reportLine} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { height: 236, marginHorizontal: -20 },
});

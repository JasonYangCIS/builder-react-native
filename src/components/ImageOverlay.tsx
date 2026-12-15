import { LinearGradient } from 'expo-linear-gradient';
import { Image, Text, View, type DimensionValue } from 'react-native';

import { colors } from '@/lib/theme';

// Rule-of-thirds grid: 3 rows x 3 columns.
export const OVERLAY_POSITIONS = [
  'top-left',
  'top-middle',
  'top-right',
  'center-left',
  'center-middle',
  'center-right',
  'bottom-left',
  'bottom-middle',
  'bottom-right',
] as const;

export type OverlayPosition = (typeof OVERLAY_POSITIONS)[number];

export interface ImageOverlayProps {
  image?: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  position?: OverlayPosition;
  // Peak darkness of the scrim directly behind the text (0.6 - 0.9).
  scrimOpacity?: number;
  // width / height, e.g. 1.78 for 16:9.
  aspectRatio?: number;
}

// Contrast: the text is white. Black at 60% alpha over even a pure-white image pixel gives
// ~#666 (255 * 0.4 = 102), which is 5.7:1 against white, above the WCAG AA 4.5:1 minimum for
// normal text. So the scrim is clamped to at least 0.6 at its peak, wherever the text sits.
const MIN_SCRIM = 0.6;
const MAX_SCRIM = 0.9;

function parsePosition(position: OverlayPosition) {
  const [row, col] = position.split('-') as ['top' | 'center' | 'bottom', 'left' | 'middle' | 'right'];
  return { row, col };
}

const ROW_JUSTIFY = { top: 'flex-start', center: 'center', bottom: 'flex-end' } as const;
const COL_ALIGN = { left: 'flex-start', middle: 'center', right: 'flex-end' } as const;
const COL_TEXT_ALIGN = { left: 'left', middle: 'center', right: 'right' } as const;

// Image with a text overlay placed on one of nine rule-of-thirds positions. A gradient scrim
// sits behind the text (strongest at the text's edge/band, fading out toward the rest of the
// image) so the text stays readable on any photo.
export function ImageOverlay({
  image,
  alt,
  title,
  subtitle,
  position = 'bottom-left',
  scrimOpacity = 0.7,
  aspectRatio = 16 / 9,
}: ImageOverlayProps) {
  const safePosition = OVERLAY_POSITIONS.includes(position) ? position : 'bottom-left';
  const { row, col } = parsePosition(safePosition);
  const peak = Math.min(MAX_SCRIM, Math.max(MIN_SCRIM, Number(scrimOpacity) || MIN_SCRIM));
  const peakColor = `rgba(0,0,0,${peak})`;
  const clear = 'rgba(0,0,0,0)';

  // Full strength across the text's third of the image, then fade away.
  const gradient =
    row === 'top'
      ? { colors: [peakColor, peakColor, clear] as const, locations: [0, 0.4, 1] as const, start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } }
      : row === 'bottom'
        ? { colors: [clear, peakColor, peakColor] as const, locations: [0, 0.6, 1] as const, start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } }
        : { colors: [clear, peakColor, peakColor, clear] as const, locations: [0, 0.3, 0.7, 1] as const, start: { x: 0.5, y: 0 }, end: { x: 0.5, y: 1 } };

  const hasText = !!(title || subtitle);

  return (
    <View
      style={{
        width: '100%' as DimensionValue,
        aspectRatio: aspectRatio > 0 ? aspectRatio : 16 / 9,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}>
      {image ? (
        <Image
          source={{ uri: image }}
          accessibilityLabel={alt}
          accessible={!!alt}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
          resizeMode="cover"
        />
      ) : null}
      {hasText ? (
        <LinearGradient
          pointerEvents="none"
          colors={gradient.colors}
          locations={gradient.locations}
          start={gradient.start}
          end={gradient.end}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
      ) : null}
      <View
        style={{
          flex: 1,
          padding: 20,
          justifyContent: ROW_JUSTIFY[row],
          alignItems: COL_ALIGN[col],
        }}>
        {title ? (
          <Text
            style={{
              color: colors.white,
              fontSize: 26,
              fontWeight: '800',
              textAlign: COL_TEXT_ALIGN[col],
              textShadowColor: 'rgba(0,0,0,0.5)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 4,
            }}>
            {title}
          </Text>
        ) : null}
        {subtitle ? (
          <Text
            style={{
              marginTop: 4,
              color: colors.white,
              fontSize: 16,
              textAlign: COL_TEXT_ALIGN[col],
              textShadowColor: 'rgba(0,0,0,0.5)',
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 3,
            }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

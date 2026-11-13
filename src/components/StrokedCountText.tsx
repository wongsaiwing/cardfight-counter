import { Platform, StyleSheet, Text, type TextStyle, View } from 'react-native';

import { colors } from '../theme';

const STROKE_OFFSETS = [
  { left: -1, top: 0 },
  { left: 1, top: 0 },
  { left: 0, top: -1 },
  { left: 0, top: 1 },
  { left: -1, top: -1 },
  { left: 1, top: -1 },
  { left: -1, top: 1 },
  { left: 1, top: 1 },
] as const;

interface StrokedCountTextProps {
  children: string | number;
  style: TextStyle;
  testID?: string;
}

export function StrokedCountText({ children, style, testID }: StrokedCountTextProps) {
  const label = String(children);

  if (Platform.OS === 'web') {
    return (
      <Text
        testID={testID}
        style={[
          style,
          styles.webStroke,
          // RN Web passes through vendor-prefixed text stroke.
          { color: colors.text, WebkitTextStroke: '1px #000' } as TextStyle,
        ]}
      >
        {label}
      </Text>
    );
  }

  return (
    <View style={styles.stack}>
      {STROKE_OFFSETS.map((offset, index) => (
        <Text
          key={index}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[
            style,
            styles.strokeLayer,
            { left: offset.left, top: offset.top, color: '#000' },
          ]}
        >
          {label}
        </Text>
      ))}
      <Text testID={testID} style={style}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  strokeLayer: {
    position: 'absolute',
  },
  webStroke: {
    paintOrder: 'stroke fill',
  },
});

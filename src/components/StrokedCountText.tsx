import { Platform, StyleSheet, Text, type TextStyle, View } from 'react-native';

const STROKE_OFFSETS = [
  { left: -2, top: 0 },
  { left: 2, top: 0 },
  { left: 0, top: -2 },
  { left: 0, top: 2 },
  { left: -2, top: -2 },
  { left: 2, top: -2 },
  { left: -2, top: 2 },
  { left: 2, top: 2 },
  { left: -1, top: 0 },
  { left: 1, top: 0 },
  { left: 0, top: -1 },
  { left: 0, top: 1 },
] as const;

interface StrokedCountTextProps {
  children: string | number;
  style: TextStyle;
  testID?: string;
}

export function StrokedCountText({ children, style, testID }: StrokedCountTextProps) {
  const label = String(children);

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
      <Text
        testID={testID}
        style={style}
        {...(Platform.OS === 'web' ? { className: 'cfc-stroked-count' } : undefined)}
      >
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
});

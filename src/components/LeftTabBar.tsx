import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors, spacing } from '../theme';

export interface LeftTabItem {
  key: string;
  label: string;
  icon: string;
}

interface LeftTabBarProps {
  items: LeftTabItem[];
  activeKey: string;
  onChange: (key: string) => void;
}

/**
 * 左欄上下各半：寬度跟畫面比例，唔用固定 px。
 */
export function LeftTabBar({ items, activeKey, onChange }: LeftTabBarProps) {
  const { s } = useUiScale();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        rail: {
          flexGrow: 0,
          flexShrink: 0,
          flexBasis: '14%',
          minWidth: s(72),
          maxWidth: '22%',
          alignSelf: 'stretch',
          height: '100%',
          flexDirection: 'column',
          backgroundColor: colors.surface,
        },
        half: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.sm),
          paddingHorizontal: s(spacing.sm),
          minHeight: 0,
        },
        /** 橫向時鏡頭孔在左欄中線。Counter 字靠這格頂端，Token 字靠這格底端。 */
        halfPinStart: {
          justifyContent: 'flex-start',
          paddingTop: s(spacing.sm),
        },
        halfPinEnd: {
          justifyContent: 'flex-end',
          paddingBottom: s(spacing.sm),
        },
        halfDivider: {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        halfIdle: {
          backgroundColor: colors.surfaceAlt,
        },
        halfActive: {
          backgroundColor: colors.accent,
        },
        icon: {
          color: colors.text,
          fontSize: s(28),
          fontWeight: '600',
        },
        iconIdle: {
          color: colors.textDim,
        },
        iconActive: {
          color: colors.bg,
        },
        label: {
          fontSize: s(17),
          fontWeight: '800',
          textAlign: 'center',
        },
        labelIdle: {
          color: colors.textDim,
        },
        labelActive: {
          color: colors.bg,
        },
        pressed: {
          opacity: 0.85,
        },
      }),
    [s],
  );

  return (
    <View style={styles.rail} accessibilityRole="tablist">
      {items.map((item, index) => {
        const isActive = item.key === activeKey;
        const isLast = index === items.length - 1;
        const pinToStart = index === 0 && !isLast;
        const pinToEnd = isLast && index !== 0;
        const label = (
          <Text
            style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {item.label}
          </Text>
        );
        const icon = (
          <Text style={[styles.icon, isActive ? styles.iconActive : styles.iconIdle]}>{item.icon}</Text>
        );
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={item.label}
            onPress={() => onChange(item.key)}
            style={({ pressed }) => [
              styles.half,
              pinToStart && styles.halfPinStart,
              pinToEnd && styles.halfPinEnd,
              !isLast && styles.halfDivider,
              isActive ? styles.halfActive : styles.halfIdle,
              pressed && styles.pressed,
            ]}
          >
            {pinToStart ? (
              <>
                {label}
                {icon}
              </>
            ) : (
              <>
                {icon}
                {label}
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

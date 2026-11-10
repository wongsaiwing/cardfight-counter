import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { sideMenuTabLabelInset, useDisplayGutter } from '../layout/display-gutter';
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
  const gutter = useDisplayGutter();
  const labelInset = useMemo(() => sideMenuTabLabelInset(gutter, s(spacing.sm)), [gutter, s]);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        rail: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          minWidth: s(100),
          flexDirection: 'column',
          backgroundColor: colors.surface,
          paddingHorizontal: s(spacing.xs),
        },
        half: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.xs),
          paddingHorizontal: s(spacing.xs),
          minHeight: 0,
        },
        /** 橫向時鏡頭孔在左欄中線。Counter 字靠這格頂端，Token 字靠這格底端。 */
        halfPinStart: {
          justifyContent: 'flex-start',
          paddingTop: labelInset,
        },
        halfPinEnd: {
          justifyContent: 'flex-end',
          paddingBottom: labelInset,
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
          fontSize: s(26),
          fontWeight: '600',
        },
        iconIdle: {
          color: colors.textDim,
        },
        iconActive: {
          color: colors.bg,
        },
        label: {
          fontSize: s(15),
          fontWeight: '800',
          textAlign: 'center',
          width: '100%',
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
    [labelInset, s],
  );

  return (
    <View style={styles.rail} accessibilityRole="tablist" testID="left-tab-rail">
      {items.map((item, index) => {
        const isActive = item.key === activeKey;
        const isLast = index === items.length - 1;
        const pinToStart = index === 0 && !isLast;
        const pinToEnd = isLast && index !== 0;
        const label = (
          <Text
            testID={`rail-tab-label-${item.key}`}
            style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
            numberOfLines={1}
            ellipsizeMode="tail"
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

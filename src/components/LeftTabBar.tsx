import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { shellHeaderBandCenterY, sideMenuTabLabelInset, useDisplayGutter } from '../layout/display-gutter';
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
  const { s, touch } = useUiScale();
  const gutter = useDisplayGutter();
  const labelInset = useMemo(() => sideMenuTabLabelInset(gutter, s(spacing.sm)), [gutter, s]);
  const headerBandCenterY = useMemo(
    () => shellHeaderBandCenterY(gutter, s(spacing.sm), touch(52)),
    [gutter, s, touch],
  );
  const labelLineHeight = s(20);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        rail: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          height: '100%',
          flexDirection: 'column',
          position: 'relative',
        },
        half: {
          flexGrow: 1,
          flexShrink: 0,
          flexBasis: 0,
          alignSelf: 'stretch',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
          minHeight: 0,
          overflow: 'visible',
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
          position: 'absolute',
          left: labelInset,
          right: labelInset,
          fontSize: s(15),
          fontWeight: '800',
          textAlign: 'left',
          lineHeight: labelLineHeight,
          height: labelLineHeight,
          zIndex: 1,
        },
        labelTop: {
          top: headerBandCenterY - labelLineHeight / 2,
        },
        labelBottom: {
          bottom: headerBandCenterY - labelLineHeight / 2,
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
    [headerBandCenterY, labelInset, labelLineHeight, s],
  );

  return (
    <View style={styles.rail} accessibilityRole="tablist" testID="left-tab-rail">
      {items.map((item, index) => {
        const isActive = item.key === activeKey;
        const isLast = index === items.length - 1;
        const pinToStart = index === 0 && !isLast;
        const pinToEnd = isLast && index !== 0;
        const icon = (
          <Text style={[styles.icon, isActive ? styles.iconActive : styles.iconIdle]}>{item.icon}</Text>
        );
        return (
          <Pressable
            key={item.key}
            testID={`rail-tab-${item.key}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={item.label}
            onPress={() => onChange(item.key)}
            style={({ pressed }) => [
              styles.half,
              !isLast && styles.halfDivider,
              isActive ? styles.halfActive : styles.halfIdle,
              pressed && styles.pressed,
            ]}
          >
            {icon}
            <Text
              testID={`rail-tab-label-${item.key}`}
              pointerEvents="none"
              style={[
                styles.label,
                pinToStart && styles.labelTop,
                pinToEnd && styles.labelBottom,
                isActive ? styles.labelActive : styles.labelIdle,
              ]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

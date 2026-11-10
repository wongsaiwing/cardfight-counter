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
          height: '100%',
          flexDirection: 'column',
        },
        half: {
          flexGrow: 1,
          flexShrink: 0,
          flexBasis: 0,
          alignSelf: 'stretch',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 0,
          overflow: 'hidden',
        },
        tabStack: {
          alignSelf: 'stretch',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.xs),
          paddingHorizontal: labelInset,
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
          textAlign: 'left',
          alignSelf: 'stretch',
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
            <View style={styles.tabStack} testID={`rail-tab-stack-${item.key}`}>
              <Text
                testID={`rail-tab-label-${item.key}`}
                style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {item.label}
              </Text>
              {icon}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

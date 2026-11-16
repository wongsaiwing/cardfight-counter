import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors, spacing } from '../theme';

export interface LeftTabItem {
  key: string;
  label: string;
  icon: string;
}

/** Controls drawn over the bottom quarter of one tab. */
export interface LeftTabOverlay {
  key: string;
  content: ReactNode;
}

interface LeftTabBarProps {
  items: LeftTabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  tabOverlay?: LeftTabOverlay | null;
  /** Profile options anchored under one tab's centered label. */
  labelMenu?: LeftTabOverlay | null;
  /** Lets the overlay half paint past its box (preset menu). */
  releaseOverflow?: boolean;
}

/**
 * 左欄上下各半。Counter／Token 字同圖示同一列，字喺嗰一列入面垂直置中。
 */
export function LeftTabBar({
  items,
  activeKey,
  onChange,
  tabOverlay = null,
  labelMenu = null,
  releaseOverflow = false,
}: LeftTabBarProps) {
  const { s } = useUiScale();
  const line = s(22);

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
          minHeight: 0,
          position: 'relative',
          overflow: 'hidden',
        },
        halfFill: {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1,
        },
        tabOverlay: {
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: '25%',
          zIndex: 2,
          flexDirection: 'column',
        },
        labelMenu: {
          position: 'absolute',
          left: s(spacing.sm),
          top: '50%',
          marginTop: -(line / 2),
          zIndex: 6,
        },
        tabBlock: {
          alignSelf: 'stretch',
          width: '100%',
          height: line,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: s(spacing.sm),
          paddingHorizontal: s(spacing.md),
        },
        halfDivider: {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.border,
        },
        halfOverflowVisible: {
          overflow: 'visible',
          zIndex: 3,
        },
        halfIdle: {
          backgroundColor: colors.surfaceAlt,
        },
        halfActive: {
          backgroundColor: colors.accent,
        },
        icon: {
          width: line,
          height: line,
          lineHeight: line,
          textAlign: 'center',
          textAlignVertical: 'center',
          includeFontPadding: false,
          color: colors.text,
          fontSize: s(20),
          fontWeight: '600',
        },
        iconIdle: {
          color: colors.textDim,
        },
        iconActive: {
          color: colors.bg,
        },
        label: {
          flexShrink: 1,
          height: line,
          lineHeight: line,
          fontSize: s(15),
          fontWeight: '800',
          textAlign: 'left',
          textAlignVertical: 'center',
          includeFontPadding: false,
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
    [line, s],
  );

  return (
    <View style={styles.rail} accessibilityRole="tablist" testID="left-tab-rail">
      {items.map((item, index) => {
        const isActive = item.key === activeKey;
        const isLast = index === items.length - 1;
        const overlay = tabOverlay?.key === item.key ? tabOverlay.content : null;
        return (
          <View
            key={item.key}
            testID={`rail-tab-${item.key}`}
            style={[
              styles.half,
              !isLast && styles.halfDivider,
              isActive ? styles.halfActive : styles.halfIdle,
              overlay && releaseOverflow ? styles.halfOverflowVisible : null,
            ]}
          >
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={item.label}
              onPress={() => onChange(item.key)}
              style={({ pressed }) => [styles.halfFill, pressed && styles.pressed]}
            >
              <View style={styles.tabBlock} testID={`rail-tab-stack-${item.key}`}>
                <Text
                  testID={`rail-tab-icon-${item.key}`}
                  style={[styles.icon, isActive ? styles.iconActive : styles.iconIdle]}
                >
                  {item.icon}
                </Text>
                <Text
                  testID={`rail-tab-label-${item.key}`}
                  style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                >
                  {item.label}
                </Text>
              </View>
            </Pressable>
            {labelMenu?.key === item.key ? (
              <View testID="profile-menu-anchor" style={styles.labelMenu} pointerEvents="box-none">
                {labelMenu.content}
              </View>
            ) : null}
            {overlay ? (
              <View testID={`rail-tab-overlay-${item.key}`} style={styles.tabOverlay}>
                {overlay}
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../theme';

export interface LeftTabItem {
  key: string;
  label: string;
  emoji: string;
}

interface LeftTabBarProps {
  items: LeftTabItem[];
  activeKey: string;
  onChange: (key: string) => void;
}

/**
 * 左側垂直 Tab 列（固定 96pt 寬）：
 * 圖示喺上、文字喺下，項目寬度完全受控，唔會同內容區重疊。
 */
export function LeftTabBar({ items, activeKey, onChange }: LeftTabBarProps) {
  return (
    <View style={styles.rail}>
      {items.map((item) => {
        const isActive = item.key === activeKey;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={item.label}
            onPress={() => onChange(item.key)}
            style={({ pressed }) => [
              styles.item,
              isActive && styles.itemActive,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.emoji, isActive && styles.emojiActive]}>{item.emoji}</Text>
            <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    width: 104,
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    gap: spacing.xs,
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    borderRadius: radius.md,
    gap: 4,
  },
  itemActive: {
    backgroundColor: colors.accentSoft,
  },
  emoji: {
    fontSize: 30,
  },
  emojiActive: {
    opacity: 1,
  },
  label: {
    color: colors.textDim,
    fontSize: 15,
    fontWeight: '700',
  },
  labelActive: {
    color: colors.accent,
  },
  pressed: {
    opacity: 0.6,
  },
});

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
 * 左側兩個獨立分頁掣：高度只包住項目，選中白底黑字。
 */
export function LeftTabBar({ items, activeKey, onChange }: LeftTabBarProps) {
  return (
    <View style={styles.stack} accessibilityRole="tablist">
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
              styles.tab,
              isActive ? styles.tabActive : styles.tabIdle,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.emoji, isActive && styles.emojiOnActive]}>{item.emoji}</Text>
            <Text
              style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    alignSelf: 'flex-start',
    paddingTop: spacing.sm,
    paddingLeft: spacing.sm,
    gap: spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: spacing.sm,
    minHeight: 52,
    minWidth: 128,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tabIdle: {
    backgroundColor: colors.surfaceAlt,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  emoji: {
    fontSize: 22,
  },
  emojiOnActive: {
    opacity: 1,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    flexShrink: 1,
  },
  labelIdle: {
    color: colors.textDim,
  },
  labelActive: {
    color: colors.bg,
  },
  pressed: {
    opacity: 0.75,
  },
});

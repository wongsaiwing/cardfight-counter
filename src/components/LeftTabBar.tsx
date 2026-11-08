import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '../theme';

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
 * 左欄上下各半：上為能量、下為 Token，整塊可點。
 */
export function LeftTabBar({ items, activeKey, onChange }: LeftTabBarProps) {
  return (
    <View style={styles.rail} accessibilityRole="tablist">
      {items.map((item, index) => {
        const isActive = item.key === activeKey;
        const isLast = index === items.length - 1;
        return (
          <Pressable
            key={item.key}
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
            <Text style={[styles.emoji, isActive && styles.onActive]}>{item.emoji}</Text>
            <Text
              style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
              numberOfLines={2}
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
  rail: {
    width: 120,
    alignSelf: 'stretch',
    flexDirection: 'column',
    backgroundColor: colors.surface,
  },
  half: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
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
  emoji: {
    fontSize: 32,
  },
  onActive: {
    opacity: 1,
  },
  label: {
    fontSize: 17,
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
});

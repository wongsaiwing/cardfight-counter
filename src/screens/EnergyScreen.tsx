import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { MAX_ENERGY } from '../domain/energy';
import { useCounters } from '../state/counters';
import { colors, radius, spacing } from '../theme';

/**
 * 能量頁（Tab 1）：
 * - 中間：能量數字
 * - 右邊：上（＋）下（−）大掣調整能量
 * - 頂部：先後攻徽章 ＋ 撤銷／新對局
 */
export function EnergyScreen() {
  const { energy, canUndo, energyDispatch, undo } = useCounters();
  const ratio = Math.min(1, Math.max(0, energy.energy / MAX_ENERGY));

  const confirmNewMatch = () => {
    Alert.alert('開始新對局？', '選擇你先攻定後攻（後攻開局 +3 能量）', [
      {
        text: '先攻',
        onPress: () => energyDispatch({ type: 'reset-match', goingSecond: false }),
      },
      {
        text: '後攻',
        onPress: () => energyDispatch({ type: 'reset-match', goingSecond: true }),
      },
      { text: '取消', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.safe}>
      {/* 頂部：狀態 ＋ 次要操作 */}
      <View style={styles.topBar}>
        <View style={styles.badges}>
          <Text style={[styles.badge, energy.isSecond && styles.badgeSecond]}>
            {energy.isSecond ? '後攻' : '先攻'}
          </Text>
        </View>
        <View style={styles.topActions}>
          <CounterButton
            label="↺"
            variant="ghost"
            testID="undo"
            disabled={!canUndo}
            onPress={undo}
            style={styles.smallBtn}
          />
          <CounterButton
            label="新對局"
            variant="danger"
            testID="new-match"
            onPress={confirmNewMatch}
            style={styles.smallBtn}
          />
        </View>
      </View>

      {/* 中間：能量數字（畫面正中央） */}
      <View style={styles.mainRow}>
        <View style={styles.center}>
          <Text style={styles.energyLabel}>ENERGY</Text>
          <View style={styles.numberRow}>
            <Text style={[styles.number, energy.energy >= MAX_ENERGY && styles.numberFull]}>
              {energy.energy}
            </Text>
            <Text style={styles.cap}>/ {MAX_ENERGY}</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
          </View>
        </View>
      </View>

      {/* 右邊：＋／− 大掣 */}
      <View style={styles.stepper}>
        <Pressable
          testID="energy-plus"
          accessibilityRole="button"
          accessibilityLabel="能量加一"
          onPress={() => energyDispatch({ type: 'charge', amount: 1 })}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
        >
          <Text style={styles.stepText}>＋</Text>
        </Pressable>
        <Pressable
          testID="energy-minus"
          accessibilityRole="button"
          accessibilityLabel="能量減一"
          onPress={() => energyDispatch({ type: 'blast', amount: 1 })}
          style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
      </View>

      <Text style={styles.note} numberOfLines={1}>
        能量上限 {MAX_ENERGY} 點。後攻開局 +3。
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  badge: {
    color: colors.text,
    fontSize: 13,
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    overflow: 'hidden',
  },
  badgeSecond: {
    color: colors.gold,
    borderColor: colors.gold,
  },
  topActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  smallBtn: {
    minHeight: 52,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  mainRow: {
    flex: 1,
    flexDirection: 'row',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  energyLabel: {
    color: colors.textDim,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 6,
    marginBottom: spacing.xs,
  },
  numberRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  number: {
    color: colors.text,
    fontSize: 120,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  numberFull: {
    color: colors.accent,
  },
  cap: {
    color: colors.textDim,
    fontSize: 24,
    fontWeight: '700',
  },
  barTrack: {
    width: '42%',
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surfaceAlt,
    overflow: 'hidden',
    marginTop: spacing.md,
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: colors.accent,
  },
  stepper: {
    position: 'absolute',
    right: spacing.md,
    top: '50%',
    marginTop: -88, // (80*2 + 16) / 2
    alignItems: 'center',
    gap: spacing.md,
  },
  stepBtn: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.6,
  },
  note: {
    color: colors.textDim,
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
});

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { EnergySettingsModal } from '../components/EnergySettingsModal';
import { useCounters } from '../state/counters';
import { colors, radius, spacing } from '../theme';

/**
 * 能量頁（Tab 1）：
 * - 中間：能量數字
 * - 右邊：上（＋）下（−）大掣調整能量
 * - 頂部：重置能量、設定
 */
export function EnergyScreen() {
  const { energy, settings, updateSettings, resetEnergy, energyDispatch } = useCounters();
  const maxEnergy = settings.maxEnergy;
  const ratio = Math.min(1, Math.max(0, energy.energy / maxEnergy));
  const [settingsOpen, setSettingsOpen] = useState(false);

  const openSettings = () => {
    setSettingsOpen(true);
  };

  return (
    <View style={styles.safe}>
      <View style={styles.topBar}>
        <CounterButton
          label="↺"
          variant="ghost"
          testID="energy-reset"
          accessibilityLabel="重置能量"
          disabled={energy.energy === 0}
          onPress={resetEnergy}
          style={styles.smallBtn}
        />
        <CounterButton
          label="⚙"
          variant="ghost"
          testID="energy-settings"
          accessibilityLabel="設定"
          onPress={openSettings}
          style={styles.smallBtn}
        />
      </View>

      <View style={styles.mainRow}>
        <View style={styles.center}>
          <Text style={styles.energyLabel}>{settings.energyPageLabel}</Text>
          <View style={styles.numberRow}>
            <Text style={[styles.number, energy.energy >= maxEnergy && styles.numberFull]}>
              {energy.energy}
            </Text>
            <Text style={styles.cap}>/ {maxEnergy}</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
          </View>
        </View>
      </View>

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

      {settingsOpen ? (
        <EnergySettingsModal
          visible
          settings={settings}
          onClose={() => setSettingsOpen(false)}
          onSave={updateSettings}
        />
      ) : null}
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
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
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
    marginTop: -88,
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
});

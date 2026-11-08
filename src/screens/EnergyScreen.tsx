import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { EnergySettingsModal } from '../components/EnergySettingsModal';
import { useUiScale } from '../layout/ui-scale';
import { useI18n } from '../i18n';
import { useCountersActions, useEnergy, useSettings } from '../state/counters';
import { colors, radius, spacing } from '../theme';

/** 自訂計數頁：字級／間距隨安全區寬度縮放，版面 flex 貼滿右欄。 */
export function EnergyScreen() {
  const energy = useEnergy();
  const settings = useSettings();
  const { updateSettings, resetEnergy, energyDispatch } = useCountersActions();
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const maxEnergy = settings.maxEnergy;
  const ratio = Math.min(1, Math.max(0, energy.energy / maxEnergy));
  const [settingsOpen, setSettingsOpen] = useState(false);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        safe: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          height: '100%',
          minHeight: 0,
          minWidth: 0,
          backgroundColor: colors.bg,
          overflow: 'hidden',
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(spacing.sm),
          paddingLeft: s(spacing.sm),
          paddingRight: s(spacing.xs),
          paddingTop: 0,
          paddingBottom: s(spacing.xs),
          minHeight: touch(52),
          alignSelf: 'stretch',
          width: '100%',
        },
        headerActions: {
          flexDirection: 'row',
          alignItems: 'center',
          gap: s(spacing.sm),
          flexShrink: 0,
        },
        pageTitle: {
          flex: 1,
          minWidth: 0,
          color: colors.textDim,
          fontSize: s(14),
          fontWeight: '800',
          letterSpacing: s(6),
        },
        smallBtn: {
          minHeight: touch(52),
          paddingVertical: s(spacing.sm),
          paddingHorizontal: s(spacing.lg),
          borderRadius: s(radius.md),
        },
        body: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          minHeight: 0,
        },
        mainRow: {
          flex: 1,
          alignSelf: 'stretch',
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          justifyContent: 'space-between',
          minHeight: 0,
        },
        center: {
          flex: 1,
          alignSelf: 'stretch',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 0,
          paddingHorizontal: s(spacing.sm),
        },
        numberRow: {
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: s(spacing.sm),
          maxWidth: '100%',
        },
        number: {
          color: colors.text,
          fontSize: s(120),
          fontWeight: '900',
          fontVariant: ['tabular-nums'],
        },
        numberFull: {
          color: colors.accent,
        },
        cap: {
          color: colors.textDim,
          fontSize: s(24),
          fontWeight: '700',
        },
        barTrack: {
          width: '42%',
          height: s(8),
          borderRadius: s(4),
          backgroundColor: colors.surfaceAlt,
          overflow: 'hidden',
          marginTop: s(spacing.md),
        },
        barFill: {
          height: '100%',
          borderRadius: s(4),
          backgroundColor: colors.accent,
        },
        stepperCol: {
          flexShrink: 0,
          width: touch(80),
          maxWidth: '22%',
          minWidth: touch(56),
          alignSelf: 'stretch',
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.md),
          paddingRight: 0,
          marginRight: 0,
        },
        stepBtn: {
          width: '100%',
          aspectRatio: 1,
          maxWidth: touch(80),
          minWidth: touch(56),
          minHeight: touch(56),
          borderRadius: s(radius.lg),
          backgroundColor: colors.surfaceAlt,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        },
        stepText: {
          color: colors.text,
          fontSize: s(36),
          fontWeight: '800',
        },
        pressed: {
          opacity: 0.6,
        },
      }),
    [s, touch],
  );

  return (
    <View style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.pageTitle} numberOfLines={1} adjustsFontSizeToFit>
          {settings.energyPageLabel}
        </Text>
        <View style={styles.headerActions}>
          <CounterButton
            label="↺"
            variant="ghost"
            testID="energy-reset"
            accessibilityLabel={t('energy.resetA11y')}
            disabled={energy.energy === 0}
            onPress={resetEnergy}
            style={styles.smallBtn}
            compact
          />
          <CounterButton
            label="⚙"
            variant="ghost"
            testID="energy-settings"
            accessibilityLabel={t('energy.settingsA11y')}
            onPress={() => setSettingsOpen(true)}
            style={styles.smallBtn}
            compact
          />
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.mainRow}>
          <View style={styles.center}>
            <View style={styles.numberRow}>
              <Text
                style={[styles.number, energy.energy >= maxEnergy && styles.numberFull]}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {energy.energy}
              </Text>
              <Text style={styles.cap} adjustsFontSizeToFit numberOfLines={1}>
                / {maxEnergy}
              </Text>
            </View>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
            </View>
          </View>
          <View style={styles.stepperCol}>
            <Pressable
              testID="energy-plus"
              accessibilityRole="button"
              accessibilityLabel={t('energy.incrementA11y', { label: settings.energyPageLabel })}
              onPress={() => energyDispatch({ type: 'charge', amount: 1 })}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
            >
              <Text style={styles.stepText}>＋</Text>
            </Pressable>
            <Pressable
              testID="energy-minus"
              accessibilityRole="button"
              accessibilityLabel={t('energy.decrementA11y', { label: settings.energyPageLabel })}
              onPress={() => energyDispatch({ type: 'blast', amount: 1 })}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.pressed]}
            >
              <Text style={styles.stepText}>−</Text>
            </Pressable>
          </View>
        </View>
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

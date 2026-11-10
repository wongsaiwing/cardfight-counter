import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CounterButton } from '../components/CounterButton';
import { toolbarGlyph } from '../components/toolbar-glyphs';
import { EnergySettingsModal } from '../components/EnergySettingsModal';
import {
  bodyPaneContentPadding,
  counterStageContentPadding,
  useDisplayGutter,
} from '../layout/display-gutter';
import { useUiScale } from '../layout/ui-scale';
import { useI18n } from '../i18n';
import { useCountersActions, useEnergy, useSettings } from '../state/counters';
import { colors, radius, spacing } from '../theme';
import { confirmResetToZero } from '../utils/confirm-reset';

/** 自訂計數頁：字級／間距隨安全區寬度縮放，版面 flex 貼滿右欄。 */
export function EnergyScreen() {
  const energy = useEnergy();
  const settings = useSettings();
  const { updateSettings, resetEnergy, energyDispatch } = useCountersActions();
  const { t } = useI18n();
  const { s, touch } = useUiScale();
  const gutter = useDisplayGutter();
  const maxEnergy = settings.maxEnergy;
  const ratio = Math.min(1, Math.max(0, energy.energy / maxEnergy));
  const atCap = energy.energy >= maxEnergy;
  const atZero = energy.energy <= 0;
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleResetEnergy = () => {
    confirmResetToZero(
      t,
      t('common.resetEnergyMessage', { label: settings.energyPageLabel }),
      resetEnergy,
    );
  };

  const bodyPad = useMemo(() => bodyPaneContentPadding(gutter, s(spacing.sm)), [gutter, s]);
  const counterPad = useMemo(
    () => counterStageContentPadding(gutter, s(spacing.sm)),
    [gutter, s],
  );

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
          overflow: 'hidden',
        },
        inset: {
          flex: 1,
          alignSelf: 'stretch',
          minHeight: 0,
          minWidth: 0,
          paddingLeft: bodyPad.paddingLeft,
          paddingRight: bodyPad.paddingRight,
          paddingTop: bodyPad.paddingTop,
        },
        header: {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: s(spacing.sm),
          paddingLeft: 0,
          paddingRight: 0,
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
          color: colors.text,
          fontSize: s(17),
          fontWeight: '800',
          letterSpacing: 0,
          textAlign: 'center',
          paddingLeft: gutter.textLeading,
          paddingRight: gutter.headerActionsReserve + gutter.textLeading,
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
          position: 'relative',
        },
        counterStage: {
          ...StyleSheet.absoluteFill,
          alignItems: 'center',
          justifyContent: 'center',
          paddingLeft: counterPad.paddingLeft,
          paddingRight: counterPad.paddingRight,
          paddingTop: counterPad.paddingTop,
          paddingBottom: counterPad.paddingBottom,
        },
        stepperCol: {
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: gutter.stepperColumnWidth,
          maxWidth: '22%',
          minWidth: touch(56),
          alignItems: 'center',
          justifyContent: 'center',
          gap: s(spacing.md),
        },
        numberStack: {
          alignItems: 'center',
          justifyContent: 'center',
          maxWidth: '100%',
        },
        capRow: {
          flexDirection: 'row',
          alignItems: 'baseline',
          justifyContent: 'center',
          gap: s(spacing.sm),
          marginTop: s(spacing.xs),
        },
        number: {
          color: colors.text,
          fontSize: s(120),
          fontWeight: '900',
          fontVariant: ['tabular-nums'],
        },
        numberFull: {
          color: colors.textDim,
        },
        fullBadge: {
          color: colors.textDim,
          fontSize: s(17),
          fontWeight: '800',
          textTransform: 'uppercase',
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
        stepTextDisabled: {
          color: colors.textDim,
        },
        stepBtnDisabled: {
          opacity: 0.35,
          backgroundColor: colors.disabled,
        },
        pressed: {
          opacity: 0.6,
        },
      }),
    [
      bodyPad,
      counterPad,
      gutter.headerActionsReserve,
      gutter.stepperColumnWidth,
      gutter.textLeading,
      s,
      touch,
    ],
  );

  return (
    <View style={styles.safe}>
      <View style={styles.inset}>
      <View style={styles.header}>
        <Text style={styles.pageTitle} numberOfLines={1} adjustsFontSizeToFit>
          {settings.energyPageLabel}
        </Text>
        <View style={styles.headerActions}>
          <CounterButton
            label={toolbarGlyph.reset}
            variant="ghost"
            testID="energy-reset"
            accessibilityLabel={t('energy.resetA11y')}
            disabled={energy.energy === 0}
            onPress={handleResetEnergy}
            style={styles.smallBtn}
            compact
          />
          <CounterButton
            label={toolbarGlyph.settings}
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
        <View style={styles.counterStage} pointerEvents="box-none">
          <View style={styles.numberStack}>
            <Text
              testID="energy-digit"
              style={[styles.number, atCap && styles.numberFull]}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {energy.energy}
            </Text>
            <View style={styles.capRow}>
              {atCap ? (
                <Text style={styles.fullBadge} numberOfLines={1}>
                  {t('energy.full')}
                </Text>
              ) : null}
              <Text style={styles.cap} adjustsFontSizeToFit numberOfLines={1}>
                / {maxEnergy}
              </Text>
            </View>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${Math.round(ratio * 100)}%` }]} />
          </View>
        </View>
        <View style={styles.stepperCol}>
            <Pressable
              testID="energy-plus"
              accessibilityRole="button"
              accessibilityState={{ disabled: atCap }}
              accessibilityLabel={t('energy.incrementA11y', { label: settings.energyPageLabel })}
              disabled={atCap}
              onPress={() => energyDispatch({ type: 'charge', amount: 1 })}
              style={({ pressed }) => [
                styles.stepBtn,
                atCap && styles.stepBtnDisabled,
                pressed && !atCap && styles.pressed,
              ]}
            >
              <Text style={[styles.stepText, atCap && styles.stepTextDisabled]}>＋</Text>
            </Pressable>
            <Pressable
              testID="energy-minus"
              accessibilityRole="button"
              accessibilityState={{ disabled: atZero }}
              accessibilityLabel={t('energy.decrementA11y', { label: settings.energyPageLabel })}
              disabled={atZero}
              onPress={() => energyDispatch({ type: 'blast', amount: 1 })}
              style={({ pressed }) => [
                styles.stepBtn,
                atZero && styles.stepBtnDisabled,
                pressed && !atZero && styles.pressed,
              ]}
            >
              <Text style={[styles.stepText, atZero && styles.stepTextDisabled]}>−</Text>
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

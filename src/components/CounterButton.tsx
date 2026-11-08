import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { useUiScale } from '../layout/ui-scale';
import { colors, radius, spacing } from '../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface CounterButtonProps {
  label?: string;
  /** 工具列圖示按鈕（例如 SF Symbol）；有 icon 時唔顯示 label 文字。 */
  icon?: ReactNode;
  sublabel?: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
  /** 頂部工具列等小掣：縮小內邊距同字級 */
  compact?: boolean;
}

export function CounterButton({
  label,
  icon,
  sublabel,
  onPress,
  disabled = false,
  variant = 'secondary',
  style,
  testID,
  accessibilityLabel,
  compact = false,
}: CounterButtonProps) {
  const { s, touch } = useUiScale();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        base: {
          borderRadius: s(radius.md),
          paddingVertical: s(compact ? spacing.sm : spacing.lg),
          paddingHorizontal: s(spacing.md),
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: touch(compact ? 52 : 72),
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        primary: {
          backgroundColor: colors.accent,
          borderColor: colors.accent,
        },
        secondary: {
          backgroundColor: colors.surfaceAlt,
        },
        ghost: {
          backgroundColor: 'transparent',
        },
        danger: {
          backgroundColor: colors.accentSoft,
          borderColor: colors.danger,
        },
        disabled: {
          opacity: 0.35,
        },
        pressed: {
          opacity: 0.7,
        },
        label: {
          color: colors.text,
          fontSize: s(compact ? 20 : 20),
          fontWeight: '700',
        },
        labelPrimary: {
          color: '#000000',
        },
        labelDisabled: {
          color: colors.textDim,
        },
        sublabel: {
          marginTop: 2,
          color: colors.textDim,
          fontSize: s(13),
        },
        sublabelOnPrimary: {
          color: '#3f3f3f',
        },
      }),
    [compact, s, touch],
  );

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label ?? undefined}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[variant],
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {icon ? (
        icon
      ) : label ? (
        <Text
          style={[
            styles.label,
            variant === 'primary' && styles.labelPrimary,
            disabled && styles.labelDisabled,
          ]}
        >
          {label}
        </Text>
      ) : null}
      {sublabel ? (
        <Text
          style={[
            styles.sublabel,
            variant === 'primary' && styles.sublabelOnPrimary,
            disabled && styles.labelDisabled,
          ]}
        >
          {sublabel}
        </Text>
      ) : null}
    </Pressable>
  );
}

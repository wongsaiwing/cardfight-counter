import { useMemo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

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
  /** When set, that tab's centered name is an inline editor instead of a menu. */
  nameEditor?: {
    key: string;
    value: string;
    onChangeText: (value: string) => void;
    onCommit: (value: string) => void;
    accessibilityLabel: string;
  } | null;
  /** Switch and add, only in the gap under the name and above the bottom buttons. */
  profileList?: LeftTabOverlay | null;
}

/**
 * 左欄上下各半。Counter／Token 字同圖示同一列，字喺嗰一列入面垂直置中。
 */
export function LeftTabBar({
  items,
  activeKey,
  onChange,
  tabOverlay = null,
  nameEditor = null,
  profileList = null,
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
        profileList: {
          position: 'absolute',
          left: s(spacing.xs),
          right: s(spacing.xs),
          top: '50%',
          marginTop: line / 2 + s(2),
          bottom: '25%',
          marginBottom: s(2),
          zIndex: 3,
          overflow: 'hidden',
        },
        editorRow: {
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          marginTop: -line / 2,
          zIndex: 4,
        },
        nameInput: {
          flex: 1,
          flexShrink: 1,
          minWidth: 0,
          height: line,
          margin: 0,
          paddingVertical: 0,
          paddingHorizontal: 0,
          color: colors.bg,
          fontSize: s(15),
          fontWeight: '800',
          lineHeight: line,
          backgroundColor: 'transparent',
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
        const editor = nameEditor?.key === item.key ? nameEditor : null;
        const list = profileList?.key === item.key ? profileList.content : null;
        return (
          <View
            key={item.key}
            testID={`rail-tab-${item.key}`}
            style={[
              styles.half,
              !isLast && styles.halfDivider,
              isActive ? styles.halfActive : styles.halfIdle,
            ]}
          >
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={item.label}
              onPress={() => onChange(item.key)}
              style={({ pressed }) => [styles.halfFill, pressed && styles.pressed]}
            >
              <View
                style={[styles.tabBlock, editor ? { opacity: 0 } : null]}
                testID={`rail-tab-stack-${item.key}`}
                pointerEvents={editor ? 'none' : 'auto'}
              >
                <Text
                  testID={editor ? undefined : `rail-tab-icon-${item.key}`}
                  style={[styles.icon, isActive ? styles.iconActive : styles.iconIdle]}
                >
                  {item.icon}
                </Text>
                <Text
                  testID={editor ? undefined : `rail-tab-label-${item.key}`}
                  style={[styles.label, isActive ? styles.labelActive : styles.labelIdle]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                >
                  {item.label}
                </Text>
              </View>
            </Pressable>
            {editor ? (
              <View style={[styles.tabBlock, styles.editorRow]} pointerEvents="box-none">
                <Text
                  testID={`rail-tab-icon-${item.key}`}
                  style={[styles.icon, isActive ? styles.iconActive : styles.iconIdle]}
                >
                  {item.icon}
                </Text>
                <TextInput
                  testID="profile-name-input"
                  value={editor.value}
                  onChangeText={editor.onChangeText}
                  onEndEditing={(event) => editor.onCommit(event.nativeEvent.text)}
                  onSubmitEditing={(event) => editor.onCommit(event.nativeEvent.text)}
                  accessibilityLabel={editor.accessibilityLabel}
                  style={styles.nameInput}
                  maxLength={24}
                  returnKeyType="done"
                  numberOfLines={1}
                />
              </View>
            ) : null}
            {list ? (
              <View testID="profile-action-list" style={styles.profileList}>
                {list}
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

import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { C, radius } from '@/constants/theme';

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.ink }}
      contentContainerStyle={[styles.screen, style]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View>
      <Text style={styles.title}>{children}</Text>
      {sub ? <Text style={styles.sub}>{sub}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type BtnVariant = 'primary' | 'ghost' | 'gold' | 'muted' | 'danger';

export function Button({
  label,
  variant = 'primary',
  small,
  style,
  textStyle,
  ...rest
}: PressableProps & {
  label: string;
  variant?: BtnVariant;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}) {
  const pad = small ? styles.btnSmall : styles.btn;
  const content = (
    <Text style={[styles.btnText, small && { fontSize: 14 }, variantText[variant], textStyle]}>{label}</Text>
  );
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      style={({ pressed }) => [
        { opacity: rest.disabled ? 0.5 : pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}>
      {variant === 'primary' ? (
        <LinearGradient colors={[C.pri, C.pri2]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[pad, styles.btnBase]}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[pad, styles.btnBase, variantBox[variant]]}>{content}</View>
      )}
    </Pressable>
  );
}

const variantBox: Record<Exclude<BtnVariant, 'primary'>, ViewStyle> = {
  ghost: { backgroundColor: 'rgba(139,92,246,0.2)', borderWidth: 1, borderColor: 'rgba(139,92,246,0.5)' },
  gold: { backgroundColor: 'rgba(251,191,36,0.15)', borderWidth: 1, borderColor: 'rgba(251,191,36,0.4)' },
  muted: { backgroundColor: C.line },
  danger: { backgroundColor: 'rgba(239,68,68,0.12)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.35)' },
};
const variantText: Record<BtnVariant, TextStyle> = {
  primary: { color: '#fff' },
  ghost: { color: C.soft },
  gold: { color: C.gold },
  muted: { color: C.soft },
  danger: { color: '#fca5a5' },
};

export function Bar({ value, color = C.pri, height = 6, style }: { value: number; color?: string; height?: number; style?: StyleProp<ViewStyle> }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={[{ height, borderRadius: height, backgroundColor: C.ink, overflow: 'hidden' }, style]}>
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color }} />
    </View>
  );
}

export function Field({ label, style, ...rest }: TextInputProps & { label?: string }) {
  return (
    <View style={{ gap: 4 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput placeholderTextColor={C.faint} {...rest} style={[styles.input, style]} />
    </View>
  );
}

export function Chip({ children, active, onPress }: { children: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && { backgroundColor: C.pri, borderColor: C.pri }]}>
      <Text style={[styles.chipText, active && { color: '#fff' }]}>{children}</Text>
    </Pressable>
  );
}

export function Empty({ children }: { children: string }) {
  return <Text style={styles.empty}>{children}</Text>;
}

export const styles = StyleSheet.create({
  screen: { padding: 16, gap: 16, paddingBottom: 32, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { color: C.text, fontSize: 21, fontWeight: '800' },
  sub: { color: C.muted, fontSize: 14, marginTop: 2 },
  h3: { color: C.text, fontSize: 16, fontWeight: '700' },
  section: { color: C.muted, fontSize: 14, fontWeight: '700' },
  small: { color: C.muted, fontSize: 14 },
  tiny: { color: C.muted, fontSize: 13 },
  text: { color: C.text, fontSize: 16 },
  card: { backgroundColor: C.panel, borderColor: C.line, borderWidth: 1, borderRadius: radius.lg, padding: 14 },
  btnBase: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  btn: { paddingVertical: 14, paddingHorizontal: 18 },
  btnSmall: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: radius.sm },
  btnText: { fontWeight: '700', fontSize: 17 },
  label: { color: C.muted, fontSize: 14 },
  input: {
    backgroundColor: C.panel,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: C.text,
    fontSize: 16,
  },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, borderWidth: 1, borderColor: C.line, backgroundColor: C.panel },
  chipText: { color: C.muted, fontSize: 14, fontWeight: '700' },
  empty: { color: C.faint, fontSize: 14, textAlign: 'center', paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(139,92,246,0.2)', alignItems: 'center', justifyContent: 'center' },
});

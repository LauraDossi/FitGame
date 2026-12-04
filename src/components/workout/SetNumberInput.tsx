import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { C } from '@/constants/theme';

/**
 * Campo de carga/repetições de uma série no treino em andamento.
 * Aceita digitação parcial ("82," ou vazio) sem perder o valor salvo.
 */
export function SetNumberInput({ value, onChange, label, decimal }: { value: number; onChange: (n: number) => void; label: string; decimal?: boolean }) {
  // Enquanto o campo está em foco mostra o texto digitado; fora dele, o valor salvo.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <TextInput
      value={draft ?? String(value)}
      accessibilityLabel={label}
      keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
      selectTextOnFocus
      onFocus={() => setDraft(String(value))}
      onChangeText={(t) => {
        setDraft(t);
        const n = parseFloat(t.replace(',', '.'));
        if (Number.isFinite(n) && n >= 0) onChange(decimal ? n : Math.round(n));
      }}
      onBlur={() => setDraft(null)}
      style={s.num}
    />
  );
}

const s = StyleSheet.create({
  num: {
    width: 64,
    backgroundColor: C.ink,
    borderColor: C.line,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    textAlign: 'center',
    color: C.text,
    fontWeight: '700',
    fontSize: 15,
  },
});

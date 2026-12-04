import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Field, Screen } from '@/components/ui';
import { C } from '@/constants/theme';
import { DEMO_USER } from '@/game/data';
import { requestPasswordReset } from '@/services/account';
import { useGame } from '@/state/context';

export default function LoginScreen() {
  const { login, register, loadError } = useGame();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [user, setUser] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  // Tela de "esqueci minha senha" e a confirmação de envio.
  const [resetting, setResetting] = useState(false);
  const [sent, setSent] = useState('');
  const isReg = mode === 'register';

  const switchMode = (m: typeof mode) => {
    setMode(m);
    setError('');
    setResetting(false);
    setSent('');
  };

  const sendReset = async () => {
    setBusy(true);
    setError('');
    setSent('');
    const err = await requestPasswordReset(user);
    setBusy(false);
    if (err) setError(err);
    else
      setSent(
        'Se houver uma conta com esse usuário, enviamos um link para o e-mail dela. Confira também a caixa de spam.',
      );
  };

  const submit = async () => {
    setBusy(true);
    const err = isReg ? await register(user, email, pass) : await login(user, pass);
    setBusy(false);
    if (err) setError(err);
  };

  const fillDemo = () => {
    switchMode('login');
    setUser(DEMO_USER.user);
    setPass(DEMO_USER.pass);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ink }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ paddingTop: insets.top + 32, flexGrow: 1, gap: 12 }}>
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <View style={s.logoBox}>
            <Image source={require('../../assets/images/logo.jpg')} style={s.logo} accessibilityLabel="Logo FitGame" />
          </View>
          <Text style={s.brand}>FitGame</Text>
          <Text style={s.tagline}>Transforme seu treino em um RPG épico</Text>
        </View>

        {resetting ? (
          <>
            <Text style={s.resetTitle}>Esqueci minha senha</Text>
            <Text style={s.resetText}>
              Digite seu nome de usuário. Vamos mandar um link para o e-mail cadastrado na conta para você criar uma senha nova.
            </Text>
            <Field
              label="Nome de usuário"
              value={user}
              onChangeText={setUser}
              autoCapitalize="none"
              autoCorrect={false}
              onSubmitEditing={sendReset}
            />
            <Text style={s.error}>{error}</Text>
            {sent ? <Text style={s.sent}>✉️ {sent}</Text> : null}
            <Button label={busy ? 'Enviando…' : 'Enviar link de redefinição'} onPress={sendReset} disabled={busy} />
            <Pressable onPress={() => switchMode('login')} hitSlop={8} style={{ alignSelf: 'center', paddingVertical: 8 }}>
              <Text style={s.link}>← Voltar para entrar</Text>
            </Pressable>
          </>
        ) : (
          <>
            <View style={s.tabs}>
              {(['login', 'register'] as const).map((m) => (
                <Pressable key={m} onPress={() => switchMode(m)} style={[s.tab, mode === m && { backgroundColor: C.pri }]}>
                  <Text style={[s.tabText, mode === m && { color: '#fff' }]}>{m === 'login' ? 'Entrar' : 'Criar conta'}</Text>
                </Pressable>
              ))}
            </View>

            {isReg && (
              <Field
                label="E-mail"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
            )}
            <Field
              label="Nome de usuário"
              value={user}
              onChangeText={setUser}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={isReg ? 'username-new' : 'username'}
            />
            <Field
              label="Senha"
              value={pass}
              onChangeText={setPass}
              secureTextEntry
              autoComplete={isReg ? 'new-password' : 'current-password'}
              onSubmitEditing={submit}
            />
            {!isReg && (
              <Pressable
                onPress={() => {
                  setResetting(true);
                  setError('');
                }}
                hitSlop={8}
                style={{ alignSelf: 'flex-end' }}>
                <Text style={s.link}>Esqueci minha senha</Text>
              </Pressable>
            )}
            <Text style={s.error}>{error || loadError}</Text>
            <Button
              label={busy ? 'Aguarde…' : isReg ? 'Criar conta e começar' : 'Entrar na aventura'}
              onPress={submit}
              disabled={busy}
            />
          </>
        )}

        <Pressable onPress={fillDemo} style={{ marginTop: 'auto', paddingTop: 16 }}>
          <Text style={s.demo}>
            Conta de teste: {DEMO_USER.user} / {DEMO_USER.pass} <Text style={{ color: C.soft }}>· usar</Text>
          </Text>
        </Pressable>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  logoBox: {
    width: 112,
    height: 112,
    borderRadius: 28,
    backgroundColor: '#fff',
    padding: 6,
    shadowColor: C.pri,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  logo: { width: '100%', height: '100%', borderRadius: 22 },
  brand: { color: C.text, fontSize: 34, fontWeight: '800', marginTop: 16 },
  tagline: { color: C.muted, fontSize: 16, marginTop: 4 },
  tabs: { flexDirection: 'row', backgroundColor: C.panel, padding: 4, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabText: { color: C.muted, fontSize: 14, fontWeight: '700' },
  error: { color: C.red, fontSize: 14, minHeight: 16 },
  demo: { color: C.faint, fontSize: 14, textAlign: 'center' },
  link: { color: C.soft, fontSize: 14, fontWeight: '700' },
  resetTitle: { color: C.text, fontSize: 21, fontWeight: '800' },
  resetText: { color: C.muted, fontSize: 14 },
  sent: { color: '#69db7c', fontSize: 14, lineHeight: 20 },
});

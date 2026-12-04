import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** Vibração curta de resposta ao toque (não existe na web). */
export const haptic = (kind: 'tap' | 'success' | 'error' = 'tap') => {
  if (Platform.OS === 'web') return;
  if (kind === 'tap') Haptics.selectionAsync();
  else
    Haptics.notificationAsync(
      kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
    );
};

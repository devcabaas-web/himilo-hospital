import { createClient, memoryStorage } from '@biltme/backend';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const bilt = createClient(
  process.env.EXPO_PUBLIC_BILT_URL!,
  process.env.EXPO_PUBLIC_BILT_ANON_KEY!,
  {
    auth: {
      storage:
        Platform.OS === 'web'
          ? memoryStorage()
          : {
              getItem: SecureStore.getItemAsync,
              setItem: SecureStore.setItemAsync,
              removeItem: SecureStore.deleteItemAsync,
            },
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  },
);

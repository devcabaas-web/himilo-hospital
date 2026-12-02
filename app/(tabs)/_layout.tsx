import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useUniwind } from 'uniwind';
export default function TabLayout() {
  const { theme } = useUniwind();
  return (
    <>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <Slot />
    </>
  );
}

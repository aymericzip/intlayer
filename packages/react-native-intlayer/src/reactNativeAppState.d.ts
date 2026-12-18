/**
 * The part of `react-native` this package uses. The workspace does not
 * install React Native: the application provides it (Expo).
 */
declare module 'react-native' {
  export const AppState: {
    addEventListener: (
      type: 'change',
      listener: (state: 'active' | 'background' | 'inactive' | string) => void
    ) => { remove: () => void };
  };
}

// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SymbolViewProps, SymbolWeight } from 'expo-symbols';
import { ComponentProps } from 'react';
import { OpaqueColorValue, type StyleProp, type TextStyle } from 'react-native';

type IconMapping = Partial<Record<SymbolViewProps['name'], ComponentProps<typeof MaterialIcons>['name']>>;
type IconSymbolName = keyof typeof MAPPING;

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'plus.circle.fill': 'add-circle',
  'chart.bar.fill': 'bar-chart',
  'person.fill': 'person',
  'person.crop.circle.fill': 'account-circle',
  'doc.text.fill': 'description',
  'checkmark.circle.fill': 'check-circle',
  'doc.text.magnifyingglass': 'manage-search',
  'chart.pie.fill': 'pie-chart',
  'calendar': 'event',
  'pencil': 'edit',
  'location.fill': 'location-on',
  'envelope.fill': 'email',
  'phone.fill': 'phone',
  'briefcase.fill': 'work',
  'star.fill': 'star',
  'line.3.horizontal': 'menu',
  'doc.on.doc.fill': 'content-copy',
  'magnifyingglass': 'search',
  'person.crop.circle.badge.exclam': 'error',
  'person.crop.circle.badge.questionmark': 'help-outline',
} as IconMapping;

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name] as any} style={style} />;
}

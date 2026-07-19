import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DrawerActions } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import * as Contacts from 'expo-contacts';
import { useNavigation } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ─── Contact List Item ────────────────────────────────────────────────────────

const ContactItem = React.memo(({
  contact, isDark, themeColors
}: {
  contact: Contacts.Contact; isDark: boolean; themeColors: any;
}) => {
  const cardBg = isDark ? '#1E293B' : '#F8FAFC';
  const text = isDark ? '#F1F5F9' : '#0F172A';
  const muted = isDark ? '#64748B' : '#94A3B8';

  const name = contact.name || 'Unknown Contact';
  const phone = contact.phoneNumbers && contact.phoneNumbers.length > 0
    ? contact.phoneNumbers[0].number
    : null;

  const initials = name
    .split(' ')
    .filter(w => w.length > 0)
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';

  const copyNumber = async () => {
    if (phone) {
      await Clipboard.setStringAsync(phone);
      Alert.alert('Copied', `Number ${phone} copied to clipboard`);
    }
  };

  return (
    <View style={[styles.contactCard, { backgroundColor: cardBg }]}>
      {/* Avatar */}
      <View style={[styles.avatar, { backgroundColor: `${themeColors.tint}22` }]}>
        <Text style={[styles.avatarText, { color: themeColors.tint }]}>{initials}</Text>
      </View>

      {/* Info */}
      <View style={styles.contactInfo}>
        <Text style={[styles.contactName, { color: text }]} numberOfLines={1}>{name}</Text>
        {phone ? (
          <Text style={[styles.contactPhone, { color: muted }]}>{phone}</Text>
        ) : (
          <Text style={[styles.contactPhone, { color: '#EF4444', fontStyle: 'italic' }]}>No Number</Text>
        )}
      </View>

      {/* Copy Action */}
      <Pressable
        style={({ pressed }) => [
          styles.copyBtn,
          { backgroundColor: phone ? `${themeColors.tint}15` : isDark ? '#334155' : '#E2E8F0' },
          pressed && phone && { opacity: 0.6 }
        ]}
        disabled={!phone}
        onPress={copyNumber}
      >
        <IconSymbol name="doc.on.doc.fill" size={16} color={phone ? themeColors.tint : muted} />
      </Pressable>
    </View>
  );
});

// ─── Main Screen ──────────────────────────────────────────────────────────────

export default function ContactsScreen() {
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const themeColors = Colors[colorScheme ?? 'light'];
  const text = isDark ? '#F1F5F9' : '#0F172A';
  const muted = isDark ? '#64748B' : '#94A3B8';
  const [permissionStatus, setPermissionStatus] = useState<Contacts.PermissionStatus | null>(null);

  const requestPermission = useCallback(async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    setPermissionStatus(status);
  }, []);
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch Contacts
  const fetchContacts = useCallback(async () => {
    if (permissionStatus !== 'granted') return;

    try {
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers],
        sort: Contacts.SortTypes.FirstName,
      });
      setContacts(data);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to fetch contacts');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [permissionStatus]);

  // Initial fetch and permission handling
  useEffect(() => {
    (async () => {
      setLoading(true);
      if (!permissionStatus) {
        const { status } = await Contacts.getPermissionsAsync();
        if (status === 'undetermined') {
          await requestPermission();
        } else {
          setPermissionStatus(status);
        }
      } else if (permissionStatus === 'granted') {
        await fetchContacts();
      } else {
        setLoading(false);
      }
    })();
  }, [permissionStatus, requestPermission, fetchContacts]);

  // Pull to refresh handler
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchContacts();
  }, [fetchContacts]);

  // Filter contacts based on search query
  const filteredContacts = useMemo(() => {
    if (!search.trim()) return contacts;
    return contacts.filter(c =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.phoneNumbers?.some(p => p.number?.includes(search))
    );
  }, [contacts, search]);

  // Render Permission Required State
  if (permissionStatus && permissionStatus !== 'granted') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: themeColors.background }]}>
        <View style={styles.header}>
          <Pressable style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.7 }]} onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <IconSymbol name="line.3.horizontal" size={24} color={text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: text }]}>Contacts</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.emptyContainer}>
          <IconSymbol name="person.crop.circle.badge.exclam" size={64} color={muted} />
          <Text style={[styles.emptyTitle, { color: text }]}>Permission Required</Text>
          <Text style={[styles.emptyText, { color: muted }]}>
            Survey App needs permission to access your contacts to display them here.
          </Text>
          <Pressable
            style={[styles.permissionBtn, { backgroundColor: themeColors.tint }]}
            onPress={requestPermission}
          >
            <Text style={styles.permissionBtnText}>Grant Permission</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={[styles.safe, { backgroundColor: themeColors.background }]}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.7 }]}
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          >
            <IconSymbol name="line.3.horizontal" size={24} color={text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: text }]}>Contacts</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          {/* Search Bar */}
          <View style={[styles.searchContainer, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
            <IconSymbol name="magnifyingglass" size={18} color={muted} />
            <TextInput
              style={[styles.searchInput, { color: text }]}
              placeholder="Search contacts..."
              placeholderTextColor={muted}
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          {/* Counter */}
          {!loading && (
            <Text style={[styles.counterText, { color: muted }]}>
              {filteredContacts.length} {filteredContacts.length === 1 ? 'Contact' : 'Contacts'}
            </Text>
          )}

          {/* List */}
          {loading ? (
            <View style={styles.emptyContainer}>
              <ActivityIndicator size="large" color={themeColors.tint} />
            </View>
          ) : (
            <FlatList
              data={filteredContacts}
              keyExtractor={(item, index) => ((item as any).id ? String((item as any).id) : String(index))}
              contentContainerStyle={styles.listContent}
              renderItem={({ item }) => (
                <ContactItem contact={item} isDark={isDark} themeColors={themeColors} />
              )}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={themeColors.tint} />
              }
              ListEmptyComponent={() => (
                <View style={styles.emptyContainer}>
                  <IconSymbol name="person.crop.circle.badge.questionmark" size={54} color={muted} />
                  <Text style={[styles.emptyTitle, { color: text, marginTop: 12 }]}>No Contacts Found</Text>
                  <Text style={[styles.emptyText, { color: muted }]}>
                    {search ? `No results for "${search}"` : "Your address book is empty."}
                  </Text>
                </View>
              )}
            />
          )}
        </View>

      </SafeAreaView>
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(150,150,150,0.1)',
  },
  menuBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '800', flex: 1, marginLeft: 4 },

  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },

  // Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    marginBottom: 12,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 16, height: '100%' },

  counterText: { fontSize: 13, fontWeight: '600', marginBottom: 12, marginLeft: 4 },

  // List
  listContent: { paddingBottom: 40 },

  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    gap: 14,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 18, fontWeight: '700' },
  contactInfo: { flex: 1, justifyContent: 'center' },
  contactName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  contactPhone: { fontSize: 13, fontWeight: '500' },
  copyBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Empty State
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    marginTop: 40,
  },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  emptyText: { fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  permissionBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  permissionBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});

import { useContext } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Image } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { SurveyContext } from "./surveyContext";
import { useNavigation } from "expo-router";
import { DrawerActions } from "@react-navigation/native";
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HistoryScreen() {
  const { survey } = useContext(SurveyContext);
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const themeColors = Colors[colorScheme ?? 'light'];

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':   return { bg: 'rgba(239,68,68,0.12)',   text: '#EF4444' };
      case 'medium': return { bg: 'rgba(245,158,11,0.12)',  text: '#F59E0B' };
      case 'low':    return { bg: 'rgba(16,185,129,0.12)',  text: '#10B981' };
      default:       return { bg: 'rgba(148,163,184,0.12)', text: '#94A3B8' };
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      <ScrollView contentContainerStyle={styles.container}>

        {/* Page title */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.6 }]}
          >
            <IconSymbol name="line.3.horizontal" size={24} color={themeColors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>History</Text>
          <View style={[styles.countBadge, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
            <Text style={[styles.countBadgeText, { color: themeColors.tint }]}>
              {survey.length}
            </Text>
          </View>
        </View>

        {/* Summary card */}
        <View style={styles.summaryCard}>
          <View>
            <Text style={styles.summaryLabel}>Total Surveys</Text>
            <Text style={styles.summaryValue}>{survey.length}</Text>
          </View>
          <IconSymbol name="chart.pie.fill" size={48} color="rgba(255,255,255,0.2)" />
        </View>

        {/* List */}
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>All Surveys</Text>

        {survey.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
            <IconSymbol name="doc.text.magnifyingglass" size={40} color="#94A3B8" />
            <Text style={styles.emptyStateTitle}>No Reports Found</Text>
            <Text style={styles.emptyStateText}>You haven't submitted any surveys yet.</Text>
          </View>
        ) : (
          [...survey].reverse().map((item: any, index: number) => {
            const pColor = getPriorityColor(item.priority);
            return (
              <View
                key={item.id || index}
                style={[styles.card, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}
              >
                {/* Photo preview */}
                {item.photoUri && (
                  <Image
                    source={{ uri: item.photoUri }}
                    style={styles.cardPhoto}
                  />
                )}

                {/* Card header */}
                <View style={styles.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.siteName, { color: themeColors.text }]}>{item.siteName}</Text>
                    <Text style={styles.clientName}>{item.clientName}</Text>
                  </View>
                  <View style={[styles.priorityBadge, { backgroundColor: pColor.bg }]}>
                    <Text style={[styles.priorityText, { color: pColor.text }]}>{item.priority}</Text>
                  </View>
                </View>

                <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)' }]} />

                {item.description ? (
                  <Text style={[styles.description, { color: isDark ? '#CBD5E1' : '#475569' }]} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}

                {/* Location row */}
                {item.location?.address?.formattedAddress ? (
                  <View style={styles.infoRow}>
                    <Text style={styles.infoIcon}>📍</Text>
                    <Text style={styles.infoText} numberOfLines={1}>
                      {item.location.address.formattedAddress}
                    </Text>
                  </View>
                ) : null}

                {/* Date row */}
                <View style={styles.infoRow}>
                  <IconSymbol name="calendar" size={14} color="#94A3B8" />
                  <Text style={styles.infoText}>{item.date}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 48 },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingVertical: 8,
  },
  menuBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { fontSize: 22 },
  headerTitle: { fontSize: 28, fontWeight: '800', flex: 1, marginLeft: 4 },
  countBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  countBadgeText: { fontSize: 16, fontWeight: '700' },

  summaryCard: {
    backgroundColor: '#8B5CF6',
    borderRadius: 20,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  summaryLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '500' },
  summaryValue: { color: '#ffffff', fontSize: 36, fontWeight: 'bold', marginTop: 4 },

  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },

  emptyState: {
    alignItems: 'center', justifyContent: 'center',
    padding: 40, borderRadius: 16, gap: 12,
  },
  emptyStateTitle: { color: '#64748B', fontSize: 18, fontWeight: '600', marginTop: 8 },
  emptyStateText: { color: '#94A3B8', fontSize: 14, textAlign: 'center' },

  card: { borderRadius: 16, marginBottom: 16, overflow: 'hidden' },
  cardPhoto: { width: '100%', height: 160, resizeMode: 'cover' },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', padding: 16, paddingBottom: 12,
  },
  siteName: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  clientName: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  priorityBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  priorityText: { fontSize: 12, fontWeight: '700' },

  divider: { height: 1, marginHorizontal: 16 },

  description: {
    fontSize: 14, lineHeight: 20,
    marginHorizontal: 16, marginVertical: 10,
  },
  infoRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 6, paddingHorizontal: 16, paddingBottom: 10,
  },
  infoIcon: { fontSize: 13 },
  infoText: { fontSize: 13, color: '#94A3B8', fontWeight: '500', flex: 1 },
});

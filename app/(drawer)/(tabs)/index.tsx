import { useContext } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { SurveyContext } from "./surveyContext";
import { useRouter } from "expo-router";
import { useNavigation } from "expo-router";
import { DrawerActions } from "@react-navigation/native";
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function DashboardScreen() {
  const { count, student, survey } = useContext(SurveyContext);
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const themeColors = Colors[colorScheme ?? 'light'];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: 20, paddingTop: 10 }]}>
        <Pressable
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
          style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.6 }]}
        >
          <IconSymbol name="line.3.horizontal" size={24} color={themeColors.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>Dashboard</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View>
            <Text style={styles.welcomeSubtitle}>Welcome back,</Text>
            <Text style={styles.welcomeTitle}>{student.name}!</Text>
          </View>
          <View style={styles.studentDetails}>
            <View style={styles.detailBadge}>
              <IconSymbol name="person.fill" size={14} color="#ffffff" />
              <Text style={styles.detailText}>Age {student.age}</Text>
            </View>
            <View style={styles.detailBadge}>
              <IconSymbol name="house.fill" size={14} color="#ffffff" />
              <Text style={styles.detailText}>{student.add}</Text>
            </View>
          </View>
        </View>

        {/* Survey Count */}
        <View style={[styles.metricCard, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]}>
          <View style={styles.metricIconContainer}>
            <IconSymbol name="doc.text.fill" size={24} color={themeColors.tint} />
          </View>
          <View>
            <Text style={[styles.metricLabel, { color: themeColors.text }]}>Today's Surveys</Text>
            <Text style={[styles.metricValue, { color: themeColors.text }]}>{count}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Quick Actions</Text>
        <View style={styles.actionGrid}>
          <Pressable
            style={({ pressed }) => [styles.actionCard, styles.actionCardPrimary, pressed && { opacity: 0.8 }]}
            onPress={() => router.push('/create')}
          >
            <IconSymbol name="plus.circle.fill" size={28} color="#ffffff" />
            <Text style={styles.actionCardText}>Start Survey</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.actionCard, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }, pressed && { opacity: 0.8 }]}
            onPress={() => router.push('/history')}
          >
            <IconSymbol name="chart.bar.fill" size={28} color={themeColors.text} />
            <Text style={[styles.actionCardText, { color: themeColors.text }]}>View History</Text>
          </Pressable>
        </View>

        {/* Recent Surveys */}
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Recent Surveys</Text>
        {survey.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
            <IconSymbol name="doc.text.magnifyingglass" size={32} color="#94A3B8" />
            <Text style={styles.emptyStateText}>No surveys taken yet.</Text>
          </View>
        ) : (
          survey.slice().reverse().slice(0, 5).map((item: any, index: number) => (
            <View key={index} style={[styles.surveyItem, { backgroundColor: isDark ? '#1E293B' : '#F8FAFC' }]}>
              <IconSymbol name="checkmark.circle.fill" size={20} color="#10B981" />
              <View style={{ flex: 1 }}>
                <Text style={[styles.surveyItemText, { color: themeColors.text }]}>
                  {item.siteName || `Survey #${index + 1}`}
                </Text>
                {item.clientName && (
                  <Text style={[styles.surveyItemSubText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
                    {item.clientName}
                  </Text>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    padding: 20,
    paddingTop: 0,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingVertical: 8,
  },
  menuBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 28, fontWeight: '800', flex: 1, marginLeft: 4 },
  welcomeCard: {
    backgroundColor: '#0EA5E9',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  welcomeSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '500' },
  welcomeTitle: { color: '#ffffff', fontSize: 28, fontWeight: 'bold', marginTop: 4 },
  studentDetails: { flexDirection: 'row', marginTop: 16, gap: 12 },
  detailBadge: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12, gap: 6,
  },
  detailText: { color: '#ffffff', fontSize: 14, fontWeight: '600' },
  metricCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: 20, borderRadius: 16, marginBottom: 24,
  },
  metricIconContainer: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: 'rgba(14, 165, 233, 0.1)',
    justifyContent: 'center', alignItems: 'center',
    marginRight: 16,
  },
  metricLabel: { fontSize: 14, fontWeight: '500', opacity: 0.7 },
  metricValue: { fontSize: 32, fontWeight: 'bold', marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16 },
  actionGrid: { flexDirection: 'row', gap: 16, marginBottom: 28 },
  actionCard: {
    flex: 1, padding: 20, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 12,
  },
  actionCardPrimary: { backgroundColor: '#10B981' },
  actionCardText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  emptyState: {
    alignItems: 'center', justifyContent: 'center',
    padding: 32, borderRadius: 16, gap: 12,
  },
  emptyStateText: { color: '#94A3B8', fontSize: 15, fontWeight: '500' },
  surveyItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, borderRadius: 12, marginBottom: 10, gap: 12,
  },
  surveyItemText: { fontSize: 16, fontWeight: '600' },
  surveyItemSubText: { fontSize: 13, marginTop: 2 },
});

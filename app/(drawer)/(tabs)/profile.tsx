import React, { useContext, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  Pressable, TextInput, Modal, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { SurveyContext } from './surveyContext';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

// ─── Types ───────────────────────────────────────────────────────────────────

interface EditField {
  key: string;
  label: string;
  icon: any;
  value: string;
  keyboard?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ name, size = 90 }: { name: string; size?: number }) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  return (
    <View style={[avatarStyles.ring, { width: size + 8, height: size + 8, borderRadius: (size + 8) / 2 }]}>
      <View style={[avatarStyles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
        <Text style={[avatarStyles.initials, { fontSize: size * 0.38 }]}>{initials}</Text>
      </View>
    </View>
  );
}
const avatarStyles = StyleSheet.create({
  ring: {
    borderWidth: 2.5,
    borderColor: '#0EA5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  circle: {
    backgroundColor: 'rgba(14,165,233,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { color: '#38BDF8', fontWeight: '800', letterSpacing: 1 },
});

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ value, label, color, icon }: {
  value: string | number; label: string; color: string; icon: any;
}) {
  return (
    <View style={[statStyles.card, { borderColor: `${color}30`, backgroundColor: `${color}0f` }]}>
      <IconSymbol name={icon} size={20} color={color} />
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}
const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 4,
  },
  value: { fontSize: 22, fontWeight: '800', marginTop: 2 },
  label: { fontSize: 11, color: '#94A3B8', fontWeight: '500', textAlign: 'center' },
});

// ─── Info Row ─────────────────────────────────────────────────────────────────

function InfoRow({ icon, label, value, onPress, isDark }: {
  icon: any; label: string; value: string; onPress?: () => void; isDark: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        infoStyles.row,
        { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.025)' },
        pressed && onPress && { opacity: 0.7 },
      ]}
      onPress={onPress}
    >
      <View style={infoStyles.iconBox}>
        <IconSymbol name={icon} size={18} color="#0EA5E9" />
      </View>
      <View style={infoStyles.text}>
        <Text style={infoStyles.label}>{label}</Text>
        <Text style={[infoStyles.value, { color: isDark ? '#CBD5E1' : '#1E293B' }]}>{value || '—'}</Text>
      </View>
      {onPress && <IconSymbol name="pencil" size={16} color="#94A3B8" />}
    </Pressable>
  );
}
const infoStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    marginBottom: 8,
    gap: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(14,165,233,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  label: { fontSize: 11, color: '#94A3B8', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 },
  value: { fontSize: 15, fontWeight: '600', marginTop: 2 },
});

// ─── Edit Modal ───────────────────────────────────────────────────────────────

function EditModal({ field, visible, onSave, onClose, isDark }: {
  field: EditField | null;
  visible: boolean;
  onSave: (key: string, value: string) => void;
  onClose: () => void;
  isDark: boolean;
}) {
  const [draft, setDraft] = useState(field?.value ?? '');

  React.useEffect(() => {
    setDraft(field?.value ?? '');
  }, [field]);

  if (!field) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={editStyles.overlay}>
        <View style={[editStyles.sheet, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
          {/* Header */}
          <View style={editStyles.header}>
            <Text style={[editStyles.title, { color: isDark ? '#F1F5F9' : '#0F172A' }]}>
              Edit {field.label}
            </Text>
            <Pressable onPress={onClose} style={editStyles.closeBtn}>
              <Text style={editStyles.closeBtnText}>✕</Text>
            </Pressable>
          </View>

          {/* Input */}
          <View style={[editStyles.inputWrapper, { backgroundColor: isDark ? '#0F172A' : '#F1F5F9' }]}>
            <IconSymbol name={field.icon} size={18} color="#0EA5E9" />
            <TextInput
              value={draft}
              onChangeText={setDraft}
              style={[editStyles.input, { color: isDark ? '#F1F5F9' : '#0F172A' }]}
              keyboardType={field.keyboard ?? 'default'}
              autoFocus
              selectionColor="#0EA5E9"
              placeholderTextColor="#94A3B8"
            />
          </View>

          {/* Actions */}
          <View style={editStyles.actions}>
            <Pressable
              style={({ pressed }) => [editStyles.cancelBtn, { backgroundColor: isDark ? '#334155' : '#E2E8F0' }, pressed && { opacity: 0.7 }]}
              onPress={onClose}
            >
              <Text style={[editStyles.cancelText, { color: isDark ? '#CBD5E1' : '#475569' }]}>Cancel</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [editStyles.saveBtn, pressed && { opacity: 0.85 }]}
              onPress={() => {
                if (!draft.trim()) { Alert.alert('Required', `${field.label} cannot be empty.`); return; }
                onSave(field.key, draft.trim());
              }}
            >
              <Text style={editStyles.saveText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
const editStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  sheet: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(148,163,184,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  closeBtnText: { color: '#94A3B8', fontSize: 16 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, paddingHorizontal: 14, gap: 10,
    marginBottom: 20,
  },
  input: { flex: 1, height: 50, fontSize: 16, fontWeight: '500' },
  actions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontSize: 15, fontWeight: '600' },
  saveBtn: {
    flex: 1, height: 48, borderRadius: 14,
    backgroundColor: '#0EA5E9',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0EA5E9', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6,
  },
  saveText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});

// ─── Main Profile Screen ──────────────────────────────────────────────────────

export default function ProfileScreen() {
  const { student, setStudent, survey, count } = useContext(SurveyContext);
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const themeColors = Colors[colorScheme ?? 'light'];

  const [editField, setEditField] = useState<EditField | null>(null);
  const [editVisible, setEditVisible] = useState(false);

  // Compute stats
  const highPriority = survey.filter((s: any) => s.priority?.toLowerCase() === 'high').length;
  const withPhoto    = survey.filter((s: any) => s.photoUri).length;

  const openEdit = (field: EditField) => {
    setEditField(field);
    setEditVisible(true);
  };

  const handleSave = (key: string, value: string) => {
    setStudent((prev: any) => ({ ...prev, [key]: value }));
    setEditVisible(false);
  };

  const cardBg = isDark ? '#1E293B' : '#F8FAFC';
  const border  = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={[styles.safe, { backgroundColor: themeColors.background }]}>
        {/* Header */}
        <View style={[styles.topHeader, { borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }]}>
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.6 }]}
          >
            <IconSymbol name="line.3.horizontal" size={24} color={isDark ? '#F1F5F9' : '#0F172A'} />
          </Pressable>
          <Text style={[styles.topHeaderTitle, { color: isDark ? '#F1F5F9' : '#0F172A' }]}>Profile</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

          {/* ── Hero banner ─────────────────────────────────────── */}
          <View style={styles.heroBanner}>
            <Avatar name={student.name} size={90} />
            <Text style={styles.heroName}>{student.name}</Text>
            <View style={styles.heroBadge}>
              <IconSymbol name="briefcase.fill" size={12} color="#38BDF8" />
              <Text style={styles.heroBadgeText}>{student.role}</Text>
            </View>
            <Text style={styles.heroDept}>{student.department}</Text>
          </View>

          {/* ── Stats row ───────────────────────────────────────── */}
          <View style={styles.statsRow}>
            <StatCard value={count}         label="Total Surveys"  color="#0EA5E9" icon="doc.text.fill" />
            <StatCard value={highPriority}  label="High Priority"  color="#EF4444" icon="star.fill" />
            <StatCard value={withPhoto}     label="With Photo"     color="#10B981" icon="checkmark.circle.fill" />
          </View>

          {/* ── Personal Info ────────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: cardBg, borderColor: border }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Personal Info</Text>

            <InfoRow
              icon="person.crop.circle.fill"
              label="Full Name"
              value={student.name}
              isDark={isDark}
              onPress={() => openEdit({ key: 'name', label: 'Full Name', icon: 'person.crop.circle.fill', value: student.name })}
            />
            <InfoRow
              icon="calendar"
              label="Age"
              value={`${student.age} years`}
              isDark={isDark}
              onPress={() => openEdit({ key: 'age', label: 'Age', icon: 'calendar', value: String(student.age), keyboard: 'numeric' })}
            />
            <InfoRow
              icon="location.fill"
              label="Address"
              value={student.add}
              isDark={isDark}
              onPress={() => openEdit({ key: 'add', label: 'Address', icon: 'location.fill', value: student.add })}
            />
            <InfoRow
              icon="envelope.fill"
              label="Email"
              value={student.email}
              isDark={isDark}
              onPress={() => openEdit({ key: 'email', label: 'Email', icon: 'envelope.fill', value: student.email, keyboard: 'email-address' })}
            />
            <InfoRow
              icon="phone.fill"
              label="Phone"
              value={student.phone}
              isDark={isDark}
              onPress={() => openEdit({ key: 'phone', label: 'Phone', icon: 'phone.fill', value: student.phone, keyboard: 'phone-pad' })}
            />
          </View>

          {/* ── Work Info ───────────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: cardBg, borderColor: border }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Work Details</Text>

            <InfoRow icon="briefcase.fill"         label="Role"          value={student.role}        isDark={isDark}
              onPress={() => openEdit({ key: 'role', label: 'Role', icon: 'briefcase.fill', value: student.role })} />
            <InfoRow icon="doc.text.fill"           label="Department"    value={student.department}  isDark={isDark}
              onPress={() => openEdit({ key: 'department', label: 'Department', icon: 'doc.text.fill', value: student.department })} />
            <InfoRow icon="person.fill"             label="Employee ID"   value={student.employeeId}  isDark={isDark} />
            <InfoRow icon="calendar"                label="Joined"        value={student.joinDate}    isDark={isDark} />
          </View>

          {/* ── Activity overview ────────────────────────────────── */}
          <View style={[styles.section, { backgroundColor: cardBg, borderColor: border }]}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Activity</Text>

            <View style={styles.activityGrid}>
              {[
                { label: 'Submitted Today',  value: count,                       color: '#0EA5E9' },
                { label: 'All Time',         value: survey.length,               color: '#8B5CF6' },
                { label: 'High Priority',    value: highPriority,                color: '#EF4444' },
                { label: 'With GPS Photo',   value: withPhoto,                   color: '#10B981' },
              ].map(item => (
                <View key={item.label} style={[styles.activityCell, { backgroundColor: `${item.color}12`, borderColor: `${item.color}25` }]}>
                  <Text style={[styles.activityValue, { color: item.color }]}>{item.value}</Text>
                  <Text style={styles.activityLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

        </ScrollView>
      </SafeAreaView>

      {/* Edit modal */}
      <EditModal
        field={editField}
        visible={editVisible}
        onSave={handleSave}
        onClose={() => setEditVisible(false)}
        isDark={isDark}
      />
    </>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1 },
  
  // Header
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  menuBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  menuIcon: { fontSize: 22 },
  topHeaderTitle: { fontSize: 22, fontWeight: '800', flex: 1, marginLeft: 4 },

  scroll: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 48 },
  // Hero
  heroBanner: {
    alignItems: 'center',
    paddingVertical: 28,
    marginBottom: 4,
  },
  heroName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#F1F5F9',
    textShadowColor: 'rgba(14,165,233,0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(14,165,233,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(14,165,233,0.25)',
  },
  heroBadgeText: { color: '#38BDF8', fontSize: 13, fontWeight: '600' },
  heroDept: { color: '#64748B', fontSize: 13, marginTop: 6, fontWeight: '500' },

  // Stats
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },

  // Sections
  section: {
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
    paddingLeft: 4,
    letterSpacing: 0.2,
  },

  // Activity grid
  activityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  activityCell: {
    width: '47%',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  activityValue: { fontSize: 28, fontWeight: '800' },
  activityLabel: { fontSize: 12, color: '#94A3B8', fontWeight: '500', textAlign: 'center' },
});

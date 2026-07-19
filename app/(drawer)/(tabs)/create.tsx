import React, { useState, useContext } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable,
  ScrollView, Alert, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SurveyContext } from './surveyContext';
import CameraCapture from '@/components/survey/CameraCapture';
import LocationCapture, { LocationData } from '@/components/survey/LocationCapture';

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CreateSurveyScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const themeColors = Colors[colorScheme ?? 'light'];

  const { addSurvey, inc } = useContext(SurveyContext);

  // ── Form state ───────────────────────────────────────────────────────────
  const [siteName, setSiteName] = useState('');
  const [clientName, setClientName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);

  // ── Mandatory fields ─────────────────────────────────────────────────────
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [locationData, setLocationData] = useState<LocationData | null>(null);

  // ── Modal visibility ─────────────────────────────────────────────────────
  const [showCamera, setShowCamera] = useState(false);
  const [showLocation, setShowLocation] = useState(false);

  // ── Validation ───────────────────────────────────────────────────────────
  const [errors, setErrors] = useState<Record<string, string>>({});

  const priorities = ['Low', 'Medium', 'High'];

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!siteName.trim()) newErrors.siteName = 'Site Name is required';
    if (!clientName.trim()) newErrors.clientName = 'Client Name is required';
    if (!date.trim()) newErrors.date = 'Date is required';
    if (!photoUri) newErrors.photo = 'A site photo is mandatory';
    if (!locationData) newErrors.location = 'Location capture is mandatory';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setSiteName(''); setClientName(''); setDescription('');
    setPriority('Medium'); setDate(today);
    setPhotoUri(null); setLocationData(null);
    setErrors({});
  };

  const handleSubmit = () => {
    if (!validate()) {
      Alert.alert(
        'Incomplete Survey',
        'Please fill all required fields, capture a photo, and confirm your location.',
      );
      return;
    }
    const newSurvey = {
      id: Date.now().toString(),
      title: `${siteName} - ${clientName}`,
      siteName,
      clientName,
      description,
      priority,
      date,
      photoUri,
      location: locationData,
    };
    addSurvey(newSurvey);
    inc();
    Alert.alert('Success', 'Survey created successfully!', [
      { text: 'OK', onPress: () => { resetForm(); router.push('/'); } },
    ]);
  };

  // ── Helpers ──────────────────────────────────────────────────────────────

  const clearError = (key: string) => {
    if (errors[key]) setErrors(prev => { const n = { ...prev }; delete n[key]; return n; });
  };

  const cardBg = isDark ? '#1E293B' : '#F1F5F9';

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* ── Camera Modal ── */}
      <CameraCapture
        visible={showCamera}
        onPhotoConfirmed={(uri) => {
          setPhotoUri(uri);
          clearError('photo');
          setShowCamera(false);
        }}
        onClose={() => setShowCamera(false)}
      />

      {/* ── Location Modal ── */}
      <LocationCapture
        visible={showLocation}
        onLocationConfirmed={(data) => {
          setLocationData(data);
          clearError('location');
          setShowLocation(false);
        }}
        onClose={() => setShowLocation(false)}
      />

      <SafeAreaView style={[styles.safeArea, { backgroundColor: themeColors.background }]}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            style={({ pressed }) => [styles.menuButton, pressed && { opacity: 0.7 }]}
          >
            <IconSymbol name="line.3.horizontal" size={24} color={themeColors.text} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: themeColors.text }]}>Create Survey</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          {/* ── Progress indicators ───────────────────────────────────── */}
          <View style={styles.progressRow}>
            <ProgressStep
              label="Photo"
              icon="📸"
              done={!!photoUri}
              error={!!errors.photo}
            />
            <View style={styles.progressConnector} />
            <ProgressStep
              label="Location"
              icon="📍"
              done={!!locationData}
              error={!!errors.location}
            />
            <View style={styles.progressConnector} />
            <ProgressStep
              label="Details"
              icon="📋"
              done={!!(siteName && clientName)}
              error={!!(errors.siteName || errors.clientName)}
            />
          </View>

          {/* ══════════════════════════════════════════════════════════ */}
          {/* Section 1 — Mandatory: Camera                             */}
          {/* ══════════════════════════════════════════════════════════ */}

          <SectionHeader
            icon="📸"
            title="Site Photo"
            badge="REQUIRED"
            isDark={isDark}
          />

          <View style={[styles.captureCard, { backgroundColor: cardBg }, errors.photo && styles.captureCardError]}>
            {photoUri ? (
              <>
                <Image source={{ uri: photoUri }} style={styles.photoPreview} />
                <View style={styles.captureCardActions}>
                  <View style={styles.captureSuccess}>
                    <Text style={styles.captureSuccessIcon}>✓</Text>
                    <Text style={styles.captureSuccessText}>Photo captured</Text>
                  </View>
                  <Pressable
                    style={({ pressed }) => [styles.retakeSmallBtn, pressed && { opacity: 0.7 }]}
                    onPress={() => setShowCamera(true)}
                  >
                    <Text style={styles.retakeSmallText}>Retake</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <Pressable
                style={({ pressed }) => [styles.capturePlaceholder, pressed && { opacity: 0.75 }]}
                onPress={() => setShowCamera(true)}
              >
                <View style={styles.capturePlaceholderIcon}>
                  <Text style={styles.capturePlaceholderEmoji}>📷</Text>
                </View>
                <Text style={[styles.capturePlaceholderTitle, { color: themeColors.text }]}>
                  Take Survey Photo
                </Text>
                <Text style={styles.capturePlaceholderSub}>
                  Mandatory — tap to open camera
                </Text>
              </Pressable>
            )}
          </View>
          {errors.photo && <Text style={styles.errorText}>⚠ {errors.photo}</Text>}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* Section 2 — Mandatory: Location                           */}
          {/* ══════════════════════════════════════════════════════════ */}

          <SectionHeader
            icon="📍"
            title="Site Location"
            badge="REQUIRED"
            isDark={isDark}
          />

          <View style={[styles.captureCard, { backgroundColor: cardBg }, errors.location && styles.captureCardError]}>
            {locationData ? (
              <View style={styles.locationConfirmed}>
                {/* Success header */}
                <View style={styles.locationSuccessHeader}>
                  <View style={styles.captureSuccess}>
                    <Text style={styles.captureSuccessIcon}>✓</Text>
                    <Text style={styles.captureSuccessText}>Location confirmed</Text>
                  </View>
                  <Pressable
                    style={({ pressed }) => [styles.retakeSmallBtn, pressed && { opacity: 0.7 }]}
                    onPress={() => setShowLocation(true)}
                  >
                    <Text style={styles.retakeSmallText}>Recapture</Text>
                  </Pressable>
                </View>
                {/* Coords */}
                <View style={styles.locationCoords}>
                  <Text style={styles.locationCoordsText}>
                    {locationData.coords.latitude.toFixed(5)}°,{' '}
                    {locationData.coords.longitude.toFixed(5)}°
                  </Text>
                </View>
                {/* Address */}
                <Text style={styles.locationAddress}>
                  {locationData.address.formattedAddress}
                </Text>
              </View>
            ) : (
              <Pressable
                style={({ pressed }) => [styles.capturePlaceholder, pressed && { opacity: 0.75 }]}
                onPress={() => setShowLocation(true)}
              >
                <View style={styles.capturePlaceholderIcon}>
                  <Text style={styles.capturePlaceholderEmoji}>🗺</Text>
                </View>
                <Text style={[styles.capturePlaceholderTitle, { color: themeColors.text }]}>
                  Capture Live Location
                </Text>
                <Text style={styles.capturePlaceholderSub}>
                  Mandatory — tap to start GPS tracking
                </Text>
              </Pressable>
            )}
          </View>
          {errors.location && <Text style={styles.errorText}>⚠ {errors.location}</Text>}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* Section 3 — Survey Details                                */}
          {/* ══════════════════════════════════════════════════════════ */}

          <SectionHeader icon="📋" title="Survey Details" isDark={isDark} />

          {/* Site Name */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              Site Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: cardBg, color: themeColors.text },
                errors.siteName && styles.inputError,
              ]}
              placeholder="Enter site name"
              placeholderTextColor="#94A3B8"
              value={siteName}
              onChangeText={(t) => { setSiteName(t); clearError('siteName'); }}
            />
            {errors.siteName && <Text style={styles.errorText}>⚠ {errors.siteName}</Text>}
          </View>

          {/* Client Name */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              Client Name <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: cardBg, color: themeColors.text },
                errors.clientName && styles.inputError,
              ]}
              placeholder="Enter client name"
              placeholderTextColor="#94A3B8"
              value={clientName}
              onChangeText={(t) => { setClientName(t); clearError('clientName'); }}
            />
            {errors.clientName && <Text style={styles.errorText}>⚠ {errors.clientName}</Text>}
          </View>

          {/* Description */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.text }]}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: cardBg, color: themeColors.text }]}
              placeholder="Enter survey details…"
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              textAlignVertical="top"
            />
          </View>

          {/* Priority */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.text }]}>Priority</Text>
            <View style={[styles.segmentedControl, { backgroundColor: isDark ? '#1E293B' : '#E2E8F0' }]}>
              {priorities.map((p) => (
                <Pressable
                  key={p}
                  style={[
                    styles.segmentButton,
                    priority === p && styles.segmentButtonActive,
                    priority === p && {
                      backgroundColor:
                        p === 'High' ? '#EF4444' : p === 'Low' ? '#10B981' : '#0EA5E9',
                    },
                  ]}
                  onPress={() => setPriority(p)}
                >
                  <Text style={[
                    styles.segmentButtonText,
                    { color: priority === p ? '#fff' : (isDark ? '#94A3B8' : '#475569') },
                    priority === p && { fontWeight: '700' },
                  ]}>
                    {p}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Date */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: themeColors.text }]}>
              Date <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: cardBg, color: themeColors.text },
                errors.date && styles.inputError,
              ]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="#94A3B8"
              value={date}
              onChangeText={(t) => { setDate(t); clearError('date'); }}
            />
            {errors.date && <Text style={styles.errorText}>⚠ {errors.date}</Text>}
          </View>

          {/* Submit */}
          <Pressable
            style={({ pressed }) => [styles.submitButton, pressed && { opacity: 0.85 }]}
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>Create Survey</Text>
          </Pressable>

        </ScrollView>
      </SafeAreaView>
    </>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({
  icon, title, badge, isDark,
}: { icon: string; title: string; badge?: string; isDark: boolean }) {
  return (
    <View style={sectionStyles.row}>
      <Text style={sectionStyles.icon}>{icon}</Text>
      <Text style={[sectionStyles.title, { color: isDark ? '#F1F5F9' : '#0F172A' }]}>
        {title}
      </Text>
      {badge && <View style={sectionStyles.badge}><Text style={sectionStyles.badgeText}>{badge}</Text></View>}
    </View>
  );
}

function ProgressStep({
  label, icon, done, error,
}: { label: string; icon: string; done: boolean; error: boolean }) {
  return (
    <View style={progressStyles.step}>
      <View style={[
        progressStyles.circle,
        done && progressStyles.circleDone,
        error && progressStyles.circleError,
      ]}>
        <Text style={progressStyles.circleText}>
          {done ? '✓' : error ? '!' : icon}
        </Text>
      </View>
      <Text style={[
        progressStyles.label,
        done && progressStyles.labelDone,
        error && progressStyles.labelError,
      ]}>
        {label}
      </Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const sectionStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 12,
    gap: 8,
  },
  icon: { fontSize: 18 },
  title: { fontSize: 16, fontWeight: '700', flex: 1 },
  badge: {
    backgroundColor: 'rgba(239,68,68,0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
  },
  badgeText: { color: '#EF4444', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
});

const progressStyles = StyleSheet.create({
  step: { alignItems: 'center', flex: 1 },
  circle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(148,163,184,0.15)',
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  circleDone: {
    backgroundColor: 'rgba(16,185,129,0.15)',
    borderColor: '#10B981',
  },
  circleError: {
    backgroundColor: 'rgba(239,68,68,0.15)',
    borderColor: '#EF4444',
  },
  circleText: { fontSize: 18 },
  label: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  labelDone: { color: '#10B981', fontWeight: '600' },
  labelError: { color: '#EF4444', fontWeight: '600' },
});

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginBottom: 4,
  },
  menuButton: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  container: { paddingHorizontal: 20, paddingBottom: 48 },

  // Progress bar
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  progressConnector: {
    height: 2,
    flex: 0.6,
    backgroundColor: 'rgba(148,163,184,0.2)',
    marginHorizontal: -4,
    marginBottom: 20,
  },

  // Capture cards
  captureCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  captureCardError: {
    borderColor: '#EF4444',
  },
  capturePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    gap: 8,
  },
  capturePlaceholderIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(14,165,233,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  capturePlaceholderEmoji: { fontSize: 32 },
  capturePlaceholderTitle: { fontSize: 16, fontWeight: '700' },
  capturePlaceholderSub: { fontSize: 13, color: '#94A3B8' },

  // Photo preview
  photoPreview: { width: '100%', height: 200, resizeMode: 'cover' },
  captureCardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    paddingHorizontal: 16,
  },
  captureSuccess: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  captureSuccessIcon: { color: '#10B981', fontSize: 18, fontWeight: '700' },
  captureSuccessText: { color: '#10B981', fontSize: 14, fontWeight: '600' },
  retakeSmallBtn: {
    backgroundColor: 'rgba(14,165,233,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(14,165,233,0.3)',
  },
  retakeSmallText: { color: '#0EA5E9', fontSize: 13, fontWeight: '600' },

  // Location confirmed
  locationConfirmed: { padding: 16 },
  locationSuccessHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  locationCoords: {
    backgroundColor: 'rgba(56,189,248,0.08)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  locationCoordsText: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  locationAddress: { color: '#94A3B8', fontSize: 13, lineHeight: 19 },

  // Form fields
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 15, fontWeight: '600', marginBottom: 8 },
  required: { color: '#EF4444' },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  inputError: {
    borderWidth: 1.5,
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 4,
  },

  // Priority
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentButtonActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 2,
  },
  segmentButtonText: { fontSize: 14, fontWeight: '500' },

  // Submit
  submitButton: {
    backgroundColor: '#0EA5E9',
    height: 58,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

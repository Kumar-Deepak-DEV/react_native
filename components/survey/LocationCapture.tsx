import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import * as Location from 'expo-location';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LocationData {
  coords: {
    latitude: number;
    longitude: number;
    accuracy: number | null;
    altitude: number | null;
  };
  address: {
    street: string | null;
    city: string | null;
    region: string | null;
    country: string | null;
    postalCode: string | null;
    formattedAddress: string;
  };
  timestamp: number;
}

interface LocationCaptureProps {
  /** Called when user confirms the location */
  onLocationConfirmed: (data: LocationData) => void;
  /** Called when the user closes without confirming */
  onClose: () => void;
  /** Whether the modal is visible */
  visible: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatAccuracy(acc: number | null): string {
  if (acc === null) return 'Unknown';
  if (acc <= 5) return `±${acc.toFixed(0)}m (Excellent)`;
  if (acc <= 15) return `±${acc.toFixed(0)}m (Good)`;
  if (acc <= 50) return `±${acc.toFixed(0)}m (Fair)`;
  return `±${acc.toFixed(0)}m (Poor)`;
}

function getAccuracyColor(acc: number | null): string {
  if (acc === null) return '#94A3B8';
  if (acc <= 5) return '#10B981';
  if (acc <= 15) return '#0EA5E9';
  if (acc <= 50) return '#F59E0B';
  return '#EF4444';
}

function buildFormattedAddress(addr: Location.LocationGeocodedAddress): string {
  const parts: string[] = [];
  if (addr.name && addr.name !== addr.street) parts.push(addr.name);
  if (addr.street) parts.push(addr.street);
  if (addr.city) parts.push(addr.city);
  if (addr.region) parts.push(addr.region);
  if (addr.country) parts.push(addr.country);
  return parts.filter(Boolean).join(', ') || 'Address not available';
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function LocationCapture({
  onLocationConfirmed,
  onClose,
  visible,
}: LocationCaptureProps) {
  const [permission, requestPermission] = Location.useForegroundPermissions();
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // live-watch subscription
  const watchRef = useRef<Location.LocationSubscription | null>(null);

  // ── Effects ─────────────────────────────────────────────────────────────

  useEffect(() => {
    if (visible && permission?.granted) {
      startWatching();
    }
    return () => {
      stopWatching();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, permission?.granted]);

  // ── Watchers ────────────────────────────────────────────────────────────

  const startWatching = useCallback(async () => {
    setIsLocating(true);
    setError(null);
    try {
      // Stop any existing subscription
      stopWatching();

      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 3000,
          distanceInterval: 0,
        },
        async (loc) => {
          // Reverse geocode
          let address: LocationData['address'] = {
            street: null,
            city: null,
            region: null,
            country: null,
            postalCode: null,
            formattedAddress: 'Fetching address…',
          };

          try {
            const [geo] = await Location.reverseGeocodeAsync({
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            });
            if (geo) {
              address = {
                street: geo.street ?? null,
                city: geo.city ?? null,
                region: geo.region ?? null,
                country: geo.country ?? null,
                postalCode: geo.postalCode ?? null,
                formattedAddress: buildFormattedAddress(geo),
              };
            }
          } catch {
            address.formattedAddress = 'Address unavailable';
          }

          setLocationData({
            coords: {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
              accuracy: loc.coords.accuracy,
              altitude: loc.coords.altitude,
            },
            address,
            timestamp: loc.timestamp,
          });
          setIsLocating(false);
        },
      );
    } catch (err: any) {
      setError('Failed to start location tracking. Please try again.');
      setIsLocating(false);
    }
  }, []);

  const stopWatching = useCallback(() => {
    if (watchRef.current) {
      watchRef.current.remove();
      watchRef.current = null;
    }
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleRequestPermission = useCallback(async () => {
    const result = await requestPermission();
    if (!result.granted) {
      Alert.alert(
        'Location Permission Required',
        'Location access is mandatory for survey submission. Please grant permission.',
      );
    }
  }, [requestPermission]);

  const handleConfirm = useCallback(() => {
    if (!locationData) return;
    stopWatching();
    onLocationConfirmed(locationData);
  }, [locationData, stopWatching, onLocationConfirmed]);

  const handleClose = useCallback(() => {
    stopWatching();
    onClose();
  }, [stopWatching, onClose]);

  const handleRefresh = useCallback(() => {
    setLocationData(null);
    startWatching();
  }, [startWatching]);

  // ── Render helpers ───────────────────────────────────────────────────────

  const renderPermissionScreen = () => (
    <View style={styles.permissionContainer}>
      <View style={styles.iconWrapper}>
        <Text style={styles.bigIcon}>📍</Text>
      </View>
      <Text style={styles.permTitle}>Location Access Required</Text>
      <Text style={styles.permSubtitle}>
        Live location tracking is mandatory for survey completion. We use your
        location to record the exact survey site and reverse-geocode the address
        automatically.
      </Text>
      <Pressable
        style={({ pressed }) => [
          styles.primaryBtn,
          pressed && { opacity: 0.85 },
        ]}
        onPress={handleRequestPermission}
      >
        <Text style={styles.primaryBtnText}>Grant Location Permission</Text>
      </Pressable>
      <Pressable onPress={handleClose} style={styles.cancelLink}>
        <Text style={styles.cancelLinkText}>Cancel</Text>
      </Pressable>
    </View>
  );

  const renderTrackingScreen = () => (
    <ScrollView
      style={styles.trackingScroll}
      contentContainerStyle={styles.trackingContent}
    >
      {/* Status card */}
      <View style={styles.statusCard}>
        {isLocating && !locationData ? (
          <>
            <ActivityIndicator size="large" color="#0EA5E9" />
            <Text style={styles.statusTitle}>Acquiring GPS Signal…</Text>
            <Text style={styles.statusSub}>
              Please stay still for best accuracy
            </Text>
          </>
        ) : (
          <>
            {/* Live badge */}
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveBadgeText}>LIVE</Text>
            </View>
            <Text style={styles.statusTitle}>Location Captured</Text>
            <Text style={styles.statusSub}>Tracking live — updates every 3s</Text>
          </>
        )}
      </View>

      {locationData && (
        <>
          {/* Accuracy gauge */}
          <View style={styles.dataCard}>
            <View style={styles.dataCardHeader}>
              <Text style={styles.dataCardTitle}>📡 GPS Accuracy</Text>
              <Text
                style={[
                  styles.accuracyBadge,
                  { color: getAccuracyColor(locationData.coords.accuracy) },
                ]}
              >
                {formatAccuracy(locationData.coords.accuracy)}
              </Text>
            </View>
          </View>

          {/* Coordinates */}
          <View style={styles.dataCard}>
            <Text style={styles.dataCardTitle}>🌐 Coordinates</Text>
            <View style={styles.coordRow}>
              <View style={styles.coordItem}>
                <Text style={styles.coordLabel}>Latitude</Text>
                <Text style={styles.coordValue}>
                  {locationData.coords.latitude.toFixed(6)}°
                </Text>
              </View>
              <View style={styles.coordDivider} />
              <View style={styles.coordItem}>
                <Text style={styles.coordLabel}>Longitude</Text>
                <Text style={styles.coordValue}>
                  {locationData.coords.longitude.toFixed(6)}°
                </Text>
              </View>
            </View>
            {locationData.coords.altitude !== null && (
              <View style={styles.altRow}>
                <Text style={styles.coordLabel}>Altitude</Text>
                <Text style={styles.coordValue}>
                  {locationData.coords.altitude.toFixed(1)} m
                </Text>
              </View>
            )}
          </View>

          {/* Reverse Geocoded Address */}
          <View style={styles.dataCard}>
            <Text style={styles.dataCardTitle}>🏠 Address (Reverse Geocoded)</Text>
            <Text style={styles.addressFull}>
              {locationData.address.formattedAddress}
            </Text>

            <View style={styles.addressGrid}>
              {locationData.address.street && (
                <View style={styles.addressChip}>
                  <Text style={styles.addressChipLabel}>Street</Text>
                  <Text style={styles.addressChipValue}>
                    {locationData.address.street}
                  </Text>
                </View>
              )}
              {locationData.address.city && (
                <View style={styles.addressChip}>
                  <Text style={styles.addressChipLabel}>City</Text>
                  <Text style={styles.addressChipValue}>
                    {locationData.address.city}
                  </Text>
                </View>
              )}
              {locationData.address.region && (
                <View style={styles.addressChip}>
                  <Text style={styles.addressChipLabel}>Region</Text>
                  <Text style={styles.addressChipValue}>
                    {locationData.address.region}
                  </Text>
                </View>
              )}
              {locationData.address.postalCode && (
                <View style={styles.addressChip}>
                  <Text style={styles.addressChipLabel}>PIN / ZIP</Text>
                  <Text style={styles.addressChipValue}>
                    {locationData.address.postalCode}
                  </Text>
                </View>
              )}
              {locationData.address.country && (
                <View style={styles.addressChip}>
                  <Text style={styles.addressChipLabel}>Country</Text>
                  <Text style={styles.addressChipValue}>
                    {locationData.address.country}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Timestamp */}
          <View style={styles.timestampRow}>
            <Text style={styles.timestampText}>
              🕐 Last updated:{' '}
              {new Date(locationData.timestamp).toLocaleTimeString()}
            </Text>
          </View>
        </>
      )}

      {error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={handleRefresh} style={styles.retryBtn}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );

  // ── Bottom action bar ────────────────────────────────────────────────────

  const renderActionBar = () => (
    <View style={styles.actionBar}>
      <Pressable
        style={({ pressed }) => [
          styles.actionBarBtn,
          styles.refreshBtn,
          pressed && { opacity: 0.8 },
        ]}
        onPress={handleRefresh}
      >
        <Text style={styles.refreshBtnText}>↻ Refresh</Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [
          styles.actionBarBtn,
          styles.confirmBtn,
          !locationData && styles.confirmBtnDisabled,
          pressed && locationData && { opacity: 0.8 },
        ]}
        onPress={handleConfirm}
        disabled={!locationData}
      >
        <Text style={styles.confirmBtnText}>
          {locationData ? '✓ Use This Location' : 'Waiting for GPS…'}
        </Text>
      </Pressable>
    </View>
  );

  // ── Main render ──────────────────────────────────────────────────────────

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <SafeAreaView style={styles.root}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable onPress={handleClose} style={styles.headerClose}>
            <Text style={styles.headerCloseText}>✕</Text>
          </Pressable>
          <Text style={styles.headerTitle}>📍 Location Capture</Text>
          <View style={{ width: 40 }} />
        </View>

        {!permission?.granted
          ? renderPermissionScreen()
          : renderTrackingScreen()}

        {permission?.granted && renderActionBar()}
      </SafeAreaView>
    </Modal>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#0F172A',
  },

  // ── Header ───────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  headerClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCloseText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  headerTitle: {
    color: '#F1F5F9',
    fontSize: 18,
    fontWeight: '700',
  },

  // ── Permission ────────────────────────────────────────────────────────
  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  iconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(14,165,233,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  bigIcon: { fontSize: 44 },
  permTitle: {
    color: '#F1F5F9',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  permSubtitle: {
    color: '#94A3B8',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 36,
  },
  primaryBtn: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 16,
    paddingHorizontal: 28,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  cancelLink: { marginTop: 20, padding: 8 },
  cancelLinkText: { color: '#64748B', fontSize: 15 },

  // ── Tracking scroll ────────────────────────────────────────────────────
  trackingScroll: { flex: 1 },
  trackingContent: { padding: 20, paddingBottom: 40 },

  // Status card
  statusCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(16,185,129,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 12,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  liveBadgeText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statusTitle: {
    color: '#F1F5F9',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  statusSub: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },

  // Data cards
  dataCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  dataCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dataCardTitle: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  accuracyBadge: {
    fontSize: 13,
    fontWeight: '700',
  },

  // Coordinates
  coordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  coordItem: { flex: 1, alignItems: 'center' },
  coordDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  coordLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  coordValue: {
    color: '#38BDF8',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  altRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },

  // Address
  addressFull: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 14,
  },
  addressGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  addressChip: {
    backgroundColor: 'rgba(14,165,233,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(14,165,233,0.2)',
  },
  addressChipLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addressChipValue: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },

  // Timestamp
  timestampRow: {
    alignItems: 'center',
    marginTop: 8,
  },
  timestampText: {
    color: '#475569',
    fontSize: 12,
  },

  // Error
  errorCard: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.3)',
    marginTop: 12,
  },
  errorText: { color: '#FCA5A5', fontSize: 14, textAlign: 'center' },
  retryBtn: {
    marginTop: 12,
    backgroundColor: '#EF4444',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },

  // ── Action bar ─────────────────────────────────────────────────────────
  actionBar: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    backgroundColor: '#0F172A',
  },
  actionBarBtn: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshBtn: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  refreshBtnText: { color: '#CBD5E1', fontSize: 15, fontWeight: '600' },
  confirmBtn: {
    backgroundColor: '#0EA5E9',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  confirmBtnDisabled: {
    backgroundColor: '#1E3A4A',
    shadowOpacity: 0,
    elevation: 0,
  },
  confirmBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});

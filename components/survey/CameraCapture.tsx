import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
  Image,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StatusBar,
  Platform,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

// ─── Types ───────────────────────────────────────────────────────────────────

interface CameraCaptureProps {
  /** Called when user confirms a photo. Receives the local URI of the photo. */
  onPhotoConfirmed: (uri: string) => void;
  /** Called when the user dismisses the camera without taking a photo. */
  onClose: () => void;
  /** Whether the camera modal is visible */
  visible: boolean;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function CameraCapture({
  onPhotoConfirmed,
  onClose,
  visible,
}: CameraCaptureProps) {
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [capturedUri, setCapturedUri] = useState<string | null>(null);
  const [isTaking, setIsTaking] = useState(false);

  // Permissions
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions({ writeOnly: true });

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleRequestPermissions = useCallback(async () => {
    const cam = await requestCameraPermission();
    if (!cam.granted) {
      Alert.alert(
        'Camera Permission Required',
        'Please grant camera access to take survey photos.',
      );
      return;
    }
    const media = await requestMediaPermission();
    if (!media.granted) {
      Alert.alert(
        'Media Library Permission Required',
        'Please grant gallery access to save survey photos.',
      );
    }
  }, [requestCameraPermission, requestMediaPermission]);

  const handleTakePhoto = useCallback(async () => {
    if (!cameraRef.current || isTaking) return;
    try {
      setIsTaking(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: false,
      });
      if (photo?.uri) {
        setCapturedUri(photo.uri);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    } finally {
      setIsTaking(false);
    }
  }, [isTaking]);

  const handleRetake = useCallback(() => {
    setCapturedUri(null);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!capturedUri) return;
    try {
      // Save to gallery
      if (mediaPermission?.granted) {
        await MediaLibrary.saveToLibraryAsync(capturedUri);
      }
      onPhotoConfirmed(capturedUri);
      setCapturedUri(null);
    } catch {
      // Still pass the URI even if gallery save fails
      onPhotoConfirmed(capturedUri);
      setCapturedUri(null);
    }
  }, [capturedUri, mediaPermission, onPhotoConfirmed]);

  const handleClose = useCallback(() => {
    setCapturedUri(null);
    onClose();
  }, [onClose]);

  const toggleFacing = useCallback(() => {
    setFacing(prev => (prev === 'back' ? 'front' : 'back'));
  }, []);

  // ── Render helpers ───────────────────────────────────────────────────────

  /** Not yet granted permissions */
  const renderPermissionScreen = () => (
    <View style={styles.permissionContainer}>
      <View style={styles.permissionIconWrapper}>
        <Text style={styles.permissionIcon}>📸</Text>
      </View>
      <Text style={styles.permissionTitle}>Camera Access Required</Text>
      <Text style={styles.permissionSubtitle}>
        A photo of the survey site is mandatory to submit this survey. Please
        grant camera and gallery permissions.
      </Text>
      <Pressable
        style={({ pressed }) => [
          styles.permissionButton,
          pressed && { opacity: 0.85 },
        ]}
        onPress={handleRequestPermissions}
      >
        <Text style={styles.permissionButtonText}>Grant Permissions</Text>
      </Pressable>
      <Pressable onPress={handleClose} style={styles.cancelLink}>
        <Text style={styles.cancelLinkText}>Cancel</Text>
      </Pressable>
    </View>
  );

  /** Preview of captured photo with retake / confirm */
  const renderPreview = () => (
    <View style={styles.previewContainer}>
      <Image source={{ uri: capturedUri! }} style={styles.previewImage} />

      {/* Preview Label */}
      <View style={styles.previewLabel}>
        <Text style={styles.previewLabelText}>📸 Photo Preview</Text>
        <Text style={styles.previewLabelSub}>
          Review your photo before confirming
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.previewActions}>
        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            styles.retakeBtn,
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleRetake}
        >
          <Text style={styles.retakeBtnIcon}>↩</Text>
          <Text style={styles.retakeBtnText}>Retake</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [
            styles.actionBtn,
            styles.confirmBtn,
            pressed && { opacity: 0.8 },
          ]}
          onPress={handleConfirm}
        >
          <Text style={styles.confirmBtnIcon}>✓</Text>
          <Text style={styles.confirmBtnText}>Use Photo</Text>
        </Pressable>
      </View>
    </View>
  );

  /** Live camera viewfinder */
  const renderCamera = () => (
    <View style={styles.cameraContainer}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing}>
        {/* Top bar */}
        <SafeAreaView style={styles.cameraTopBar}>
          <Pressable onPress={handleClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>✕</Text>
          </Pressable>
          <Text style={styles.cameraTitle}>Take Survey Photo</Text>
          <Pressable onPress={toggleFacing} style={styles.flipBtn}>
            <Text style={styles.flipBtnText}>⇄</Text>
          </Pressable>
        </SafeAreaView>

        {/* Viewfinder frame */}
        <View style={styles.viewfinderFrame}>
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>

        {/* Hint text */}
        <View style={styles.hintContainer}>
          <Text style={styles.hintText}>
            📍 Frame the survey site clearly
          </Text>
        </View>

        {/* Shutter */}
        <SafeAreaView style={styles.shutterRow}>
          <Pressable
            style={({ pressed }) => [
              styles.shutterOuter,
              pressed && { opacity: 0.8, transform: [{ scale: 0.95 }] },
            ]}
            onPress={handleTakePhoto}
            disabled={isTaking}
          >
            {isTaking ? (
              <ActivityIndicator color="#0EA5E9" size="large" />
            ) : (
              <View style={styles.shutterInner} />
            )}
          </Pressable>
        </SafeAreaView>
      </CameraView>
    </View>
  );

  // ── Main render ──────────────────────────────────────────────────────────

  const permissionsNotGranted =
    !cameraPermission?.granted || !mediaPermission?.granted;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={handleClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      <View style={styles.root}>
        {permissionsNotGranted
          ? renderPermissionScreen()
          : capturedUri
          ? renderPreview()
          : renderCamera()}
      </View>
    </Modal>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const SHUTTER_SIZE = 76;
const CORNER_SIZE = 26;
const CORNER_THICK = 3;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },

  // ── Permission screen ────────────────────────────────────────────────
  permissionContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  permissionIconWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(14,165,233,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  permissionIcon: { fontSize: 44 },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#F1F5F9',
    textAlign: 'center',
    marginBottom: 12,
  },
  permissionSubtitle: {
    fontSize: 15,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 36,
  },
  permissionButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  permissionButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  cancelLink: { marginTop: 20, padding: 8 },
  cancelLinkText: { color: '#64748B', fontSize: 15 },

  // ── Camera ───────────────────────────────────────────────────────────
  cameraContainer: { flex: 1 },
  camera: { flex: 1 },
  cameraTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? 20 : 10,
    paddingBottom: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
  },
  closeBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  cameraTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  flipBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
  },
  flipBtnText: { color: '#fff', fontSize: 22 },

  // Viewfinder corners
  viewfinderFrame: {
    position: 'absolute',
    top: '25%',
    left: '10%',
    right: '10%',
    bottom: '25%',
  },
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: '#0EA5E9',
  },
  cornerTL: {
    top: 0, left: 0,
    borderTopWidth: CORNER_THICK,
    borderLeftWidth: CORNER_THICK,
    borderTopLeftRadius: 4,
  },
  cornerTR: {
    top: 0, right: 0,
    borderTopWidth: CORNER_THICK,
    borderRightWidth: CORNER_THICK,
    borderTopRightRadius: 4,
  },
  cornerBL: {
    bottom: 0, left: 0,
    borderBottomWidth: CORNER_THICK,
    borderLeftWidth: CORNER_THICK,
    borderBottomLeftRadius: 4,
  },
  cornerBR: {
    bottom: 0, right: 0,
    borderBottomWidth: CORNER_THICK,
    borderRightWidth: CORNER_THICK,
    borderBottomRightRadius: 4,
  },

  hintContainer: {
    position: 'absolute',
    bottom: 130,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  hintText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },

  shutterRow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 40,
    paddingTop: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  shutterOuter: {
    width: SHUTTER_SIZE,
    height: SHUTTER_SIZE,
    borderRadius: SHUTTER_SIZE / 2,
    borderWidth: 4,
    borderColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  shutterInner: {
    width: SHUTTER_SIZE - 20,
    height: SHUTTER_SIZE - 20,
    borderRadius: (SHUTTER_SIZE - 20) / 2,
    backgroundColor: '#fff',
  },

  // ── Preview ──────────────────────────────────────────────────────────
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  previewImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  previewLabel: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 14,
  },
  previewLabelText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  previewLabelSub: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    marginTop: 4,
  },
  previewActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 24,
    paddingBottom: 50,
    paddingTop: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  retakeBtn: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  retakeBtnIcon: { color: '#fff', fontSize: 20 },
  retakeBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  confirmBtn: {
    backgroundColor: '#0EA5E9',
    shadowColor: '#0EA5E9',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  confirmBtnIcon: { color: '#fff', fontSize: 20, fontWeight: '700' },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

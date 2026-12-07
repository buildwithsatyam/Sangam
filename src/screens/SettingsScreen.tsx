import React, { useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, ChevronRight, Globe, LogOut, ShieldCheck, Trash2, User } from 'lucide-react-native';
import { Colors, Radii, Spacing } from '../theme/tokens';
import { useApp } from '../context/AppContext';
import { Language } from '../i18n/translations';
import { PrimaryButton, SecondaryButton } from '../components/UIPrimitives';

const LANG_ORDER: Language[] = ['en', 'hi', 'hinglish'];
const LANG_NAMES: Record<Language, string> = {
  en: 'English',
  hi: 'हिन्दी',
  hinglish: 'Hinglish',
};

export function SettingsScreen({
  onEditProfile,
  onOpenVerification,
}: {
  onEditProfile: () => void;
  onOpenVerification: () => void;
}) {
  const {
    currentUser,
    updateProfile,
    updatePrivacy,
    shortlists,
    blockedIds,
    unblockUser,
    allProfiles,
    lang,
    setLang,
    logout,
    deleteAccount,
    t,
  } = useApp();

  const [pendingPhotoUri, setPendingPhotoUri] = useState<string | null>(null);

  const handleEditPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access to update your photo.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      setPendingPhotoUri(res.assets[0].uri);
    }
  };

  const handleSavePhoto = () => {
    if (!pendingPhotoUri) return;
    const rest = currentUser.photos.slice(1);
    updateProfile({ photos: [pendingPhotoUri, ...rest] });
    setPendingPhotoUri(null);
  };

  const nextLang = LANG_ORDER[(LANG_ORDER.indexOf(lang) + 1) % LANG_ORDER.length];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{t.settings.title}</Text>
      </View>

      <View style={styles.body}>
        {/* Profile Summary Card with Edit Photo */}
        <View style={styles.profileCard}>
          <TouchableOpacity onPress={handleEditPhoto} activeOpacity={0.85} style={styles.avatarWrap}>
            {currentUser.photos[0] ? (
              <Image source={{ uri: currentUser.photos[0] }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <User size={28} color={Colors.crimsonPrimary} />
              </View>
            )}
            <View style={styles.camBadge}>
              <Camera size={12} color="#FFF" />
            </View>
          </TouchableOpacity>

          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.name}>{currentUser.fullName || 'Member'}</Text>
            <Text style={styles.meta}>
              {t.communities[currentUser.community]} • {currentUser.age} yrs
            </Text>
            <TouchableOpacity onPress={handleEditPhoto} style={{ marginTop: 6 }}>
              <Text style={styles.editPhotoLink}>{t.settings.editPhoto}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={onEditProfile}>
            <User size={18} color={Colors.crimsonPrimary} />
            <Text style={styles.rowText}>{t.settings.editProfile}</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.sep} />
          <TouchableOpacity style={styles.row} onPress={onOpenVerification}>
            <ShieldCheck size={18} color={Colors.crimsonPrimary} />
            <Text style={styles.rowText}>{t.settings.ageVerification}</Text>
            <ChevronRight size={18} color={Colors.textMuted} />
          </TouchableOpacity>
          <View style={styles.sep} />
          <TouchableOpacity style={styles.row} onPress={() => setLang(nextLang)}>
            <Globe size={18} color={Colors.crimsonPrimary} />
            <Text style={styles.rowText}>{t.settings.language}</Text>
            <Text style={styles.langVal}>{LANG_NAMES[lang]}</Text>
          </TouchableOpacity>
        </View>

        {/* Privacy Controls */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>{t.settings.privacyControls}</Text>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Blur photos until interest is accepted</Text>
            <Switch
              value={currentUser.privacy.photoVisibility === 'blurred_until_accepted'}
              onValueChange={(v) =>
                updatePrivacy({
                  photoVisibility: v ? 'blurred_until_accepted' : 'all_verified',
                })
              }
              trackColor={{ true: Colors.crimsonPrimary }}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Hide my profile (pause visibility)</Text>
            <Switch
              value={currentUser.privacy.hideProfile}
              onValueChange={(v) => updatePrivacy({ hideProfile: v })}
              trackColor={{ true: Colors.crimsonPrimary }}
            />
          </View>
        </View>

        {/* Shortlisted & Blocked */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {t.settings.shortlistSaved} ({shortlists.length})
          </Text>
          <Text style={styles.meta}>
            {t.settings.blockedUsers}: {blockedIds.length}
          </Text>
          {blockedIds.map((id) => {
            const p = allProfiles.find((x) => x.id === id);
            return (
              <View key={id} style={styles.blockedRow}>
                <Text style={styles.blockedName}>{p?.fullName ?? id}</Text>
                <TouchableOpacity onPress={() => unblockUser(id)}>
                  <Text style={styles.unblockText}>Unblock</Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Logout & Delete Account */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.row} onPress={logout}>
            <LogOut size={18} color={Colors.textPrimary} />
            <Text style={styles.rowText}>{t.settings.logout}</Text>
          </TouchableOpacity>
          <View style={styles.sep} />
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              Alert.alert(
                'Delete Account',
                'Your profile will be hidden immediately and data deleted within 30 days.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Delete', style: 'destructive', onPress: deleteAccount },
                ]
              )
            }
          >
            <Trash2 size={18} color={Colors.danger} />
            <Text style={[styles.rowText, { color: Colors.danger }]}>
              {t.settings.deleteAccount}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Preview & Save Photo Modal */}
      <Modal visible={Boolean(pendingPhotoUri)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{t.settings.editPhoto}</Text>
            {pendingPhotoUri ? (
              <Image source={{ uri: pendingPhotoUri }} style={styles.previewImg} resizeMode="cover" />
            ) : null}
            <View style={styles.modalBtnRow}>
              <View style={{ flex: 1 }}>
                <SecondaryButton title={t.common.cancel} onPress={() => setPendingPhotoUri(null)} />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton title={t.common.save} onPress={handleSavePhoto} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { paddingBottom: 32 },
  header: {
    paddingTop: 50,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 14,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: Colors.textPrimary },
  body: { padding: Spacing.lg },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  avatarWrap: { position: 'relative' },
  avatarImg: { width: 68, height: 68, borderRadius: 34, backgroundColor: Colors.surfaceMuted },
  avatarPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.crimsonSoft,
    justifyContent: 'center',
    alignItems: 'center',
  },
  camBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.crimsonPrimary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  editPhotoLink: { fontSize: 13, fontWeight: '700', color: Colors.crimsonPrimary },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
  },
  name: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
  meta: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 },
  rowText: { flex: 1, fontSize: 15, fontWeight: '600', color: Colors.textPrimary },
  langVal: { fontSize: 13, fontWeight: '600', color: Colors.crimsonPrimary },
  sep: { height: 1, backgroundColor: Colors.border, marginVertical: 4 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary, marginBottom: 10 },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  switchLabel: { flex: 1, fontSize: 13, color: Colors.textSecondary, marginRight: 10 },
  blockedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  blockedName: { fontSize: 13, color: Colors.textPrimary },
  unblockText: { fontSize: 13, fontWeight: '600', color: Colors.crimsonPrimary },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  modalBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
  previewImg: {
    width: 220,
    height: 220,
    borderRadius: Radii.lg,
    backgroundColor: Colors.surfaceMuted,
    marginBottom: 20,
  },
  modalBtnRow: { flexDirection: 'row', gap: 12, width: '100%' },
});

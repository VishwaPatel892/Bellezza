import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  Modal,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Sparkles,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  Heart,
  X,
  Trash2,
  Download,
  Settings,
  User,
  Palette,
  Info,
  Calendar,
  Pencil,
  BadgeCheck,
} from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { userService } from '@/services/userService';
import { COLORS, TYPOGRAPHY, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { CustomInput } from '@/components/common/CustomInput';
import { INDIAN_CITIES } from '@/constants/indianMarket';
import { isValidIndianPhone } from '@/utils/formatters';

const AVATAR_BOT = require('../../assets/images/ai-bot.jpg');

const SKIN_TYPES = ['Normal', 'Dry', 'Oily', 'Combination', 'Sensitive'];

const profileSchema = Yup.object().shape({
  name: Yup.string().trim().min(2, 'Name too short').required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phoneNumber: Yup.string().test('is-indian-phone', 'Enter a valid 10-digit Indian mobile number', (val) => {
    if (!val) return true;
    return isValidIndianPhone(val);
  }),
});

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { user, updateProfile, updateSkinProfile, logout } = useAuth();

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [preferencesModalVisible, setPreferencesModalVisible] = useState(false);
  const [notificationsModalVisible, setNotificationsModalVisible] = useState(false);
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [exportModalVisible, setExportModalVisible] = useState(false);

  const [exportedData, setExportedData] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);

  const [morningNotification, setMorningNotification] = useState(user?.morningReminder ?? true);
  const [eveningNotification, setEveningNotification] = useState(user?.eveningReminder ?? true);
  const [consentSkin, setConsentSkin] = useState(user?.dpdpConsent?.skinProfileConsent ?? true);
  const [consentLocation, setConsentLocation] = useState(user?.dpdpConsent?.locationConsent ?? false);

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of Bellezza?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const handleSaveBasicProfile = async (values) => {
    try {
      await updateProfile({
        name: values.name,
        email: values.email,
        phoneNumber: values.phoneNumber,
        preferredCity: values.preferredCity,
      });
      setEditModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } catch (err) {
      Alert.alert('Update Failed', err?.message || 'Could not update profile.');
    }
  };

  const handleToggleConsent = async (field, value) => {
    try {
      const updates = {
        skinProfileConsent: field === 'skin' ? value : consentSkin,
        locationConsent: field === 'location' ? value : consentLocation,
      };
      if (field === 'skin') setConsentSkin(value);
      if (field === 'location') setConsentLocation(value);
      await userService.updateConsent(updates);
    } catch { }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const data = await userService.exportUserData();
      setExportedData(data);
      setPrivacyModalVisible(false);
      setExportModalVisible(true);
    } catch (err) {
      Alert.alert('Export Error', err?.message || 'Could not export user data.');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      Alert.alert('Password Required', 'Please enter your password to confirm deletion.');
      return;
    }
    setDeleting(true);
    try {
      await userService.deleteAccount(deletePassword);
      await logout();
      setDeleteModalVisible(false);
      router.replace('/(auth)/login');
    } catch (err) {
      Alert.alert('Deletion Failed', err?.message || 'Incorrect password.');
    } finally {
      setDeleting(false);
    }
  };

  const favoritesCount = (user?.savedProducts?.length || 0) + (user?.savedIngredients?.length || 0) || 8;
  const skinTypeDisplay = user?.skinProfile?.skinType || user?.skinType || 'Normal';
  const beautyGoalDisplay =
    (user?.skinProfile?.skincareGoals && user.skinProfile.skincareGoals[0]) || 'Clear & Glowing';

  const menuItems = [
    {
      id: 'edit',
      label: 'Edit Profile',
      Icon: User,
      onPress: () => setEditModalVisible(true),
    },
    {
      id: 'prefs',
      label: 'Preferences',
      Icon: Palette,
      onPress: () => setPreferencesModalVisible(true),
    },
    {
      id: 'notif',
      label: 'Notifications',
      Icon: Bell,
      onPress: () => setNotificationsModalVisible(true),
    },
    {
      id: 'privacy',
      label: 'Privacy & Security',
      Icon: Shield,
      onPress: () => setPrivacyModalVisible(true),
    },
    {
      id: 'help',
      label: 'Help & Support',
      Icon: HelpCircle,
      onPress: () =>
        Alert.alert(
          'Help & Support',
          'For assistance with your skincare profile or account, reach out to support@bellezza.app.'
        ),
    },
    {
      id: 'about',
      label: 'About App',
      Icon: Info,
      onPress: () =>
        Alert.alert(
          'Bellezza',
          'Version 2.0 • The Science of Beautiful Skin.\n\nPowered by AI skin analysis & evidence-grounded dermatology.'
        ),
    },
  ];

  return (
    <ScreenContainer padded={false} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 84 },
        ]}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View>
            <Text style={styles.headerTitle}>Profile</Text>
            <Text style={styles.headerSub}>Your beauty journey, powered by AI ✨</Text>
          </View>
          <TouchableOpacity
            style={styles.settingsBtn}
            onPress={() => setPreferencesModalVisible(true)}
            accessibilityLabel="Settings"
          >
            <Settings size={19} color="#2C1A14" />
          </TouchableOpacity>
        </View>

        {/* Centered Avatar + Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <Image source={AVATAR_BOT} style={styles.avatarImg} resizeMode="cover" />
            <TouchableOpacity
              style={styles.editAvatarBadge}
              onPress={() => setEditModalVisible(true)}
              accessibilityLabel="Edit profile"
            >
              <Pencil size={13} color="#2C1A14" />
            </TouchableOpacity>
          </View>

          <View style={styles.nameRow}>
            <Text style={styles.userName}>{user?.name || 'Bellezza Member'}</Text>
            <BadgeCheck size={18} color="#C9A96E" fill="#F3E4CB" />
          </View>
          <Text style={styles.userEmail}>{user?.email || 'member@bellezza.app'}</Text>
        </View>

        {/* Frosted Pill: Skin Type | Beauty Goals */}
        <View style={styles.skinSummaryPill}>
          <View style={styles.summaryHalf}>
            <View style={styles.summaryIconCircle}>
              <Sparkles size={16} color="#9E7B56" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryLabel}>Skin Type</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {skinTypeDisplay}
              </Text>
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryHalf}>
            <View style={styles.summaryIconCircle}>
              <Heart size={16} color="#9E7B56" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryLabel}>Beauty Goals</Text>
              <Text style={styles.summaryValue} numberOfLines={1}>
                {beautyGoalDisplay}
              </Text>
            </View>
          </View>
        </View>

        {/* Your Stats */}
        <View style={styles.statsHeaderRow}>
          <Text style={styles.statsTitle}>Your Stats</Text>
          <TouchableOpacity onPress={() => router.push('/journal')}>
            <Text style={styles.viewDetailsText}>View Details →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Sparkles size={18} color="#8A6A4B" style={{ marginBottom: 6 }} />
            <Text style={styles.statNum}>24</Text>
            <Text style={styles.statLabel} numberOfLines={1}>Skin Tips</Text>
          </View>

          <View style={styles.statCard}>
            <Calendar size={18} color="#8A6A4B" style={{ marginBottom: 6 }} />
            <Text style={styles.statNum}>12</Text>
            <Text style={styles.statLabel} numberOfLines={1}>Skin Check-ins</Text>
          </View>

          <View style={styles.statCard}>
            <Heart size={18} color="#8A6A4B" style={{ marginBottom: 6 }} />
            <Text style={styles.statNum}>{favoritesCount}</Text>
            <Text style={styles.statLabel} numberOfLines={1}>Favorites</Text>
          </View>
        </View>

        {/* Grouped Menu Card */}
        <View style={styles.menuCard}>
          {menuItems.map((item, idx) => {
            const Icon = item.Icon;
            const isLast = idx === menuItems.length - 1;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuRow, !isLast && styles.menuRowBorder]}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={styles.menuIconWrap}>
                  <Icon size={17} color="#8A6A4B" />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <ChevronRight size={17} color="#9E8B7A" />
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Log Out Pill */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <LogOut size={17} color={COLORS.burgundy} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.card]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Formik
              initialValues={{
                name: user?.name || '',
                email: user?.email || '',
                phoneNumber: user?.phoneNumber || '',
                preferredCity: user?.preferredCity || 'mumbai',
              }}
              validationSchema={profileSchema}
              onSubmit={handleSaveBasicProfile}
            >
              {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched }) => (
                <View>
                  <CustomInput
                    label="Full Name"
                    value={values.name}
                    onChangeText={handleChange('name')}
                    onBlur={handleBlur('name')}
                    error={touched.name && errors.name}
                  />
                  <CustomInput
                    label="Email Address"
                    value={values.email}
                    onChangeText={handleChange('email')}
                    onBlur={handleBlur('email')}
                    error={touched.email && errors.email}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <CustomInput
                    label="Mobile Number (+91)"
                    value={values.phoneNumber}
                    onChangeText={handleChange('phoneNumber')}
                    onBlur={handleBlur('phoneNumber')}
                    placeholder="9876543210"
                    error={touched.phoneNumber && errors.phoneNumber}
                    keyboardType="phone-pad"
                  />
                  <Text style={styles.formInputLabel}>Primary City</Text>
                  <View style={styles.cityPillsWrap}>
                    {INDIAN_CITIES.slice(0, 6).map((city) => (
                      <TouchableOpacity
                        key={city.id}
                        style={[
                          styles.cityPill,
                          values.preferredCity === city.id && styles.cityPillActive,
                        ]}
                        onPress={() => setFieldValue('preferredCity', city.id)}
                      >
                        <Text
                          style={[
                            styles.cityPillText,
                            values.preferredCity === city.id && styles.cityPillTextActive,
                          ]}
                        >
                          {city.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <PrimaryButton title="Save Changes" onPress={handleSubmit} style={{ marginTop: 12 }} />
                </View>
              )}
            </Formik>
          </View>
        </View>
      </Modal>

      {/* Preferences Modal */}
      <Modal visible={preferencesModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.card]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Preferences</Text>
              <TouchableOpacity onPress={() => setPreferencesModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.formInputLabel}>SKIN TYPE</Text>
            <View style={styles.cityPillsWrap}>
              {SKIN_TYPES.map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.cityPill, skinTypeDisplay === t && styles.cityPillActive]}
                  onPress={() => updateSkinProfile({ skinType: t }).catch(() => { })}
                >
                  <Text style={[styles.cityPillText, skinTypeDisplay === t && styles.cityPillTextActive]}>
                    {t}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <PrimaryButton
              title="Done"
              onPress={() => setPreferencesModalVisible(false)}
              style={{ marginTop: 16 }}
            />
          </View>
        </View>
      </Modal>

      {/* Notifications Modal */}
      <Modal visible={notificationsModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.card]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notifications</Text>
              <TouchableOpacity onPress={() => setNotificationsModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Morning Routine (08:00 AM)</Text>
                <Text style={styles.switchSub}>Daily skincare reminder</Text>
              </View>
              <Switch
                value={morningNotification}
                onValueChange={(v) => {
                  setMorningNotification(v);
                  updateProfile({ morningReminder: v });
                }}
                trackColor={{ true: COLORS.burgundy, false: COLORS.border }}
              />
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Evening Routine (09:00 PM)</Text>
                <Text style={styles.switchSub}>Night recovery reminder</Text>
              </View>
              <Switch
                value={eveningNotification}
                onValueChange={(v) => {
                  setEveningNotification(v);
                  updateProfile({ eveningReminder: v });
                }}
                trackColor={{ true: COLORS.burgundy, false: COLORS.border }}
              />
            </View>
            <PrimaryButton
              title="Done"
              onPress={() => setNotificationsModalVisible(false)}
              style={{ marginTop: 16 }}
            />
          </View>
        </View>
      </Modal>

      {/* Privacy & Security Modal */}
      <Modal visible={privacyModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.card]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Privacy & Security</Text>
              <TouchableOpacity onPress={() => setPrivacyModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Skin Health Processing Consent</Text>
                <Text style={styles.switchSub}>DPDP Act 2023 compliant personalization</Text>
              </View>
              <Switch
                value={consentSkin}
                onValueChange={(v) => handleToggleConsent('skin', v)}
                trackColor={{ true: COLORS.burgundy, false: COLORS.border }}
              />
            </View>
            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchTitle}>Climate & UV Location Consent</Text>
                <Text style={styles.switchSub}>Local humidity & UV guidance</Text>
              </View>
              <Switch
                value={consentLocation}
                onValueChange={(v) => handleToggleConsent('location', v)}
                trackColor={{ true: COLORS.burgundy, false: COLORS.border }}
              />
            </View>
            <TouchableOpacity style={styles.privacyActionBtn} onPress={handleExportData} disabled={exporting}>
              <Download size={16} color={COLORS.burgundy} />
              <Text style={styles.privacyActionText}>
                {exporting ? 'Exporting...' : 'Export My Data (JSON)'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.privacyActionBtn, { borderColor: '#FECDD3', backgroundColor: '#FFF5F5' }]}
              onPress={() => {
                setPrivacyModalVisible(false);
                setDeleteModalVisible(true);
              }}
            >
              <Trash2 size={16} color={COLORS.error} />
              <Text style={[styles.privacyActionText, { color: COLORS.error }]}>
                Delete Account & Purge Data
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Export Data Modal */}
      <Modal visible={exportModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.card, { maxHeight: '80%' }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Personal Data Export</Text>
              <TouchableOpacity onPress={() => setExportModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.jsonBox}>
              <Text style={styles.jsonText}>{JSON.stringify(exportedData, null, 2)}</Text>
            </ScrollView>
            <PrimaryButton title="Done" onPress={() => setExportModalVisible(false)} style={{ marginTop: 12 }} />
          </View>
        </View>
      </Modal>

      {/* Delete Account Modal */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, SHADOWS.card]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: COLORS.error }]}>Delete Account</Text>
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)}>
                <X size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.switchSub}>
              This permanently erases your account and skin records under DPDP Act 2023.
            </Text>
            <CustomInput
              label="Confirm Password"
              placeholder="Enter password"
              value={deletePassword}
              onChangeText={setDeletePassword}
              secureTextEntry
              containerStyle={{ marginTop: 12 }}
            />
            <PrimaryButton
              title={deleting ? 'Deleting...' : 'Confirm Erasure'}
              loading={deleting}
              onPress={handleDeleteAccount}
              style={{ backgroundColor: COLORS.error, marginTop: 8 }}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  headerTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 28,
    color: '#2C1A14',
  },
  headerSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#7A5C4A',
    marginTop: 2,
  },
  settingsBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    ...SHADOWS.subtle,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 18,
  },
  avatarRing: {
    width: 108,
    height: 108,
    borderRadius: 54,
    padding: 3,
    backgroundColor: '#1C1A18',
    borderWidth: 2,
    borderColor: '#C9A96E',
    marginBottom: 12,
    position: 'relative',
    ...SHADOWS.card,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 50,
  },
  editAvatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201, 169, 110, 0.45)',
    ...SHADOWS.subtle,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  userName: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 22,
    color: '#2C1A14',
  },
  userEmail: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#7A5C4A',
    marginTop: 2,
  },
  skinSummaryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 22,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    marginBottom: 20,
    ...SHADOWS.subtle,
  },
  summaryHalf: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  summaryIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(201, 169, 110, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#8A7060',
  },
  summaryValue: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: '#2C1A14',
    marginTop: 1,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(201, 169, 110, 0.25)',
    marginHorizontal: 10,
  },
  statsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statsTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 18,
    color: '#2C1A14',
  },
  viewDetailsText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#8A6A4B',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    ...SHADOWS.subtle,
  },
  statNum: {
    fontFamily: 'Inter_700Bold',
    fontSize: 20,
    color: '#2C1A14',
  },
  statLabel: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#7A5C4A',
    marginTop: 2,
  },
  menuCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 22,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    marginBottom: 20,
    ...SHADOWS.subtle,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201, 169, 110, 0.16)',
  },
  menuIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(201, 169, 110, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuLabel: {
    flex: 1,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: '#2C1A14',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.76)',
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    ...SHADOWS.subtle,
  },
  logoutText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: COLORS.burgundy,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(41, 35, 38, 0.55)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: '#FAF5EE',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.9)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 20,
    color: '#2C1A14',
  },
  formInputLabel: {
    ...TYPOGRAPHY.overline,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  cityPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  cityPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cityPillActive: {
    backgroundColor: '#2C1A14',
    borderColor: '#2C1A14',
  },
  cityPillText: {
    ...TYPOGRAPHY.caption,
    fontSize: 11,
    color: '#2C1A14',
  },
  cityPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201,169,110,0.16)',
  },
  switchTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: '#2C1A14',
  },
  switchSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 11,
    color: '#7A5C4A',
    marginTop: 2,
  },
  privacyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FFFFFF',
    marginTop: 12,
  },
  privacyActionText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: COLORS.burgundy,
  },
  jsonBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 10,
    maxHeight: 280,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  jsonText: {
    fontFamily: 'monospace',
    fontSize: 10,
    color: '#2C1A14',
  },
});

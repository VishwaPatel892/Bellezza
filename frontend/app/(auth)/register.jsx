import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Sparkles, User, Mail, Lock } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { COLORS, SPACING, RADIUS, SHADOWS } from '@/constants/theme';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { CustomInput } from '@/components/common/CustomInput';

const registerSchema = Yup.object().shape({
  name: Yup.string().trim().min(2, 'Name must be at least 2 characters').required('Full name is required'),
  email: Yup.string().email('Please enter a valid email address').required('Email is required'),
  password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Please confirm your password'),
});

export default function RegisterScreen() {
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleRegister = async (values, { setFieldError }) => {
    setLoading(true);
    setServerError('');
    try {
      await register(values.name, values.email, values.password);
      router.replace('/(tabs)/home');
    } catch (err) {
      if (err.status === 409) {
        setFieldError('email', 'An account with this email address already exists.');
        setServerError('An account with this email address already exists. Please sign in instead.');
      } else if (err.errors) {
        if (err.errors.name) setFieldError('name', err.errors.name);
        if (err.errors.email) setFieldError('email', err.errors.email);
        if (err.errors.password) setFieldError('password', err.errors.password);
      } else {
        setServerError(err?.message || 'Could not create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FBF7F2', '#F5EBDB', '#EDD9C0']}
      style={styles.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenContainer scrollable padded={false} style={styles.container}>
          <View style={styles.contentWrap}>
            <View style={styles.brandHeader}>
              <View style={styles.iconCircle}>
                <Sparkles size={22} color="#C9A96E" strokeWidth={1.5} />
              </View>
              <Text style={styles.brandTitle}>Bellezza</Text>
              <Text style={styles.welcomeTitle}>Create Account</Text>
              <Text style={styles.welcomeSub}>Begin your personalized skincare journey</Text>
            </View>

            <View style={styles.card}>
              {serverError ? (
                <View style={styles.serverErrorBox}>
                  <Text style={styles.serverErrorText}>{serverError}</Text>
                </View>
              ) : null}

              <Formik
                initialValues={{ name: '', email: '', password: '', confirmPassword: '' }}
                validationSchema={registerSchema}
                onSubmit={handleRegister}
              >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                  <View>
                    <View style={styles.fieldRow}>
                      <View style={styles.fieldIcon}><User size={16} color={COLORS.textMuted} /></View>
                      <CustomInput
                        placeholder="Full name"
                        value={values.name}
                        onChangeText={(text) => {
                          setServerError('');
                          handleChange('name')(text);
                        }}
                        onBlur={handleBlur('name')}
                        error={touched.name && errors.name}
                        style={styles.fieldInput}
                      />
                    </View>

                    <View style={styles.fieldRow}>
                      <View style={styles.fieldIcon}><Mail size={16} color={COLORS.textMuted} /></View>
                      <CustomInput
                        placeholder="Email address"
                        value={values.email}
                        onChangeText={(text) => {
                          setServerError('');
                          handleChange('email')(text);
                        }}
                        onBlur={handleBlur('email')}
                        error={touched.email && errors.email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.fieldInput}
                      />
                    </View>

                    <View style={styles.fieldRow}>
                      <View style={styles.fieldIcon}><Lock size={16} color={COLORS.textMuted} /></View>
                      <CustomInput
                        placeholder="Password (min. 6 characters)"
                        value={values.password}
                        onChangeText={(text) => {
                          setServerError('');
                          handleChange('password')(text);
                        }}
                        onBlur={handleBlur('password')}
                        error={touched.password && errors.password}
                        secureTextEntry
                        style={styles.fieldInput}
                      />
                    </View>

                    <View style={styles.fieldRow}>
                      <View style={styles.fieldIcon}><Lock size={16} color={COLORS.textMuted} /></View>
                      <CustomInput
                        placeholder="Confirm password"
                        value={values.confirmPassword}
                        onChangeText={handleChange('confirmPassword')}
                        onBlur={handleBlur('confirmPassword')}
                        error={touched.confirmPassword && errors.confirmPassword}
                        secureTextEntry
                        style={styles.fieldInput}
                      />
                    </View>

                    <TouchableOpacity
                      style={[styles.primaryBtn, loading && { opacity: 0.65 }]}
                      onPress={handleSubmit}
                      disabled={loading}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.primaryBtnText}>
                        {loading ? 'Creating Account...' : 'Sign Up'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Formik>
            </View>

            <View style={styles.footerRow}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.replace('/(auth)/login')}>
                <Text style={styles.footerLink}>Log In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScreenContainer>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: { flex: 1 },
  container: { backgroundColor: 'transparent', flex: 1 },
  contentWrap: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 28,
    justifyContent: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 22,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.4)',
    marginBottom: 8,
  },
  brandTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 34,
    color: '#2C1A14',
    marginBottom: 4,
  },
  welcomeTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 19,
    color: '#2C1A14',
    marginBottom: 2,
  },
  welcomeSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#8A7060',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.76)',
    borderRadius: RADIUS.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    marginBottom: 18,
    ...SHADOWS.card,
  },
  fieldRow: { position: 'relative', marginBottom: 10 },
  fieldIcon: { position: 'absolute', left: 14, top: 14, zIndex: 1 },
  fieldInput: { paddingLeft: 42 },
  primaryBtn: {
    backgroundColor: '#1C1C1E',
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  serverErrorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: RADIUS.md,
    padding: SPACING.sm + 2,
    borderWidth: 1,
    borderColor: '#FECDD3',
    marginBottom: SPACING.md,
  },
  serverErrorText: {
    fontFamily: 'Inter_400Regular',
    color: COLORS.error,
    fontSize: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  footerLink: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#1C1C1E',
  },
});

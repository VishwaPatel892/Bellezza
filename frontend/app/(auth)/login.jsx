import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { Sparkles, Mail, Lock, Check } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { COLORS, RADIUS, SHADOWS } from '@/constants/theme';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { CustomInput } from '@/components/common/CustomInput';

const loginSchema = Yup.object().shape({
  email: Yup.string().email('Please enter a valid email address').required('Email is required'),
  password: Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
});

export default function LoginScreen() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const handleLogin = async (values, { setFieldError }) => {
    setLoading(true);
    setServerError('');
    try {
      await login(values.email, values.password);
      router.replace('/(tabs)/home');
    } catch (err) {
      if (err.status === 401) {
        setServerError('Invalid email or password. Please verify your credentials.');
      } else if (err.errors) {
        if (err.errors.email) setFieldError('email', err.errors.email);
        if (err.errors.password) setFieldError('password', err.errors.password);
      } else {
        setServerError(err?.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={['#FBF7F2', '#F4E9DC', '#EAD8C3']}
      style={styles.gradient}
      start={{ x: 0.1, y: 0 }}
      end={{ x: 0.9, y: 1 }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScreenContainer scrollable padded={false} style={styles.container}>
          <View style={styles.contentWrap}>
            {/* Brand Header */}
            <View style={styles.brandHeader}>
              <Sparkles size={22} color="#C9A96E" strokeWidth={1.6} style={{ marginBottom: 6 }} />
              <Text style={styles.brandTitle}>Bellezza</Text>
              <Text style={styles.brandTagline}>The Science of Beautiful Skin.</Text>
              <View style={styles.brandDivider} />
            </View>

            {/* Frosted Glass Card */}
            <View style={styles.card}>
              <Text style={styles.welcomeTitle}>Welcome Back</Text>
              <Text style={styles.welcomeSub}>Glow Brighter. Feel Beautiful.</Text>

              {serverError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{serverError}</Text>
                </View>
              ) : null}

              <Formik
                initialValues={{ email: '', password: '' }}
                validationSchema={loginSchema}
                onSubmit={handleLogin}
              >
                {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
                  <View>
                    {/* Email */}
                    <View style={styles.fieldRow}>
                      <View style={styles.fieldIcon} pointerEvents="none">
                        <Mail size={16} color={COLORS.textSecondary} />
                      </View>
                      <CustomInput
                        placeholder="Email Address"
                        value={values.email}
                        onChangeText={(t) => {
                          setServerError('');
                          handleChange('email')(t);
                        }}
                        onBlur={handleBlur('email')}
                        error={touched.email && errors.email}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        containerStyle={styles.inputContainer}
                        style={styles.fieldInput}
                      />
                    </View>

                    {/* Password — single eye icon inside CustomInput, masked by default */}
                    <View style={styles.fieldRow}>
                      <View style={styles.fieldIcon} pointerEvents="none">
                        <Lock size={16} color={COLORS.textSecondary} />
                      </View>
                      <CustomInput
                        placeholder="Password"
                        value={values.password}
                        onChangeText={(t) => {
                          setServerError('');
                          handleChange('password')(t);
                        }}
                        onBlur={handleBlur('password')}
                        error={touched.password && errors.password}
                        secureTextEntry={true}
                        autoCapitalize="none"
                        autoCorrect={false}
                        containerStyle={styles.inputContainer}
                        style={styles.fieldInput}
                      />
                    </View>

                    {/* Remember Me & Forgot Password */}
                    <View style={styles.optionsRow}>
                      <TouchableOpacity
                        style={styles.rememberRow}
                        onPress={() => setRememberMe((v) => !v)}
                        activeOpacity={0.7}
                      >
                        <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                          {rememberMe ? <Check size={11} color="#FFFFFF" strokeWidth={3} /> : null}
                        </View>
                        <Text style={styles.rememberText}>Remember Me</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() =>
                          Alert.alert(
                            'Reset Password',
                            'Please contact support or create a new account if you forgot your password.'
                          )
                        }
                      >
                        <Text style={styles.forgotText}>Forgot Password?</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                      style={[styles.loginBtn, loading && { opacity: 0.65 }]}
                      onPress={handleSubmit}
                      disabled={loading}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.loginBtnText}>
                        {loading ? 'Signing In...' : 'Login →'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </Formik>

              {/* Sign Up Link */}
              <View style={styles.footerRow}>
                <Text style={styles.footerText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                  <Text style={styles.footerLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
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
    paddingHorizontal: 22,
    paddingTop: 32,
    paddingBottom: 24,
    justifyContent: 'center',
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  brandTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 44,
    color: '#2C1A14',
    lineHeight: 50,
  },
  brandTagline: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#5C4033',
    marginTop: 2,
  },
  brandDivider: {
    width: 56,
    height: 1.5,
    backgroundColor: 'rgba(201, 169, 110, 0.65)',
    marginTop: 12,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderRadius: 28,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.92)',
    ...SHADOWS.card,
  },
  welcomeTitle: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: '#2C1A14',
    textAlign: 'center',
    marginBottom: 4,
  },
  welcomeSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#7A5C4A',
    textAlign: 'center',
    marginBottom: 20,
  },
  fieldRow: {
    position: 'relative',
    marginBottom: 12,
  },
  fieldIcon: {
    position: 'absolute',
    left: 16,
    top: 16,
    zIndex: 2,
  },
  inputContainer: {
    marginBottom: 0,
  },
  fieldInput: {
    paddingLeft: 32,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    marginBottom: 18,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 17,
    height: 17,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#A88E78',
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#2C1A14',
    borderColor: '#2C1A14',
  },
  rememberText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: '#5C4033',
  },
  forgotText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    color: '#5C4033',
  },
  loginBtn: {
    backgroundColor: '#1C1C1E',
    borderRadius: 999,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  loginBtnText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 15,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  errorBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: RADIUS.md,
    padding: 10,
    borderWidth: 1,
    borderColor: '#FECDD3',
    marginBottom: 12,
  },
  errorText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    color: COLORS.error,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#7A5C4A',
  },
  footerLink: {
    fontFamily: 'Inter_700Bold',
    fontSize: 13,
    color: '#2C1A14',
    textDecorationLine: 'underline',
  },
});


import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { Button, Field } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/theme';
import { demoCredentials } from '../services/storage';

const appLogo = require('../../assets/images/ustp-logo.png');

// ==========================================
// LOGIN SCREEN
// ==========================================

export function LoginScreen({ navigation }: { navigation: any }) {
  const { signIn } = useAuth();

  const [email, setEmail] = useState(demoCredentials.email);
  const [password, setPassword] = useState(demoCredentials.password);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Missing information',
        'Enter your email and password.'
      );
      return;
    }

    try {
      setBusy(true);

      await signIn(email.trim(), password);
    } catch (e) {
      Alert.alert(
        'Sign in failed',
        e instanceof Error ? e.message : 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 24,
        }}
      >
        <View style={{ alignItems: 'center', marginBottom: 30 }}>
          <Image
            source={appLogo}
            style={{ width: 155, height: 155, marginBottom: 12 }}
            resizeMode="contain"
          />

          <Text
            style={{
              fontSize: 27,
              fontWeight: '900',
              color: colors.navy,
              textAlign: 'center',
            }}
          >
            Campus Lost & Found
          </Text>

          <Text style={{ color: colors.muted, marginTop: 5 }}>
            USTP Campus Community
          </Text>
        </View>

        <View
          style={{
            backgroundColor: 'white',
            padding: 20,
            borderRadius: 18,
          }}
        >
          <Text
            style={{
              fontSize: 21,
              fontWeight: '800',
              color: colors.text,
              marginBottom: 18,
            }}
          >
            Welcome back
          </Text>

          <Field
            label="Email address"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
          />

          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title={busy ? 'Signing in...' : 'Sign In'}
            onPress={submit}
            disabled={busy}
          />

          <Button
            title="Create an account"
            secondary
            onPress={() => navigation.navigate('Register')}
          />

          <Text
            style={{
              color: colors.muted,
              fontSize: 12,
              textAlign: 'center',
              marginTop: 16,
            }}
          >
            Demo account: {demoCredentials.email} / {demoCredentials.password}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ==========================================
// REGISTER SCREEN
// ==========================================

export function RegisterScreen({
  navigation,
}: {
  navigation: any;
}) {
  const { signUp } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      Alert.alert(
        'Check your details',
        'Enter your name, a valid email, and a password with at least 6 characters.'
      );
      return;
    }

    try {
      setBusy(true);

      await signUp(name.trim(), email.trim(), password);

      Alert.alert(
        'Registration Successful',
        'Your account has been created successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (e) {
      const errorMessage =
        e instanceof Error ? e.message : 'Please try again.';

      if (
        errorMessage.startsWith(
          'Account created. Check your email'
        )
      ) {
        Alert.alert(
          'Registration Successful',
          'Your account has been created! Please check your email and confirm your account before signing in.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack(),
            },
          ]
        );
      } else {
        Alert.alert(
          'Registration Failed',
          errorMessage
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          padding: 24,
          flexGrow: 1,
          justifyContent: 'center',
        }}
      >
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Image
            source={appLogo}
            style={{ width: 135, height: 135, marginBottom: 12 }}
            resizeMode="contain"
          />

          <Text
            style={{
              fontSize: 26,
              fontWeight: '900',
              color: colors.navy,
              marginBottom: 8,
            }}
          >
            Create account
          </Text>

          <Text
            style={{
              color: colors.muted,
              textAlign: 'center',
            }}
          >
            Join the USTP campus lost and found community.
          </Text>
        </View>

        <View
          style={{
            backgroundColor: 'white',
            padding: 20,
            borderRadius: 18,
          }}
        >
          <Field
            label="Full name"
            value={name}
            onChangeText={setName}
          />

          <Field
            label="Email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <Field
            label="Password (at least 6 characters)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title={busy ? 'Creating...' : 'Register'}
            onPress={submit}
            disabled={busy}
          />

          <Button
            title="Back to sign in"
            secondary
            onPress={() => navigation.goBack()}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

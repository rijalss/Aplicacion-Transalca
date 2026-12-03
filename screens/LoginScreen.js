import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import LoginHeader from '../components/LoginHeader';
import LoginForm from '../components/LoginForm';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';

export default function LoginScreen({ navigation }) {
  const [selectedRole, setSelectedRole] = useState('cliente');
  const [nombreUsuario, setNombreUsuario] = useState('cliente_demo');
  const [contraseniaUsuario, setContraseniaUsuario] = useState('Transalca123');
  const { theme } = useTheme();
  const { loginUser } = useUser();

  const handleLogin = (role, username) => {
    loginUser(role, username);
    navigation.reset({
      index: 0,
      routes: [{ name: role === 'admin' ? 'AdminDashboard' : 'ClientHome' }],
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.primary }]}>
      <StatusBar style="light" />

      <View style={[styles.topSection, { backgroundColor: theme.colors.primary }]}>
        <LoginHeader />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.bottomSection, { backgroundColor: theme.colors.background }]}
      >
        <ScrollView
          contentContainerStyle={styles.formContainer}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <LoginForm
            nombreUsuario={nombreUsuario}
            setNombreUsuario={setNombreUsuario}
            contraseniaUsuario={contraseniaUsuario}
            setContraseniaUsuario={setContraseniaUsuario}
            selectedRole={selectedRole}
            setSelectedRole={setSelectedRole}
            onLogin={handleLogin}
            navigation={navigation}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topSection: {
    flex: 0.38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSection: {
    flex: 0.62,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  formContainer: {
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 30,
  },
});

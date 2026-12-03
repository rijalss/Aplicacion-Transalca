import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import CustomAlert from '../components/CustomAlert';

export default function RecoverPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const { theme } = useTheme();
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const handleRecover = () => {
    if (!email.trim() || !email.includes('@')) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Por favor ingresa un correo electrónico válido.',
        buttons: [
          {
            text: 'Entendido',
            onPress: () => setAlertInfo((prev) => ({ ...prev, visible: false })),
          },
        ],
      });
      return;
    }

    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `Se enviaron las instrucciones de recuperación al correo ${email.trim()}.`,
      buttons: [
        {
          text: 'Volver al Login',
          onPress: () => {
            setAlertInfo((prev) => ({ ...prev, visible: false }));
            navigation.goBack();
          },
        },
      ],
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="key-outline" size={38} color={theme.colors.primary} />
        </View>
        <Text style={[styles.title, { color: theme.colors.text }]}>Recuperar Contraseña</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Ingresa tu correo registrado en Transalca Group y te enviaremos un enlace temporal.
        </Text>

        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.card,
              borderColor: theme.colors.border,
              color: theme.colors.text,
            },
          ]}
          placeholder="correo@ejemplo.com"
          placeholderTextColor={theme.colors.textSecondary}
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TouchableOpacity
          style={[styles.submitButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleRecover}
        >
          <Text style={styles.submitText}>Enviar Instrucciones</Text>
        </TouchableOpacity>
      </View>

      <CustomAlert
        visible={alertInfo.visible}
        title={alertInfo.title}
        message={alertInfo.message}
        buttons={alertInfo.buttons}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 52,
  },
  backButton: {
    width: 42,
    height: 42,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 60,
  },
  iconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 26,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 15,
    fontSize: 15,
    marginBottom: 18,
  },
  submitButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

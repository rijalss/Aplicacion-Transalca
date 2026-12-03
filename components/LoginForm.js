import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export default function LoginForm({
  nombreUsuario,
  setNombreUsuario,
  contraseniaUsuario,
  setContraseniaUsuario,
  selectedRole,
  setSelectedRole,
  onLogin,
  navigation,
}) {
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { theme } = useTheme();

  const validate = () => {
    let valid = true;
    const newErrors = {};

    if (!nombreUsuario.trim()) {
      newErrors.nombreUsuario = 'Ingrese su usuario o correo';
      valid = false;
    } else if (nombreUsuario.trim().length < 4) {
      newErrors.nombreUsuario = 'Debe tener al menos 4 caracteres';
      valid = false;
    }

    if (!contraseniaUsuario.trim()) {
      newErrors.contraseniaUsuario = 'Ingrese su contraseña';
      valid = false;
    } else if (contraseniaUsuario.trim().length < 4) {
      newErrors.contraseniaUsuario = 'Debe tener al menos 4 caracteres';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleSubmit = () => {
    if (validate()) {
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onLogin(selectedRole, nombreUsuario);
      }, 450);
    }
  };

  const handleQuickFill = (role) => {
    setSelectedRole(role);
    setNombreUsuario(role === 'admin' ? 'admin_transalca' : 'cliente_demo');
    setContraseniaUsuario('Transalca123');
    setErrors({});
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Iniciar Sesión</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Selecciona el perfil de acceso e ingresa tus datos
      </Text>

      <View
        style={[
          styles.roleSelector,
          { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.roleTab,
            selectedRole === 'cliente' && { backgroundColor: theme.colors.primary },
          ]}
          onPress={() => handleQuickFill('cliente')}
        >
          <Ionicons
            name="cart-outline"
            size={18}
            color={selectedRole === 'cliente' ? '#FFF' : theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.roleText,
              { color: selectedRole === 'cliente' ? '#FFF' : theme.colors.textSecondary },
            ]}
          >
            Cliente
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.roleTab,
            selectedRole === 'admin' && { backgroundColor: theme.colors.primary },
          ]}
          onPress={() => handleQuickFill('admin')}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={18}
            color={selectedRole === 'admin' ? '#FFF' : theme.colors.textSecondary}
          />
          <Text
            style={[
              styles.roleText,
              { color: selectedRole === 'admin' ? '#FFF' : theme.colors.textSecondary },
            ]}
          >
            Administrador
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Usuario</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.card,
              borderColor: errors.nombreUsuario ? '#DC2626' : theme.colors.border,
              color: theme.colors.text,
            },
          ]}
          placeholder="Ej: cliente_demo"
          placeholderTextColor={theme.colors.textSecondary}
          value={nombreUsuario}
          onChangeText={(text) => {
            setNombreUsuario(text);
            if (errors.nombreUsuario) setErrors({ ...errors, nombreUsuario: null });
          }}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {errors.nombreUsuario && <Text style={styles.errorText}>{errors.nombreUsuario}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Contraseña</Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.colors.card,
              borderColor: errors.contraseniaUsuario ? '#DC2626' : theme.colors.border,
              color: theme.colors.text,
            },
          ]}
          placeholder="Ingrese su contraseña"
          placeholderTextColor={theme.colors.textSecondary}
          value={contraseniaUsuario}
          onChangeText={(text) => {
            setContraseniaUsuario(text);
            if (errors.contraseniaUsuario) setErrors({ ...errors, contraseniaUsuario: null });
          }}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        {errors.contraseniaUsuario && (
          <Text style={styles.errorText}>{errors.contraseniaUsuario}</Text>
        )}
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          { backgroundColor: theme.colors.primary },
          isLoading && styles.buttonDisabled,
        ]}
        onPress={handleSubmit}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            Entrar como {selectedRole === 'admin' ? 'Administrador' : 'Cliente'}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.forgotPasswordLink}
        onPress={() => navigation.navigate('RecoverPassword')}
      >
        <Text style={[styles.forgotPasswordText, { color: theme.colors.primary }]}>
          ¿Olvidaste tu contraseña?
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 18,
  },
  roleSelector: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    marginBottom: 18,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 9,
    gap: 6,
  },
  roleText: {
    fontSize: 14,
    fontWeight: '700',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    marginTop: 4,
  },
  button: {
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    marginTop: 6,
    shadowColor: '#E67E22',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 5,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  forgotPasswordLink: {
    alignItems: 'center',
    marginTop: 18,
    paddingVertical: 6,
  },
  forgotPasswordText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

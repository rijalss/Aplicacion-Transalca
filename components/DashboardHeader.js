import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useStore } from '../context/StoreContext';

export default function DashboardHeader({ subtitle = 'Bienvenido a Transalca', showCart = false }) {
  const navigation = useNavigation();
  const { theme, toggleTheme, isDarkMode } = useTheme();
  const { userData } = useUser();
  const { cartCount } = useStore();

  return (
    <View style={styles.header}>
      <View style={styles.titleBlock}>
        <Text style={[styles.greeting, { color: theme.colors.text }]} numberOfLines={1}>
          Hola, {userData.nombre}
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <View style={styles.rightContainer}>
        {showCart && (
          <TouchableOpacity
            style={[
              styles.iconButton,
              { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
            ]}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="cart-outline" size={21} color={theme.colors.primary} />
            {cartCount > 0 && (
              <View style={[styles.badge, { backgroundColor: theme.colors.primary }]}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.iconButton,
            { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
          ]}
          onPress={toggleTheme}
        >
          <Ionicons
            name={isDarkMode ? 'sunny' : 'moon'}
            size={20}
            color={theme.colors.text}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.avatarContainer, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('Profile')}
        >
          {userData.image ? (
            <Image source={{ uri: userData.image }} style={styles.avatar} />
          ) : (
            <Text style={styles.avatarText}>{userData.nombre.charAt(0)}</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 12 : 20,
    paddingBottom: 14,
    paddingHorizontal: 20,
  },
  titleBlock: {
    flex: 1,
    marginRight: 10,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    borderWidth: 1,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  greeting: {
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '800',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
});

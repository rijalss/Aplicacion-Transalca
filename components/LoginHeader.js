import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function LoginHeader() {
  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/transalca-logo.png')}
          style={styles.logo}
        />
      </View>
      <Text style={styles.title}>Transalca Group</Text>
      <Text style={styles.subtitle}>
        Cauchos, Repuestos, Lubricantes y Servicios Automotrices
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  logoContainer: {
    width: 104,
    height: 104,
    backgroundColor: '#FFFFFF',
    borderRadius: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  logo: {
    width: 74,
    height: 74,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.92)',
    textAlign: 'center',
    lineHeight: 18,
  },
});

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import DashboardHeader from '../components/DashboardHeader';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';
import { useUser } from '../context/UserContext';

export default function ClientHomeScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  const { catalog, cartCount, orders, branches, bcvRate, tickets, qrCodes } = useStore();
  const { userData } = useUser();

  const isMobile = width < 768;
  const numColumns = isMobile ? 1 : 2;
  const gap = 16;
  const padding = 20;
  const cardWidth = (width - padding * 2 - gap * (numColumns - 1)) / numColumns;

  const myOrders = orders.filter((o) => o.clienteId === userData.id);
  const activeCatalogCount = catalog.filter((c) => c.estado === 'Activo').length;
  const myOpenTicketsCount = tickets.filter(
    (t) =>
      (t.clienteId === userData.id || t.clienteCedula === userData.cedula) &&
      t.estado !== 'cerrado' &&
      t.estado !== 'resuelto'
  ).length;
  const activeQrCount = qrCodes.filter((q) => q.activo).length;

  const clientModules = [
    {
      id: 1,
      title: 'Catálogo Transalca',
      subtitle: 'Cauchos, repuestos y servicios',
      icon: 'grid',
      screen: 'Catalog',
      color: '#E67E22',
      countNumber: activeCatalogCount,
      countLabel: 'Disponibles',
    },
    {
      id: 2,
      title: 'Mi Carrito',
      subtitle: 'Finalizar compra y comprobante',
      icon: 'cart',
      screen: 'Cart',
      color: '#16A34A',
      countNumber: cartCount,
      countLabel: 'En carrito',
    },
    {
      id: 3,
      title: 'Mis Pedidos',
      subtitle: 'Estado de compras y pagos',
      icon: 'receipt',
      screen: 'MyOrders',
      color: '#2563EB',
      countNumber: myOrders.length,
      countLabel: 'Órdenes',
    },
    {
      id: 4,
      title: 'Escáner QR',
      subtitle: 'Facturas, promos y pagos',
      icon: 'qr-code',
      screen: 'Scanner',
      color: '#7C3AED',
      countNumber: activeQrCount,
      countLabel: 'QR Activos',
    },
    {
      id: 5,
      title: 'Ayuda y Soporte',
      subtitle: 'Guías, FAQ y tickets',
      icon: 'headset',
      screen: 'ClientHelp',
      color: '#0891B2',
      countNumber: myOpenTicketsCount,
      countLabel: 'Abiertos',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <DashboardHeader subtitle="Tienda en línea Transalca Group" showCart={true} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.banner, { backgroundColor: theme.colors.primary }]}>
          <View style={styles.bannerLeft}>
            <Text style={styles.bannerTag}>COMPRA RÁPIDA Y SEGURA</Text>
            <Text style={styles.bannerTitle}>Todo para tu vehículo en un solo lugar</Text>
            <Text style={styles.bannerSub}>
              Tasa referencial BCV: Bs. {bcvRate.toFixed(2)} • Pago Móvil, Zelle y Binance
            </Text>
          </View>
          <Ionicons name="car-sport" size={46} color="rgba(255,255,255,0.9)" />
        </View>

        <View style={styles.cardsContainer}>
          {clientModules.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.cardWrapper, { width: isMobile ? '100%' : cardWidth }]}
              onPress={() => navigation.navigate(item.screen)}
              activeOpacity={0.88}
            >
              <View
                style={[
                  styles.card,
                  { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
                ]}
              >
                <View style={styles.leftColumn}>
                  <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                    <Ionicons name={item.icon} size={30} color={item.color} />
                  </View>
                  <View style={styles.textContainer}>
                    <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.cardAction, { color: theme.colors.textSecondary }]}>
                      {item.subtitle}
                    </Text>
                  </View>
                </View>

                <View style={styles.rightColumn}>
                  <View style={[styles.countContainer, { backgroundColor: item.color + '20' }]}>
                    <Text style={[styles.bigCount, { color: item.color }]}>{item.countNumber}</Text>
                  </View>
                  <Text style={[styles.countLabel, { color: item.color }]}>{item.countLabel}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Sucursales Activas ({branches.length})
        </Text>
        {branches.map((branch) => (
          <View
            key={branch.id}
            style={[
              styles.branchCard,
              { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
            ]}
          >
            <View style={[styles.branchIcon, { backgroundColor: theme.colors.primarySoft }]}>
              <Ionicons name="location-outline" size={22} color={theme.colors.primary} />
            </View>
            <View style={styles.branchInfo}>
              <Text style={[styles.branchName, { color: theme.colors.text }]}>{branch.nombre}</Text>
              <Text style={[styles.branchAddress, { color: theme.colors.textSecondary }]}>
                {branch.direccion}
              </Text>
              <Text style={[styles.branchHours, { color: theme.colors.primary }]}>
                {branch.horario} • {branch.telefono}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 6,
    paddingBottom: 32,
  },
  banner: {
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    elevation: 4,
  },
  bannerLeft: {
    flex: 1,
    marginRight: 12,
  },
  bannerTag: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 4,
  },
  bannerSub: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 12,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 24,
  },
  cardWrapper: {
    marginBottom: 0,
  },
  card: {
    borderRadius: 20,
    padding: 18,
    height: 152,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  leftColumn: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginRight: 10,
  },
  rightColumn: {
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  textContainer: {
    marginTop: 'auto',
  },
  bigCount: {
    fontSize: 24,
    fontWeight: '800',
  },
  countLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 2,
  },
  cardAction: {
    fontSize: 13,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  branchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  branchIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  branchInfo: {
    flex: 1,
  },
  branchName: {
    fontSize: 14,
    fontWeight: '700',
  },
  branchAddress: {
    fontSize: 12,
    marginTop: 2,
  },
  branchHours: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
});

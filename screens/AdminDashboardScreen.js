import React, { useState } from 'react';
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
import Card from '../components/Card';
import OrderDetailModal from '../components/OrderDetailModal';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

export default function AdminDashboardScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  const {
    catalog,
    orders,
    branches,
    mechanics,
    serviceMechanics,
    tickets,
    clients,
    companies,
    qrValidations,
    approveOrder,
    rejectOrder,
  } = useStore();

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const isMobile = width < 768;
  const numColumns = isMobile ? 1 : 2;
  const gap = 14;
  const padding = 20;
  const cardWidth = (width - padding * 2 - gap * (numColumns - 1)) / numColumns;

  const pendingOrders = orders.filter((o) => o.estado === 'Pendiente');
  const approvedTotal = orders
    .filter((o) => o.estado === 'Aprobado')
    .reduce((acc, o) => acc + o.total, 0);
  const activeServicesCount = catalog.filter(
    (c) => c.tipo === 'Servicio' && c.estado === 'Activo'
  ).length;
  const activeMechanicsListCount = mechanics.filter((m) => m.estado === 'Activo').length;
  const activeMechanicsCount = serviceMechanics.filter(
    (s) => s.estado !== 'completado' && s.estado !== 'cancelado'
  ).length;
  const openTicketsCount = tickets.filter(
    (t) => t.estado !== 'resuelto' && t.estado !== 'cerrado'
  ).length;
  const pendingQrCount = qrValidations.filter((v) => v.estado === 'pendiente').length;

  const dashboardCards = [
    {
      id: 1,
      title: 'Pagos Pendientes',
      subtitle: 'Validar comprobantes',
      icon: 'alert-circle',
      color: '#DC2626',
      countNumber: pendingOrders.length,
      countLabel: 'Por revisar',
      onPress: () => navigation.navigate('AdminPayments', { initialFilter: 'Pendiente' }),
    },
    {
      id: 2,
      title: 'Órdenes de Venta',
      subtitle: `Aprobado: USD ${approvedTotal.toFixed(2)}`,
      icon: 'cart',
      color: '#16A34A',
      countNumber: orders.length,
      countLabel: 'Registradas',
      onPress: () => navigation.navigate('AdminPayments', { initialFilter: 'Todos' }),
    },
    {
      id: 3,
      title: 'Catálogo y Stock',
      subtitle: 'Productos y servicios',
      icon: 'cube',
      color: '#E67E22',
      countNumber: catalog.length,
      countLabel: 'Ítems activos',
      onPress: () => navigation.navigate('AdminProducts'),
    },
    {
      id: 4,
      title: 'Servicios',
      subtitle: 'Catálogo de taller y precios',
      icon: 'build',
      color: '#EA580C',
      countNumber: activeServicesCount,
      countLabel: 'Activos',
      onPress: () => navigation.navigate('AdminServices'),
    },
    {
      id: 5,
      title: 'Mecánicos',
      subtitle: 'Personal y disponibilidad',
      icon: 'person-circle',
      color: '#B45309',
      countNumber: activeMechanicsListCount,
      countLabel: 'Activos',
      onPress: () => navigation.navigate('AdminMechanics'),
    },
    {
      id: 6,
      title: 'Servicio Mecánico',
      subtitle: 'Asignaciones y comisiones',
      icon: 'construct',
      color: '#D97706',
      countNumber: activeMechanicsCount,
      countLabel: 'En taller',
      onPress: () => navigation.navigate('AdminServiceMechanics'),
    },
    {
      id: 7,
      title: 'Tickets Soporte',
      subtitle: 'Chat y seguimiento',
      icon: 'chatbubbles',
      color: '#0891B2',
      countNumber: openTicketsCount,
      countLabel: 'Abiertos',
      onPress: () => navigation.navigate('AdminTickets'),
    },
    {
      id: 8,
      title: 'Clientes',
      subtitle: 'Vehículos e historial',
      icon: 'people',
      color: '#4F46E5',
      countNumber: clients.length,
      countLabel: 'Registrados',
      onPress: () => navigation.navigate('AdminClients'),
    },
    {
      id: 9,
      title: 'Empresas',
      subtitle: 'Flotas, rep. y crédito',
      icon: 'business',
      color: '#0F766E',
      countNumber: companies.length,
      countLabel: 'Empresas',
      onPress: () => navigation.navigate('AdminCompanies'),
    },
    {
      id: 10,
      title: 'Escáner QR',
      subtitle: 'Validar facturas y pagos',
      icon: 'qr-code',
      color: '#7C3AED',
      countNumber: pendingQrCount,
      countLabel: 'Solicitudes',
      onPress: () => navigation.navigate('Scanner'),
    },
    {
      id: 11,
      title: 'Sucursales Activas',
      subtitle: 'Ver sedes y horarios',
      icon: 'location',
      color: '#2563EB',
      countNumber: branches.length,
      countLabel: 'Sedes',
      onPress: () =>
        setAlertInfo({
          visible: true,
          title: 'Sucursales Transalca',
          message: branches
            .map((b) => `• ${b.nombre}\n  ${b.direccion}\n  ${b.horario}`)
            .join('\n\n'),
          buttons: [{ text: 'Cerrar', onPress: hideAlert }],
        }),
    },
  ];

  const handleConfirmApprove = (order) => {
    setSelectedOrder(null);
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Deseas aprobar el pago de la orden ${order.codigo} (${order.clienteNombre}) por USD ${order.total.toFixed(
        2
      )}?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Aprobar',
          onPress: () => {
            approveOrder(order.id);
            hideAlert();
          },
        },
      ],
    });
  };

  const handleConfirmReject = (order) => {
    setSelectedOrder(null);
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Deseas rechazar el pago de la orden ${order.codigo}? El stock reservado se repondrá automáticamente.`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Rechazar',
          style: 'destructive',
          onPress: () => {
            rejectOrder(order.id);
            hideAlert();
          },
        },
      ],
    });
  };

  const getBadgeColors = (estado) => {
    if (estado === 'Aprobado') return { bg: theme.colors.successBg, text: theme.colors.success };
    if (estado === 'Rechazado') return { bg: theme.colors.dangerBg, text: theme.colors.danger };
    return { bg: theme.colors.warningBg, text: theme.colors.warning };
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <DashboardHeader subtitle="Panel Administrativo Transalca" showCart={false} />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.cardsContainer}>
          {dashboardCards.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.cardWrapper, { width: isMobile ? '100%' : cardWidth }]}
              onPress={item.onPress}
              activeOpacity={0.88}
            >
              <View
                style={[
                  styles.metricCard,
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

        <View style={styles.recentHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
            Órdenes Recientes
          </Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('AdminPayments', { initialFilter: 'Todos' })}
          >
            <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>Ver todas →</Text>
          </TouchableOpacity>
        </View>

        {orders.slice(0, 4).map((order) => {
          const badge = getBadgeColors(order.estado);
          return (
            <Card key={order.id} onPress={() => setSelectedOrder(order)}>
              <View style={styles.orderRow}>
                <View style={styles.orderInfo}>
                  <Text style={[styles.orderCode, { color: theme.colors.text }]}>
                    {order.codigo} • {order.clienteNombre}
                  </Text>
                  <Text style={[styles.orderMeta, { color: theme.colors.textSecondary }]}>
                    {order.metodoPago} (Ref: {order.referencia}) • {order.fecha}
                  </Text>
                </View>
                <View style={styles.orderRight}>
                  <Text style={[styles.orderTotal, { color: theme.colors.primary }]}>
                    USD {order.total.toFixed(2)}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusText, { color: badge.text }]}>{order.estado}</Text>
                  </View>
                </View>
              </View>
            </Card>
          );
        })}
      </ScrollView>

      <OrderDetailModal
        visible={!!selectedOrder}
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        isAdmin={true}
        onApprove={handleConfirmApprove}
        onReject={handleConfirmReject}
      />

      <CustomAlert
        visible={alertInfo.visible}
        title={alertInfo.title}
        message={alertInfo.message}
        buttons={alertInfo.buttons}
      />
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
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 24,
  },
  cardWrapper: {
    marginBottom: 0,
  },
  metricCard: {
    borderRadius: 20,
    padding: 18,
    height: 150,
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
    marginRight: 8,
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
    fontSize: 12,
    fontWeight: '500',
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderInfo: {
    flex: 1,
    marginRight: 10,
  },
  orderCode: {
    fontSize: 14,
    fontWeight: '700',
  },
  orderMeta: {
    fontSize: 12,
    marginTop: 3,
  },
  orderRight: {
    alignItems: 'flex-end',
  },
  orderTotal: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 7,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
});

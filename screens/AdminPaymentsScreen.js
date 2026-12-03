import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import OrderDetailModal from '../components/OrderDetailModal';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

export default function AdminPaymentsScreen({ route }) {
  const { theme } = useTheme();
  const { orders, bcvRate, approveOrder, rejectOrder } = useStore();

  const initialTab = route?.params?.initialFilter || 'Pendiente';
  const [statusFilter, setStatusFilter] = useState(initialTab);
  const [searchText, setSearchText] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  useEffect(() => {
    if (route?.params?.initialFilter) {
      setStatusFilter(route.params.initialFilter);
    }
  }, [route?.params?.initialFilter]);

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const pendingCount = orders.filter((o) => o.estado === 'Pendiente').length;

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'Todos' || order.estado === statusFilter;
    const q = searchText.toLowerCase();
    const matchesSearch =
      order.codigo.toLowerCase().includes(q) ||
      order.clienteNombre.toLowerCase().includes(q) ||
      order.clienteCedula.toLowerCase().includes(q) ||
      order.metodoPago.toLowerCase().includes(q) ||
      order.referencia.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const confirmApprove = (order) => {
    setSelectedOrder(null);
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Aprobar el comprobante de ${order.clienteNombre} para la orden ${order.codigo} por USD ${order.total.toFixed(
        2
      )}?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Aprobar Pago',
          onPress: () => {
            approveOrder(order.id);
            setAlertInfo({
              visible: true,
              title: 'Éxito',
              message: `La orden ${order.codigo} fue marcada como Aprobada.`,
              buttons: [{ text: 'OK', onPress: hideAlert }],
            });
          },
        },
      ],
    });
  };

  const confirmReject = (order) => {
    setSelectedOrder(null);
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Rechazar el pago de la orden ${order.codigo}? El stock de los productos se repondrá en el inventario.`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Rechazar',
          style: 'destructive',
          onPress: () => {
            rejectOrder(order.id);
            setAlertInfo({
              visible: true,
              title: 'Advertencia',
              message: `La orden ${order.codigo} fue marcada como Rechazada.`,
              buttons: [{ text: 'OK', onPress: hideAlert }],
            });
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

  const renderItem = ({ item }) => {
    const badge = getBadgeColors(item.estado);
    const totalBs = (item.total * bcvRate).toFixed(2);

    return (
      <Card onPress={() => setSelectedOrder(item)}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="document-text-outline" size={22} color={theme.colors.primary} />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.orderCode, { color: theme.colors.text }]}>{item.codigo}</Text>
            <Text style={[styles.orderDate, { color: theme.colors.textSecondary }]}>
              {item.fecha}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.text }]}>{item.estado}</Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <InfoRow label="Cliente" value={`${item.clienteNombre} (${item.clienteCedula})`} />
        <InfoRow label="Sucursal" value={item.sucursal} />
        <InfoRow label="Pago / Ref" value={`${item.metodoPago} • #${item.referencia}`} />
        <InfoRow
          label="Monto Total"
          value={`USD ${item.total.toFixed(2)} (Bs. ${totalBs})`}
          valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
        />

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.inspectBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => setSelectedOrder(item)}
          >
            <Ionicons name="eye-outline" size={16} color={theme.colors.text} />
            <Text style={[styles.inspectBtnText, { color: theme.colors.text }]}>
              Ver Comprobante
            </Text>
          </TouchableOpacity>

          {item.estado === 'Pendiente' && (
            <View style={styles.quickDecisions}>
              <TouchableOpacity
                style={[styles.smallActionBtn, { backgroundColor: '#DC2626' }]}
                onPress={() => confirmReject(item)}
              >
                <Ionicons name="close" size={18} color="#FFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.smallActionBtn, { backgroundColor: '#16A34A' }]}
                onPress={() => confirmApprove(item)}
              >
                <Ionicons name="checkmark" size={18} color="#FFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Card>
    );
  };

  const tabs = [
    { key: 'Pendiente', label: `Pendientes (${pendingCount})` },
    { key: 'Todos', label: `Todos (${orders.length})` },
    { key: 'Aprobado', label: 'Aprobados' },
    { key: 'Rechazado', label: 'Rechazados' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border },
        ]}
      >
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar por orden, cliente, cédula o referencia..."
        />

        <View style={styles.tabsRow}>
          {tabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setStatusFilter(tab.key)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    { color: active ? '#FFFFFF' : theme.colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredOrders}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle-outline" size={50} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No hay órdenes para mostrar en este filtro
            </Text>
          </View>
        }
      />

      <OrderDetailModal
        visible={!!selectedOrder}
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        isAdmin={true}
        onApprove={confirmApprove}
        onReject={confirmReject}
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
  topBar: {
    padding: 14,
    borderBottomWidth: 1,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  tabChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  orderCode: {
    fontSize: 16,
    fontWeight: '800',
  },
  orderDate: {
    fontSize: 12,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  inspectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    gap: 6,
  },
  inspectBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  quickDecisions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallActionBtn: {
    width: 38,
    height: 38,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 50,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 15,
  },
});

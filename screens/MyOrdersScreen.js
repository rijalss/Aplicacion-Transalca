import React, { useState } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';
import { useUser } from '../context/UserContext';

export default function MyOrdersScreen() {
  const { theme } = useTheme();
  const { orders } = useStore();
  const { userData } = useUser();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const clientOrders = orders.filter((order) => {
    const belongsToClient = order.clienteId === userData.id;
    const matchesStatus = statusFilter === 'Todos' || order.estado === statusFilter;
    const matchesSearch =
      order.codigo.toLowerCase().includes(searchText.toLowerCase()) ||
      order.metodoPago.toLowerCase().includes(searchText.toLowerCase()) ||
      order.referencia.toLowerCase().includes(searchText.toLowerCase());
    return belongsToClient && matchesStatus && matchesSearch;
  });

  const getBadgeColors = (estado) => {
    if (estado === 'Aprobado') return { bg: theme.colors.successBg, text: theme.colors.success };
    if (estado === 'Rechazado') return { bg: theme.colors.dangerBg, text: theme.colors.danger };
    return { bg: theme.colors.warningBg, text: theme.colors.warning };
  };

  const renderOrder = ({ item }) => {
    const badge = getBadgeColors(item.estado);
    return (
      <Card onPress={() => setSelectedOrder(item)}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconCircle, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="receipt-outline" size={22} color={theme.colors.primary} />
          </View>
          <View style={styles.headerInfo}>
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

        <InfoRow label="Sucursal" value={item.sucursal} />
        <InfoRow label="Método de Pago" value={`${item.metodoPago} (Ref: ${item.referencia})`} />
        <InfoRow
          label="Total Compra"
          value={`USD ${item.total.toFixed(2)}`}
          valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
        />

        <View style={styles.tapHintRow}>
          <Text style={[styles.tapHintText, { color: theme.colors.primary }]}>
            Toca para ver productos y comprobante →
          </Text>
        </View>
      </Card>
    );
  };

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
          placeholder="Buscar por código (ORD-1003) o referencia..."
        />

        <View style={styles.filterRow}>
          {['Todos', 'Pendiente', 'Aprobado', 'Rechazado'].map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setStatusFilter(st)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? '#FFF' : theme.colors.textSecondary },
                  ]}
                >
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={clientOrders}
        renderItem={renderOrder}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="bag-handle-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No tienes pedidos en esta categoría
            </Text>
          </View>
        }
      />

      <OrderDetailModal
        visible={!!selectedOrder}
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        isAdmin={false}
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
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  filterChipText: {
    fontSize: 12,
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
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerInfo: {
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
  tapHintRow: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  tapHintText: {
    fontSize: 12,
    fontWeight: '600',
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

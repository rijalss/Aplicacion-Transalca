import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import AddItemModal from '../components/AddItemModal';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

export default function AdminClientsScreen() {
  const { theme } = useTheme();
  const {
    clients,
    orders,
    serviceMechanics,
    tickets,
    addClient,
    updateClient,
    toggleClientStatus,
    addClientVehicle,
  } = useStore();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [detailTab, setDetailTab] = useState('vehiculos'); 

  const [clientModalVisible, setClientModalVisible] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);

  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;
  const activeCount = clients.filter((c) => c.estado === 'Activo').length;
  const totalVehicles = clients.reduce((acc, c) => acc + c.vehiculos.length, 0);

  const filteredClients = clients.filter((c) => {
    const matchesStatus = statusFilter === 'Todos' || c.estado === statusFilter;
    const q = searchText.toLowerCase();
    const matchesSearch =
      `${c.nombre} ${c.apellido}`.toLowerCase().includes(q) ||
      c.cedula.toLowerCase().includes(q) ||
      (c.email || '').toLowerCase().includes(q) ||
      (c.telefono || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const clientFields = [
    {
      name: 'cedulaPrefijo',
      label: 'Prefijo Cédula',
      type: 'select',
      options: ['V', 'E', 'J', 'G', 'P'],
      required: true,
    },
    {
      name: 'cedulaNumero',
      label: 'Número de Cédula',
      placeholder: 'Ej: 18452910',
      keyboardType: 'numeric',
      regex: '^[0-9]{6,10}$',
      errorMsg: 'Ingrese entre 6 y 10 dígitos numéricos.',
      required: true,
    },
    {
      name: 'nombre',
      label: 'Nombre',
      placeholder: 'Ej: Carlos',
      required: true,
    },
    {
      name: 'apellido',
      label: 'Apellido',
      placeholder: 'Ej: Mendoza',
      required: true,
    },
    {
      name: 'telefono',
      label: 'Teléfono',
      placeholder: 'Ej: 0414-5289104',
      keyboardType: 'phone-pad',
      required: true,
    },
    {
      name: 'email',
      label: 'Correo Electrónico',
      placeholder: 'correo@ejemplo.com',
      keyboardType: 'email-address',
    },
    {
      name: 'direccion',
      label: 'Dirección',
      placeholder: 'Av. / Urb. / Ciudad',
      multiline: true,
    },
  ];

  const vehicleFields = [
    { name: 'marca', label: 'Marca', placeholder: 'Ej: Toyota', required: true },
    { name: 'modelo', label: 'Modelo', placeholder: 'Ej: Corolla', required: true },
    {
      name: 'anio',
      label: 'Año',
      placeholder: 'Ej: 2021',
      keyboardType: 'numeric',
      regex: '^(19|20)[0-9]{2}$',
      errorMsg: 'Ingrese un año válido (Ej: 2021).',
    },
    { name: 'placa', label: 'Placa', placeholder: 'Ej: AB123CD', required: true },
    { name: 'color', label: 'Color', placeholder: 'Ej: Blanco' },
    { name: 'tipoVehiculo', label: 'Tipo de vehículo', placeholder: 'Sedán, SUV, Pick-Up...' },
    {
      name: 'combustible',
      label: 'Combustible',
      type: 'select',
      options: ['Gasolina', 'Gasoil', 'Otro'],
      required: true,
    },
    {
      name: 'kilometraje',
      label: 'Kilometraje actual',
      placeholder: 'Ej: 45000',
      keyboardType: 'numeric',
      regex: '^[0-9]+$',
      errorMsg: 'Ingrese un número entero válido.',
    },
  ];

  const openCreateClient = () => {
    setEditingClient(null);
    setClientModalVisible(true);
  };

  const openEditClient = (client) => {
    setEditingClient(client);
    setClientModalVisible(true);
  };

  const handleSaveClient = (data) => {
    if (editingClient) {
      updateClient(editingClient.id, data);
      setClientModalVisible(false);
      setEditingClient(null);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: 'Datos del cliente actualizados correctamente.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    } else {
      const created = addClient(data);
      setClientModalVisible(false);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: `Cliente ${created.nombre} ${created.apellido} (${created.cedula}) registrado correctamente.`,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const handleSaveVehicle = (data) => {
    if (!selectedClient) return;
    addClientVehicle(selectedClient.id, data);
    setVehicleModalVisible(false);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `Vehículo ${data.marca} ${data.modelo} (${String(data.placa).toUpperCase()}) registrado para ${selectedClient.nombre}.`,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const handleToggleStatus = (client) => {
    const nextAction = client.estado === 'Activo' ? 'desactivar' : 'activar';
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Deseas ${nextAction} al cliente ${client.nombre} ${client.apellido}?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Confirmar',
          style: client.estado === 'Activo' ? 'destructive' : 'default',
          onPress: () => {
            toggleClientStatus(client.id);
            hideAlert();
          },
        },
      ],
    });
  };

  const renderClient = ({ item }) => {
    const isActive = item.estado === 'Activo';
    return (
      <Card
        onPress={() => {
          setSelectedClientId(item.id);
          setDetailTab('vehiculos');
        }}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#EEF2FF' }]}>
            <Ionicons name="person-outline" size={22} color="#4F46E5" />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.clientName, { color: theme.colors.text }]}>
              {item.nombre} {item.apellido}
            </Text>
            <Text style={[styles.clientSub, { color: theme.colors.textSecondary }]}>
              {item.cedula} • {item.vehiculos.length} vehículo(s)
            </Text>
          </View>
          <View
            style={[
              styles.badge,
              { backgroundColor: isActive ? theme.colors.successBg : theme.colors.dangerBg },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                { color: isActive ? theme.colors.success : theme.colors.danger },
              ]}
            >
              {item.estado}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <InfoRow label="Teléfono" value={item.telefono} />
        <InfoRow label="Email" value={item.email || 'Sin correo'} />
        <InfoRow label="Dirección" value={item.direccion || 'Sin dirección'} />

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => {
              setSelectedClientId(item.id);
              setDetailTab('vehiculos');
            }}
          >
            <Ionicons name="car-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>Detalle</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => openEditClient(item)}
          >
            <Ionicons name="create-outline" size={16} color="#2563EB" />
            <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.iconOnlyBtn,
              {
                backgroundColor: isActive ? theme.colors.dangerBg : theme.colors.successBg,
              },
            ]}
            onPress={() => handleToggleStatus(item)}
          >
            <Ionicons
              name={isActive ? 'ban-outline' : 'checkmark-circle-outline'}
              size={18}
              color={isActive ? theme.colors.danger : theme.colors.success}
            />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  const clientOrders = selectedClient
    ? orders.filter(
        (o) => o.clienteId === selectedClient.id || o.clienteCedula === selectedClient.cedula
      )
    : [];
  const clientServices = selectedClient
    ? serviceMechanics.filter((s) => s.clienteCedula === selectedClient.cedula)
    : [];
  const clientTickets = selectedClient
    ? tickets.filter(
        (t) => t.clienteId === selectedClient.id || t.clienteCedula === selectedClient.cedula
      )
    : [];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topBar,
          { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border },
        ]}
      >
        <View style={styles.kpiRow}>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.primary }]}>{clients.length}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Total</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.success }]}>{activeCount}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Activos</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: '#4F46E5' }]}>{totalVehicles}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Vehículos</Text>
          </View>
        </View>

        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar por nombre, cédula, teléfono o correo..."
        />

        <View style={styles.filterRow}>
          {['Todos', 'Activo', 'Inactivo'].map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setStatusFilter(st)}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFF' : theme.colors.textSecondary },
                  ]}
                >
                  {st === 'Activo' ? 'Activos' : st === 'Inactivo' ? 'Inactivos' : 'Todos'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredClients}
        renderItem={renderClient}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No se encontraron clientes
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={openCreateClient}
      >
        <Ionicons name="add" size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={!!selectedClient}
        onRequestClose={() => setSelectedClientId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            {selectedClient && (
              <>
                <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
                  <View style={styles.modalHeaderLeft}>
                    <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                      {selectedClient.nombre} {selectedClient.apellido}
                    </Text>
                    <Text style={[styles.modalSub, { color: theme.colors.textSecondary }]}>
                      {selectedClient.cedula} • {selectedClient.telefono}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedClientId(null)}>
                    <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.detailTabsRow}>
                  {[
                    { key: 'vehiculos', label: `Vehículos (${selectedClient.vehiculos.length})` },
                    { key: 'servicios', label: `Servicios (${clientServices.length})` },
                    { key: 'ordenes', label: `Órdenes (${clientOrders.length})` },
                    { key: 'tickets', label: `Tickets (${clientTickets.length})` },
                  ].map((tb) => {
                    const active = detailTab === tb.key;
                    return (
                      <TouchableOpacity
                        key={tb.key}
                        style={[
                          styles.detailTabBtn,
                          {
                            backgroundColor: active ? theme.colors.primary : theme.colors.background,
                            borderColor: active ? theme.colors.primary : theme.colors.border,
                          },
                        ]}
                        onPress={() => setDetailTab(tb.key)}
                      >
                        <Text
                          style={[
                            styles.detailTabText,
                            { color: active ? '#FFF' : theme.colors.textSecondary },
                          ]}
                          numberOfLines={1}
                        >
                          {tb.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <ScrollView showsVerticalScrollIndicator={false} style={styles.detailScroll}>
                  {detailTab === 'vehiculos' && (
                    <>
                      <TouchableOpacity
                        style={[styles.addSubBtn, { backgroundColor: theme.colors.primary }]}
                        onPress={() => setVehicleModalVisible(true)}
                      >
                        <Ionicons name="add-circle-outline" size={18} color="#FFF" />
                        <Text style={styles.addSubBtnText}>Registrar Vehículo</Text>
                      </TouchableOpacity>

                      {selectedClient.vehiculos.length === 0 ? (
                        <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                          Este cliente aún no tiene vehículos registrados.
                        </Text>
                      ) : (
                        selectedClient.vehiculos.map((v) => (
                          <View
                            key={v.id}
                            style={[
                              styles.subItemBox,
                              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                            ]}
                          >
                            <Text style={[styles.subItemTitle, { color: theme.colors.text }]}>
                              {v.marca} {v.modelo} ({v.anio}) — Placa {v.placa}
                            </Text>
                            <Text style={[styles.subItemMeta, { color: theme.colors.textSecondary }]}>
                              {v.tipoVehiculo} • {v.color} • {v.combustible} • {v.kilometraje} km
                            </Text>
                          </View>
                        ))
                      )}
                    </>
                  )}

                  {detailTab === 'servicios' &&
                    (clientServices.length === 0 ? (
                      <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                        Sin servicios mecánicos registrados.
                      </Text>
                    ) : (
                      clientServices.map((s) => (
                        <View
                          key={s.id}
                          style={[
                            styles.subItemBox,
                            { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                          ]}
                        >
                          <Text style={[styles.subItemTitle, { color: theme.colors.text }]}>
                            {s.codigo} • {s.servicioNombre}
                          </Text>
                          <Text style={[styles.subItemMeta, { color: theme.colors.textSecondary }]}>
                            Mecánico: {s.mecanicoNombre} • Estado: {s.estado} • {s.fecha}
                          </Text>
                        </View>
                      ))
                    ))}

                  {detailTab === 'ordenes' &&
                    (clientOrders.length === 0 ? (
                      <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                        Sin órdenes de compra registradas.
                      </Text>
                    ) : (
                      clientOrders.map((o) => (
                        <View
                          key={o.id}
                          style={[
                            styles.subItemBox,
                            { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                          ]}
                        >
                          <Text style={[styles.subItemTitle, { color: theme.colors.text }]}>
                            {o.codigo} — USD {o.total.toFixed(2)} ({o.estado})
                          </Text>
                          <Text style={[styles.subItemMeta, { color: theme.colors.textSecondary }]}>
                            {o.metodoPago} • Ref: {o.referencia} • {o.fecha}
                          </Text>
                        </View>
                      ))
                    ))}

                  {detailTab === 'tickets' &&
                    (clientTickets.length === 0 ? (
                      <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                        Sin tickets de soporte registrados.
                      </Text>
                    ) : (
                      clientTickets.map((t) => (
                        <View
                          key={t.id}
                          style={[
                            styles.subItemBox,
                            { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                          ]}
                        >
                          <Text style={[styles.subItemTitle, { color: theme.colors.text }]}>
                            {t.codigo} • {t.asunto}
                          </Text>
                          <Text style={[styles.subItemMeta, { color: theme.colors.textSecondary }]}>
                            Estado: {t.estado} • Prioridad: {t.prioridad} • {t.fecha}
                          </Text>
                        </View>
                      ))
                    ))}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      <AddItemModal
        visible={clientModalVisible}
        onClose={() => {
          setClientModalVisible(false);
          setEditingClient(null);
        }}
        onSubmit={handleSaveClient}
        title={editingClient ? 'Editar Cliente' : 'Registrar Cliente'}
        submitLabel={editingClient ? 'Actualizar' : 'Guardar'}
        initialValues={
          editingClient
            ? {
                cedulaPrefijo: editingClient.cedulaPrefijo || 'V',
                cedulaNumero: editingClient.cedulaNumero || '',
                nombre: editingClient.nombre,
                apellido: editingClient.apellido,
                telefono: editingClient.telefono,
                email: editingClient.email,
                direccion: editingClient.direccion,
              }
            : { cedulaPrefijo: 'V' }
        }
        fields={clientFields}
      />

      <AddItemModal
        visible={vehicleModalVisible}
        onClose={() => setVehicleModalVisible(false)}
        onSubmit={handleSaveVehicle}
        title="Registrar Vehículo"
        initialValues={{ combustible: 'Gasolina', kilometraje: '0' }}
        fields={vehicleFields}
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
  container: { flex: 1 },
  topBar: { padding: 14, borderBottomWidth: 1 },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  kpiBox: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  kpiNum: { fontSize: 18, fontWeight: '800' },
  kpiLabel: { fontSize: 11, fontWeight: '600' },
  filterRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  chip: { flex: 1, paddingVertical: 7, borderRadius: 9, borderWidth: 1, alignItems: 'center' },
  chipText: { fontSize: 12, fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 92 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerText: { flex: 1, marginRight: 8 },
  clientName: { fontSize: 15, fontWeight: '800' },
  clientSub: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, marginVertical: 10 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    gap: 5,
  },
  actionBtnText: { fontSize: 13, fontWeight: '700' },
  iconOnlyBtn: {
    width: 40,
    height: 38,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { marginTop: 10, fontSize: 14 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  modalSheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    marginBottom: 12,
  },
  modalHeaderLeft: { flex: 1, marginRight: 10 },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  modalSub: { fontSize: 12, marginTop: 2 },
  detailTabsRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  detailTabBtn: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  detailTabText: { fontSize: 10, fontWeight: '700' },
  detailScroll: { maxHeight: 380 },
  addSubBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: 10,
    gap: 6,
    marginBottom: 12,
  },
  addSubBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  subItemBox: { borderWidth: 1, borderRadius: 10, padding: 11, marginBottom: 8 },
  subItemTitle: { fontSize: 13, fontWeight: '700' },
  subItemMeta: { fontSize: 12, marginTop: 3 },
  emptyModalText: { fontSize: 13, textAlign: 'center', paddingVertical: 24 },
});

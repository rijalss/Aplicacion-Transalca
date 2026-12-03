import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

const STATUS_LABELS = {
  sin_asignar: 'Sin asignar',
  asignado: 'Asignado',
  en_proceso: 'En proceso',
  completado: 'Completado',
  cancelado: 'Cancelado',
};

const STATUS_FILTERS = [
  { key: 'Todos', label: 'Todos' },
  { key: 'sin_asignar', label: 'Sin asignar' },
  { key: 'asignado', label: 'Asignado' },
  { key: 'en_proceso', label: 'En proceso' },
  { key: 'completado', label: 'Completado' },
  { key: 'cancelado', label: 'Cancelado' },
];

export default function AdminServiceMechanicsScreen() {
  const { theme } = useTheme();
  const {
    catalog,
    clients,
    mechanics,
    serviceMechanics,
    addServiceMechanic,
    assignMechanicToService,
    updateServiceMechanicStatus,
  } = useStore();

  const servicesCatalog = catalog.filter(
    (item) => item.tipo === 'Servicio' && item.estado === 'Activo'
  );
  const activeMechanics = mechanics
    .filter((m) => m.estado === 'Activo')
    .map((m) => {
      const busy = serviceMechanics.some(
        (sm) =>
          sm.mecanicoCedula === m.cedula &&
          (sm.estado === 'asignado' || sm.estado === 'en_proceso')
      );
      return {
        ...m,
        nombreCompleto: `${m.nombre} ${m.apellido || ''}`.trim(),
        disponibilidad: busy ? 'Ocupado' : 'Disponible',
      };
    });

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');

  const [createVisible, setCreateVisible] = useState(false);
  const [servicioId, setServicioId] = useState(servicesCatalog[0]?.id ? String(servicesCatalog[0].id) : '');
  const [clienteCedula, setClienteCedula] = useState(clients[0]?.cedula || '');
  const [vehiculoPlaca, setVehiculoPlaca] = useState(clients[0]?.vehiculos?.[0]?.placa || '');
  const [mecanicoCedula, setMecanicoCedula] = useState('');
  const [estadoNuevo, setEstadoNuevo] = useState('sin_asignar');
  const [porcentajeComision, setPorcentajeComision] = useState('30');
  const [ordenCodigo, setOrdenCodigo] = useState('');
  const [observaciones, setObservaciones] = useState('');

  const [assignTarget, setAssignTarget] = useState(null);
  const [assignMechCedula, setAssignMechCedula] = useState(activeMechanics[0]?.cedula || '');
  const [assignCommission, setAssignCommission] = useState('30');

  const [statusTarget, setStatusTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('en_proceso');

  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const selectedClientObj = clients.find((c) => c.cedula === clienteCedula);
  const clientVehicles = selectedClientObj?.vehiculos || [];
  const selectedServiceObj = servicesCatalog.find((s) => String(s.id) === String(servicioId));
  const previewGain = (
    ((selectedServiceObj?.precio || 0) * (parseFloat(porcentajeComision) || 0)) /
    100
  ).toFixed(2);

  const getBadgeStyle = (estado) => {
    switch (estado) {
      case 'completado':
        return { bg: theme.colors.successBg, text: theme.colors.success };
      case 'cancelado':
        return { bg: theme.colors.dangerBg, text: theme.colors.danger };
      case 'en_proceso':
        return { bg: '#DBEAFE', text: '#1D4ED8' };
      case 'asignado':
        return { bg: theme.colors.primarySoft, text: theme.colors.primary };
      default:
        return { bg: theme.colors.warningBg, text: theme.colors.warning };
    }
  };

  const filteredData = serviceMechanics.filter((item) => {
    const matchesStatus = statusFilter === 'Todos' || item.estado === statusFilter;
    const q = searchText.toLowerCase();
    const matchesSearch =
      item.codigo.toLowerCase().includes(q) ||
      item.servicioNombre.toLowerCase().includes(q) ||
      item.clienteNombre.toLowerCase().includes(q) ||
      item.vehiculoPlaca.toLowerCase().includes(q) ||
      item.mecanicoNombre.toLowerCase().includes(q) ||
      item.ordenCodigo.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const openCreateModal = () => {
    const firstService = servicesCatalog[0];
    const firstClient = clients[0];
    setServicioId(firstService ? String(firstService.id) : '');
    setClienteCedula(firstClient?.cedula || '');
    setVehiculoPlaca(firstClient?.vehiculos?.[0]?.placa || '');
    setMecanicoCedula('');
    setEstadoNuevo('sin_asignar');
    setPorcentajeComision('30');
    setOrdenCodigo('');
    setObservaciones('');
    setCreateVisible(true);
  };

  const handleClientChange = (newCedula) => {
    setClienteCedula(newCedula);
    const client = clients.find((c) => c.cedula === newCedula);
    setVehiculoPlaca(client?.vehiculos?.[0]?.placa || '');
  };

  const handleCreateSubmit = () => {
    if (!servicioId) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Debes seleccionar un servicio.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }
    if (!clienteCedula) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Debes seleccionar un cliente.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }
    if (!vehiculoPlaca) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'El cliente seleccionado no tiene vehículo elegido. Registra uno primero en Gestión de Clientes.',
        buttons: [{ text: 'Entendido', onPress: hideAlert }],
      });
      return;
    }

    const pctNum = parseFloat(porcentajeComision);
    if (Number.isNaN(pctNum) || pctNum < 1 || pctNum > 100) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'El porcentaje de comisión debe estar entre 1 y 100.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const created = addServiceMechanic({
      servicioId,
      clienteCedula,
      vehiculoPlaca,
      mecanicoCedula,
      estado: mecanicoCedula && estadoNuevo === 'sin_asignar' ? 'asignado' : estadoNuevo,
      porcentajeComision: pctNum,
      ordenCodigo,
      observaciones,
    });

    setCreateVisible(false);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `Servicio mecánico ${created.codigo} registrado correctamente.`,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const openAssignModal = (item) => {
    setAssignTarget(item);
    setAssignMechCedula(item.mecanicoCedula || activeMechanics[0]?.cedula || '');
    setAssignCommission(String(item.porcentajeComision || 30));
  };

  const handleAssignSubmit = () => {
    const pctNum = parseFloat(assignCommission);
    if (!assignMechCedula || Number.isNaN(pctNum) || pctNum < 1 || pctNum > 100) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Selecciona un mecánico e indica una comisión válida (1% - 100%).',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    assignMechanicToService(assignTarget.id, assignMechCedula, pctNum);
    setAssignTarget(null);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: 'Mecánico y comisión actualizados correctamente.',
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const openStatusModal = (item) => {
    setStatusTarget(item);
    setNextStatus(item.estado);
  };

  const handleStatusSubmit = () => {
    if (!statusTarget) return;
    updateServiceMechanicStatus(statusTarget.id, nextStatus);
    setStatusTarget(null);
  };

  const renderItem = ({ item }) => {
    const badge = getBadgeStyle(item.estado);
    return (
      <Card>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="construct-outline" size={22} color={theme.colors.primary} />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.itemTitle, { color: theme.colors.text }]} numberOfLines={2}>
              {item.servicioNombre}
            </Text>
            <Text style={[styles.itemSub, { color: theme.colors.textSecondary }]}>
              {item.codigo} • Orden: {item.ordenCodigo} • {item.fecha}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.badgeText, { color: badge.text }]}>
              {STATUS_LABELS[item.estado] || item.estado}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <InfoRow label="Cliente" value={`${item.clienteNombre} (${item.clienteCedula})`} />
        <InfoRow label="Vehículo" value={item.vehiculoResumen} />
        <InfoRow label="Mecánico" value={item.mecanicoNombre} />
        <InfoRow
          label={`Comisión (${item.porcentajeComision}%)`}
          value={`USD ${item.gananciaMecanico.toFixed(2)} (Base: USD ${item.precioServicio.toFixed(2)})`}
          valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
        />
        {item.observaciones ? <InfoRow label="Observaciones" value={item.observaciones} /> : null}

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => openAssignModal(item)}
          >
            <Ionicons name="person-add-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>
              {item.mecanicoCedula ? 'Reasignar' : 'Asignar Mecánico'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }]}
            onPress={() => openStatusModal(item)}
          >
            <Ionicons name="sync-outline" size={16} color="#FFFFFF" />
            <Text style={[styles.actionBtnText, { color: '#FFFFFF' }]}>Estado</Text>
          </TouchableOpacity>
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
          placeholder="Buscar por código, servicio, mecánico o placa..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st.key;
            return (
              <TouchableOpacity
                key={st.key}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setStatusFilter(st.key)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? '#FFF' : theme.colors.textSecondary },
                  ]}
                >
                  {st.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="construct-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No hay servicios mecánicos en este filtro
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={openCreateModal}
      >
        <Ionicons name="add" size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={createVisible}
        onRequestClose={() => setCreateVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Registrar Servicio Mecánico
              </Text>
              <TouchableOpacity onPress={() => setCreateVisible(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Servicio *</Text>
              <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                <Picker
                  selectedValue={servicioId}
                  onValueChange={(val) => setServicioId(val)}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  {servicesCatalog.map((s) => (
                    <Picker.Item
                      key={s.id}
                      label={`${s.nombre} (USD ${s.precio.toFixed(2)})`}
                      value={String(s.id)}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Cliente *</Text>
              <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                <Picker
                  selectedValue={clienteCedula}
                  onValueChange={handleClientChange}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  {clients.map((c) => (
                    <Picker.Item
                      key={c.id}
                      label={`${c.nombre} ${c.apellido} (${c.cedula})`}
                      value={c.cedula}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Vehículo *</Text>
              <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                <Picker
                  selectedValue={vehiculoPlaca}
                  onValueChange={(val) => setVehiculoPlaca(val)}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  {clientVehicles.length === 0 ? (
                    <Picker.Item label="Sin vehículos registrados" value="" />
                  ) : (
                    clientVehicles.map((v) => (
                      <Picker.Item
                        key={v.id}
                        label={`${v.marca} ${v.modelo} ${v.anio} (${v.placa})`}
                        value={v.placa}
                      />
                    ))
                  )}
                </Picker>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Mecánico (opcional)</Text>
              <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                <Picker
                  selectedValue={mecanicoCedula}
                  onValueChange={(val) => setMecanicoCedula(val)}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  <Picker.Item label="Sin asignar por ahora" value="" />
                  {activeMechanics.map((m) => (
                    <Picker.Item
                      key={m.cedula}
                      label={`${m.nombreCompleto} (${m.disponibilidad})`}
                      value={m.cedula}
                    />
                  ))}
                </Picker>
              </View>

              <View style={styles.rowTwo}>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>% Comisión</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: theme.colors.background, borderColor: theme.colors.border, color: theme.colors.text }]}
                    keyboardType="numeric"
                    value={porcentajeComision}
                    onChangeText={setPorcentajeComision}
                    placeholder="30"
                    placeholderTextColor={theme.colors.textSecondary}
                  />
                </View>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>Ganancia estimada</Text>
                  <View style={[styles.gainBox, { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary }]}>
                    <Text style={[styles.gainText, { color: theme.colors.primary }]}>
                      USD {previewGain}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Estado inicial</Text>
              <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
                <Picker
                  selectedValue={estadoNuevo}
                  onValueChange={(val) => setEstadoNuevo(val)}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  <Picker.Item label="Sin asignar" value="sin_asignar" />
                  <Picker.Item label="Asignado" value="asignado" />
                  <Picker.Item label="En proceso" value="en_proceso" />
                  <Picker.Item label="Completado" value="completado" />
                </Picker>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Orden asociada (opcional)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.background, borderColor: theme.colors.border, color: theme.colors.text }]}
                placeholder="Ej: ORD-1003"
                placeholderTextColor={theme.colors.textSecondary}
                value={ordenCodigo}
                onChangeText={setOrdenCodigo}
              />

              <Text style={[styles.label, { color: theme.colors.text }]}>Observaciones</Text>
              <TextInput
                style={[styles.input, { backgroundColor: theme.colors.background, borderColor: theme.colors.border, color: theme.colors.text }]}
                placeholder="Detalle del servicio o nota de recepción"
                placeholderTextColor={theme.colors.textSecondary}
                value={observaciones}
                onChangeText={setObservaciones}
                multiline
              />
            </ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: theme.colors.border }]}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border }]}
                onPress={() => setCreateVisible(false)}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={handleCreateSubmit}
              >
                <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={!!assignTarget}
        onRequestClose={() => setAssignTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Asignar Mecánico ({assignTarget?.codigo})
              </Text>
              <TouchableOpacity onPress={() => setAssignTarget(null)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.label, { color: theme.colors.text }]}>Mecánico *</Text>
            <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
              <Picker
                selectedValue={assignMechCedula}
                onValueChange={(val) => setAssignMechCedula(val)}
                style={[styles.picker, { color: theme.colors.text }]}
                dropdownIconColor={theme.colors.text}
              >
                {activeMechanics.map((m) => (
                  <Picker.Item
                    key={m.cedula}
                    label={`${m.nombreCompleto} — ${m.disponibilidad}`}
                    value={m.cedula}
                  />
                ))}
              </Picker>
            </View>

            <Text style={[styles.label, { color: theme.colors.text }]}>% Comisión del mecánico *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.background, borderColor: theme.colors.border, color: theme.colors.text }]}
              keyboardType="numeric"
              value={assignCommission}
              onChangeText={setAssignCommission}
              placeholder="30"
              placeholderTextColor={theme.colors.textSecondary}
            />
            {assignTarget && (
              <Text style={[styles.helperText, { color: theme.colors.primary }]}>
                Ganancia calculada: USD{' '}
                {(((assignTarget.precioServicio || 0) * (parseFloat(assignCommission) || 0)) / 100).toFixed(2)}
              </Text>
            )}

            <View style={[styles.modalFooter, { borderTopColor: theme.colors.border }]}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border }]}
                onPress={() => setAssignTarget(null)}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={handleAssignSubmit}
              >
                <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>Asignar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent={true}
        visible={!!statusTarget}
        onRequestClose={() => setStatusTarget(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Actualizar Estado ({statusTarget?.codigo})
              </Text>
              <TouchableOpacity onPress={() => setStatusTarget(null)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={[styles.pickerBox, { backgroundColor: theme.colors.background, borderColor: theme.colors.border }]}>
              <Picker
                selectedValue={nextStatus}
                onValueChange={(val) => setNextStatus(val)}
                style={[styles.picker, { color: theme.colors.text }]}
                dropdownIconColor={theme.colors.text}
              >
                <Picker.Item label="Sin asignar" value="sin_asignar" />
                <Picker.Item label="Asignado" value="asignado" />
                <Picker.Item label="En proceso" value="en_proceso" />
                <Picker.Item label="Completado" value="completado" />
                <Picker.Item label="Cancelado" value="cancelado" />
              </Picker>
            </View>

            <View style={[styles.modalFooter, { borderTopColor: theme.colors.border }]}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border }]}
                onPress={() => setStatusTarget(null)}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={handleStatusSubmit}
              >
                <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  chipsRow: { gap: 8, marginTop: 10, paddingRight: 8 },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  filterChipText: { fontSize: 12, fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 92 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerText: { flex: 1, marginRight: 8 },
  itemTitle: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  itemSub: { fontSize: 11, marginTop: 2 },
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
    gap: 6,
  },
  actionBtnText: { fontSize: 13, fontWeight: '700' },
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
    padding: 20,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    marginBottom: 14,
  },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  pickerBox: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  picker: { height: 48 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    fontSize: 14,
    marginBottom: 10,
  },
  rowTwo: { flexDirection: 'row', gap: 10 },
  halfCol: { flex: 1 },
  gainBox: {
    borderWidth: 1,
    borderRadius: 10,
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  gainText: { fontSize: 16, fontWeight: '800' },
  helperText: { fontSize: 13, fontWeight: '700', marginBottom: 10 },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 14,
    marginTop: 8,
    borderTopWidth: 1,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBtnText: { fontSize: 15, fontWeight: '700' },
});

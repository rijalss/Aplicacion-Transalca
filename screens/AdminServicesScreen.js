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

const SERVICE_TYPES = [
  { key: 'alineacion', label: 'Alineación' },
  { key: 'rotacion', label: 'Rotación' },
  { key: 'balanceo', label: 'Balanceo' },
  { key: 'cambio_aceite', label: 'Cambio de Aceite' },
  { key: 'general', label: 'General' },
];

const SERVICE_TYPE_LABELS = {
  alineacion: 'Alineación',
  rotacion: 'Rotación',
  balanceo: 'Balanceo',
  cambio_aceite: 'Cambio de Aceite',
  general: 'General',
};

export default function AdminServicesScreen() {
  const { theme } = useTheme();
  const {
    catalog,
    branches,
    bcvRate,
    addService,
    updateService,
    toggleServiceStatus,
  } = useStore();

  const servicesList = catalog.filter((item) => item.tipo === 'Servicio');

  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('Todos');

  const [modalVisible, setModalVisible] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const [tipoServicio, setTipoServicio] = useState('alineacion');
  const [precio, setPrecio] = useState('');
  const [duracionEstimada, setDuracionEstimada] = useState('60');
  const [selectedBranches, setSelectedBranches] = useState([]);
  const [descripcion, setDescripcion] = useState('');

  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const activeCount = servicesList.filter((s) => s.estado === 'Activo').length;
  const inactiveCount = servicesList.length - activeCount;

  const filteredServices = servicesList.filter((item) => {
    const itemType = item.tipoServicio || 'general';
    const matchesType = typeFilter === 'Todos' || itemType === typeFilter;
    const q = searchText.toLowerCase();
    const branchesText = (item.sucursales || [item.sucursal]).join(' ').toLowerCase();
    const matchesSearch =
      item.nombre.toLowerCase().includes(q) ||
      item.codigo.toLowerCase().includes(q) ||
      (SERVICE_TYPE_LABELS[itemType] || '').toLowerCase().includes(q) ||
      branchesText.includes(q);
    return matchesType && matchesSearch;
  });

  const openCreateModal = () => {
    setEditingService(null);
    setNombre('');
    setCodigo('');
    setTipoServicio('alineacion');
    setPrecio('');
    setDuracionEstimada('60');
    setSelectedBranches(branches[0] ? [branches[0].nombre] : []);
    setDescripcion('');
    setModalVisible(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setNombre(service.nombre);
    setCodigo(service.codigo);
    setTipoServicio(service.tipoServicio || 'general');
    setPrecio(String(service.precio));
    setDuracionEstimada(String(service.duracionEstimada || 60));
    setSelectedBranches(
      Array.isArray(service.sucursales) && service.sucursales.length > 0
        ? [...service.sucursales]
        : [service.sucursal]
    );
    setDescripcion(service.descripcion || '');
    setModalVisible(true);
  };

  const toggleBranchSelection = (branchName) => {
    setSelectedBranches((prev) =>
      prev.includes(branchName)
        ? prev.filter((b) => b !== branchName)
        : [...prev, branchName]
    );
  };

  const handleSave = () => {
    if (!nombre.trim() || nombre.trim().length < 3) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'El nombre del servicio es obligatorio (mínimo 3 caracteres).',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const parsedPrice = parseFloat(precio);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Ingresa un precio válido mayor a 0.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const parsedDuration = parseInt(duracionEstimada, 10);
    if (Number.isNaN(parsedDuration) || parsedDuration < 1 || parsedDuration > 1440) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'La duración estimada debe estar entre 1 y 1440 minutos.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (selectedBranches.length === 0) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Selecciona al menos una sucursal donde se presta el servicio.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const payload = {
      nombre,
      codigo,
      tipoServicio,
      precio: parsedPrice,
      duracionEstimada: parsedDuration,
      sucursales: selectedBranches,
      descripcion,
    };

    if (editingService) {
      updateService(editingService.id, payload);
      setModalVisible(false);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: 'Servicio actualizado y sincronizado con el catálogo y taller.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    } else {
      const created = addService(payload);
      setModalVisible(false);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: `Servicio "${created.nombre}" (${created.codigo}) registrado. Ya está disponible en Catálogo y Servicio Mecánico.`,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const handleToggleStatus = (service) => {
    const nextAction = service.estado === 'Activo' ? 'desactivar' : 'activar';
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Deseas ${nextAction} el servicio "${service.nombre}"?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Confirmar',
          style: service.estado === 'Activo' ? 'destructive' : 'default',
          onPress: () => {
            toggleServiceStatus(service.id);
            hideAlert();
          },
        },
      ],
    });
  };

  const renderItem = ({ item }) => {
    const isActive = item.estado === 'Activo';
    const typeLabel = SERVICE_TYPE_LABELS[item.tipoServicio || 'general'] || 'General';
    const branchListText = (item.sucursales || [item.sucursal]).join(', ');
    const priceBs = (item.precio * bcvRate).toFixed(2);

    return (
      <Card>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons name="build-outline" size={22} color={theme.colors.primary} />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.itemTitle, { color: theme.colors.text }]} numberOfLines={2}>
              {item.nombre}
            </Text>
            <Text style={[styles.itemSub, { color: theme.colors.textSecondary }]}>
              {item.codigo} • {typeLabel}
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

        <InfoRow label="Sucursal(es)" value={branchListText} />
        <InfoRow label="Duración estimada" value={`${item.duracionEstimada || 60} min`} />
        <InfoRow
          label="Precio"
          value={`USD ${item.precio.toFixed(2)} (Bs. ${priceBs})`}
          valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
        />
        {item.descripcion ? (
          <Text style={[styles.descText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
            {item.descripcion}
          </Text>
        ) : null}

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => openEditModal(item)}
          >
            <Ionicons name="create-outline" size={16} color="#2563EB" />
            <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionBtn,
              {
                backgroundColor: isActive ? theme.colors.dangerBg : theme.colors.successBg,
                borderColor: isActive ? theme.colors.dangerBg : theme.colors.successBg,
              },
            ]}
            onPress={() => handleToggleStatus(item)}
          >
            <Ionicons
              name={isActive ? 'ban-outline' : 'checkmark-circle-outline'}
              size={16}
              color={isActive ? theme.colors.danger : theme.colors.success}
            />
            <Text
              style={[
                styles.actionBtnText,
                { color: isActive ? theme.colors.danger : theme.colors.success },
              ]}
            >
              {isActive ? 'Desactivar' : 'Activar'}
            </Text>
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
        <View style={styles.kpiRow}>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.primary }]}>
              {servicesList.length}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Servicios</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.success }]}>{activeCount}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Activos</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.textSecondary }]}>
              {inactiveCount}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Inactivos</Text>
          </View>
        </View>

        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar servicio por nombre, código o sucursal..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {[{ key: 'Todos', label: 'Todos' }, ...SERVICE_TYPES].map((st) => {
            const active = typeFilter === st.key;
            return (
              <TouchableOpacity
                key={st.key}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setTypeFilter(st.key)}
              >
                <Text
                  style={[
                    styles.chipText,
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
        data={filteredServices}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="build-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No se encontraron servicios en este filtro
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
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                {editingService ? 'Editar Servicio' : 'Registrar Servicio'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={[styles.label, { color: theme.colors.text }]}>Nombre del servicio *</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  },
                ]}
                placeholder="Ej: Alineación Computarizada 3D"
                placeholderTextColor={theme.colors.textSecondary}
                value={nombre}
                onChangeText={setNombre}
              />

              <Text style={[styles.label, { color: theme.colors.text }]}>Código (opcional)</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  },
                ]}
                placeholder="Ej: SRV-ALIN02 (se autogenera si se omite)"
                placeholderTextColor={theme.colors.textSecondary}
                value={codigo}
                onChangeText={setCodigo}
                autoCapitalize="characters"
              />

              <Text style={[styles.label, { color: theme.colors.text }]}>Tipo de servicio *</Text>
              <View
                style={[
                  styles.pickerBox,
                  { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                ]}
              >
                <Picker
                  selectedValue={tipoServicio}
                  onValueChange={(val) => setTipoServicio(val)}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  {SERVICE_TYPES.map((st) => (
                    <Picker.Item key={st.key} label={st.label} value={st.key} />
                  ))}
                </Picker>
              </View>

              <View style={styles.rowTwo}>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>Precio (USD) *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                        color: theme.colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="Ej: 25.00"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={precio}
                    onChangeText={setPrecio}
                  />
                </View>

                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>Duración (min)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                        color: theme.colors.text,
                      },
                    ]}
                    keyboardType="numeric"
                    placeholder="60"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={duracionEstimada}
                    onChangeText={setDuracionEstimada}
                  />
                </View>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>
                Sucursales disponibles * (toca para seleccionar)
              </Text>
              <View style={styles.branchesWrap}>
                {branches.map((branch) => {
                  const selected = selectedBranches.includes(branch.nombre);
                  return (
                    <TouchableOpacity
                      key={branch.id}
                      style={[
                        styles.branchToggle,
                        {
                          backgroundColor: selected
                            ? theme.colors.primarySoft
                            : theme.colors.background,
                          borderColor: selected ? theme.colors.primary : theme.colors.border,
                        },
                      ]}
                      onPress={() => toggleBranchSelection(branch.nombre)}
                    >
                      <Ionicons
                        name={selected ? 'checkbox' : 'square-outline'}
                        size={18}
                        color={selected ? theme.colors.primary : theme.colors.textSecondary}
                      />
                      <Text style={[styles.branchToggleText, { color: theme.colors.text }]}>
                        {branch.nombre}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Descripción</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  },
                ]}
                placeholder="Detalle técnico del servicio..."
                placeholderTextColor={theme.colors.textSecondary}
                value={descripcion}
                onChangeText={setDescripcion}
                multiline
                textAlignVertical="top"
              />
            </ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: theme.colors.border }]}>
              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  {
                    backgroundColor: theme.colors.background,
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                  },
                ]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={[styles.modalBtnText, { color: theme.colors.text }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: theme.colors.primary }]}
                onPress={handleSave}
              >
                <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>
                  {editingService ? 'Actualizar' : 'Guardar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  kpiBox: { flex: 1, borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  kpiNum: { fontSize: 18, fontWeight: '800' },
  kpiLabel: { fontSize: 11, fontWeight: '600' },
  chipsRow: { gap: 8, marginTop: 10, paddingRight: 8 },
  chip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 9, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 92 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerText: { flex: 1, marginRight: 8 },
  itemTitle: { fontSize: 15, fontWeight: '800', lineHeight: 20 },
  itemSub: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, marginVertical: 10 },
  descText: { fontSize: 12, lineHeight: 17, marginTop: 2, marginBottom: 8 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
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
    marginBottom: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    fontSize: 14,
    marginBottom: 10,
  },
  textArea: { minHeight: 74 },
  pickerBox: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  picker: { height: 48 },
  rowTwo: { flexDirection: 'row', gap: 10 },
  halfCol: { flex: 1 },
  branchesWrap: { gap: 8, marginBottom: 10 },
  branchToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  branchToggleText: { fontSize: 13, fontWeight: '600', flex: 1 },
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

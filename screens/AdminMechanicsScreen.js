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
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

export default function AdminMechanicsScreen() {
  const { theme } = useTheme();
  const {
    mechanics,
    serviceMechanics,
    addMechanic,
    updateMechanic,
    toggleMechanicStatus,
  } = useStore();

  const [searchText, setSearchText] = useState('');
  const [filterMode, setFilterMode] = useState('Todos'); 
  const [historyMechanicId, setHistoryMechanicId] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingMechanic, setEditingMechanic] = useState(null);
  const [cedulaPrefijo, setCedulaPrefijo] = useState('V');
  const [cedulaNumero, setCedulaNumero] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [especialidad, setEspecialidad] = useState('');
  const [comisionBase, setComisionBase] = useState('30');
  const [fotoUri, setFotoUri] = useState(null);

  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const enrichedMechanics = mechanics.map((m) => {
    const myServices = serviceMechanics.filter((sm) => sm.mecanicoCedula === m.cedula);
    const isBusy = myServices.some(
      (sm) => sm.estado === 'asignado' || sm.estado === 'en_proceso'
    );
    const totalGanancia = myServices
      .filter((sm) => sm.estado !== 'cancelado')
      .reduce((acc, sm) => acc + (sm.gananciaMecanico || 0), 0);
    return {
      ...m,
      nombreCompleto: `${m.nombre} ${m.apellido || ''}`.trim(),
      disponibilidad: m.estado !== 'Activo' ? 'Inactivo' : isBusy ? 'Ocupado' : 'Disponible',
      totalServicios: myServices.length,
      totalGanancia,
      historialServicios: myServices,
    };
  });

  const availableCount = enrichedMechanics.filter((m) => m.disponibilidad === 'Disponible').length;
  const busyCount = enrichedMechanics.filter((m) => m.disponibilidad === 'Ocupado').length;

  const filteredMechanics = enrichedMechanics.filter((m) => {
    const matchesFilter =
      filterMode === 'Todos' ||
      (filterMode === 'Inactivo'
        ? m.estado === 'Inactivo'
        : m.disponibilidad === filterMode);
    const q = searchText.toLowerCase();
    const matchesSearch =
      m.nombreCompleto.toLowerCase().includes(q) ||
      m.cedula.toLowerCase().includes(q) ||
      (m.especialidad || '').toLowerCase().includes(q) ||
      (m.telefono || '').toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const historyMechanic =
    enrichedMechanics.find((m) => m.id === historyMechanicId) || null;

  const openCreateModal = () => {
    setEditingMechanic(null);
    setCedulaPrefijo('V');
    setCedulaNumero('');
    setNombre('');
    setApellido('');
    setTelefono('');
    setEspecialidad('');
    setComisionBase('30');
    setFotoUri(null);
    setModalVisible(true);
  };

  const openEditModal = (mech) => {
    setEditingMechanic(mech);
    setCedulaPrefijo(mech.cedulaPrefijo || 'V');
    setCedulaNumero(mech.cedulaNumero || String(mech.cedula).replace(/\D/g, ''));
    setNombre(mech.nombre);
    setApellido(mech.apellido || '');
    setTelefono(mech.telefono || '');
    setEspecialidad(mech.especialidad || '');
    setComisionBase(String(mech.comisionBase || 30));
    setFotoUri(mech.fotoUri || null);
    setModalVisible(true);
  };

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setFotoUri(result.assets[0].uri);
    }
  };

  const handleSave = () => {
    const cleanCed = cedulaNumero.replace(/\D/g, '');
    if (cleanCed.length < 6 || cleanCed.length > 10) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'La cédula debe tener entre 6 y 10 dígitos numéricos.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (!nombre.trim() || !apellido.trim()) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'El nombre y apellido del mecánico son obligatorios.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const fullCedula = `${cedulaPrefijo}-${cleanCed}`;
    const duplicate = mechanics.find(
      (m) =>
        m.cedula.replace(/\./g, '').toUpperCase() === fullCedula.toUpperCase() &&
        m.id !== editingMechanic?.id
    );
    if (duplicate) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Ya existe un mecánico registrado con esa cédula.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const parsedComision = parseFloat(comisionBase);
    if (Number.isNaN(parsedComision) || parsedComision < 1 || parsedComision > 100) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'La comisión base debe estar entre 1% y 100%.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const payload = {
      cedulaPrefijo,
      cedulaNumero: cleanCed,
      nombre,
      apellido,
      telefono,
      especialidad,
      comisionBase: parsedComision,
      fotoUri,
    };

    if (editingMechanic) {
      updateMechanic(editingMechanic.id, payload);
      setModalVisible(false);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: 'Datos del mecánico actualizados correctamente.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    } else {
      const created = addMechanic(payload);
      setModalVisible(false);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: `Mecánico ${created.nombre} ${created.apellido} registrado. Ya puedes asignarlo en Servicio Mecánico.`,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const handleToggleStatus = (mech) => {
    const nextAction = mech.estado === 'Activo' ? 'desactivar' : 'activar';
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Deseas ${nextAction} al mecánico ${mech.nombreCompleto}?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Confirmar',
          style: mech.estado === 'Activo' ? 'destructive' : 'default',
          onPress: () => {
            toggleMechanicStatus(mech.id);
            hideAlert();
          },
        },
      ],
    });
  };

  const renderItem = ({ item }) => {
    const isActive = item.estado === 'Activo';
    const isBusy = item.disponibilidad === 'Ocupado';
    const initials = `${item.nombre.charAt(0)}${(item.apellido || '').charAt(0)}`.toUpperCase();

    return (
      <Card onPress={() => setHistoryMechanicId(item.id)}>
        <View style={styles.cardHeader}>
          {item.fotoUri ? (
            <Image source={{ uri: item.fotoUri }} style={styles.avatarImg} />
          ) : (
            <View style={[styles.avatarBox, { backgroundColor: '#FEF3C7' }]}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          )}

          <View style={styles.headerText}>
            <Text style={[styles.mechName, { color: theme.colors.text }]}>
              {item.nombreCompleto}
            </Text>
            <Text style={[styles.mechSub, { color: theme.colors.textSecondary }]}>
              {item.cedula} • {item.especialidad || 'Mecánica General'}
            </Text>
          </View>

          <View
            style={[
              styles.badge,
              {
                backgroundColor: !isActive
                  ? theme.colors.dangerBg
                  : isBusy
                  ? theme.colors.warningBg
                  : theme.colors.successBg,
              },
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                {
                  color: !isActive
                    ? theme.colors.danger
                    : isBusy
                    ? theme.colors.warning
                    : theme.colors.success,
                },
              ]}
            >
              {item.disponibilidad}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <InfoRow label="Teléfono" value={item.telefono || 'No registrado'} />
        <InfoRow label="Comisión base" value={`${item.comisionBase}%`} />
        <InfoRow
          label="Servicios / Ganancias"
          value={`${item.totalServicios} servicio(s) • USD ${item.totalGanancia.toFixed(2)}`}
          valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
        />

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => setHistoryMechanicId(item.id)}
          >
            <Ionicons name="time-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>Historial</Text>
          </TouchableOpacity>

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
              styles.iconOnlyBtn,
              { backgroundColor: isActive ? theme.colors.dangerBg : theme.colors.successBg },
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
              {mechanics.length}
            </Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Total</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.success }]}>{availableCount}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>
              Disponibles
            </Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.warning }]}>{busyCount}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Ocupados</Text>
          </View>
        </View>

        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar por nombre, cédula, teléfono o especialidad..."
        />

        <View style={styles.filterRow}>
          {['Todos', 'Disponible', 'Ocupado', 'Inactivo'].map((st) => {
            const active = filterMode === st;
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
                onPress={() => setFilterMode(st)}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFF' : theme.colors.textSecondary },
                  ]}
                  numberOfLines={1}
                >
                  {st === 'Disponible'
                    ? 'Disponibles'
                    : st === 'Ocupado'
                    ? 'Ocupados'
                    : st === 'Inactivo'
                    ? 'Inactivos'
                    : 'Todos'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredMechanics}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="person-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No se encontraron mecánicos en este filtro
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
        visible={!!historyMechanic}
        onRequestClose={() => setHistoryMechanicId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            {historyMechanic && (
              <>
                <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
                  <View style={styles.modalHeaderLeft}>
                    <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                      {historyMechanic.nombreCompleto}
                    </Text>
                    <Text style={[styles.modalSub, { color: theme.colors.textSecondary }]}>
                      {historyMechanic.cedula} • {historyMechanic.especialidad}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setHistoryMechanicId(null)}>
                    <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View
                  style={[
                    styles.summaryBanner,
                    { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
                  ]}
                >
                  <Text style={[styles.summaryText, { color: theme.colors.primary }]}>
                    Disponibilidad: {historyMechanic.disponibilidad} • Ganancias acumuladas: USD{' '}
                    {historyMechanic.totalGanancia.toFixed(2)}
                  </Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} style={styles.historyScroll}>
                  {historyMechanic.historialServicios.length === 0 ? (
                    <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                      Este mecánico aún no tiene servicios asignados.
                    </Text>
                  ) : (
                    historyMechanic.historialServicios.map((s) => (
                      <View
                        key={s.id}
                        style={[
                          styles.subItemBox,
                          {
                            backgroundColor: theme.colors.background,
                            borderColor: theme.colors.border,
                          },
                        ]}
                      >
                        <Text style={[styles.subItemTitle, { color: theme.colors.text }]}>
                          {s.codigo} • {s.servicioNombre}
                        </Text>
                        <Text style={[styles.subItemMeta, { color: theme.colors.textSecondary }]}>
                          Cliente: {s.clienteNombre} • Vehículo: {s.vehiculoPlaca}
                        </Text>
                        <Text style={[styles.subItemMeta, { color: theme.colors.primary }]}>
                          Estado: {s.estado} • Comisión ({s.porcentajeComision}%): USD{' '}
                          {s.gananciaMecanico.toFixed(2)} • {s.fecha}
                        </Text>
                      </View>
                    ))
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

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
                {editingMechanic ? 'Editar Mecánico' : 'Registrar Mecánico'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <TouchableOpacity style={styles.photoPickerRow} onPress={pickPhoto}>
                {fotoUri ? (
                  <Image source={{ uri: fotoUri }} style={styles.photoPreview} />
                ) : (
                  <View style={[styles.photoPlaceholder, { backgroundColor: theme.colors.primarySoft }]}>
                    <Ionicons name="camera-outline" size={26} color={theme.colors.primary} />
                  </View>
                )}
                <View style={styles.photoInfo}>
                  <Text style={[styles.photoTitle, { color: theme.colors.text }]}>
                    Foto del mecánico (Opcional)
                  </Text>
                  <Text style={[styles.photoSub, { color: theme.colors.primary }]}>
                    {fotoUri ? 'Toca para cambiar la foto' : 'Seleccionar de la galería'}
                  </Text>
                </View>
              </TouchableOpacity>

              <View style={styles.rowTwo}>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>Nombre *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                        color: theme.colors.text,
                      },
                    ]}
                    placeholder="Ej: Carlos"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={nombre}
                    onChangeText={setNombre}
                  />
                </View>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>Apellido *</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                        color: theme.colors.text,
                      },
                    ]}
                    placeholder="Ej: Silva"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={apellido}
                    onChangeText={setApellido}
                  />
                </View>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Cédula *</Text>
              <View style={styles.rowTwo}>
                <View
                  style={[
                    styles.prefixPickerBox,
                    { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                  ]}
                >
                  <Picker
                    selectedValue={cedulaPrefijo}
                    onValueChange={(val) => setCedulaPrefijo(val)}
                    style={[styles.picker, { color: theme.colors.text }]}
                    dropdownIconColor={theme.colors.text}
                  >
                    {['V', 'E', 'J', 'G', 'P'].map((p) => (
                      <Picker.Item key={p} label={p} value={p} />
                    ))}
                  </Picker>
                </View>
                <TextInput
                  style={[
                    styles.input,
                    styles.cedInput,
                    {
                      backgroundColor: theme.colors.background,
                      borderColor: theme.colors.border,
                      color: theme.colors.text,
                    },
                  ]}
                  keyboardType="numeric"
                  placeholder="Ej: 18452910"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={cedulaNumero}
                  onChangeText={setCedulaNumero}
                />
              </View>

              <View style={styles.rowTwo}>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>Teléfono</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.colors.background,
                        borderColor: theme.colors.border,
                        color: theme.colors.text,
                      },
                    ]}
                    keyboardType="phone-pad"
                    placeholder="Ej: 0414-1234567"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={telefono}
                    onChangeText={setTelefono}
                  />
                </View>
                <View style={styles.halfCol}>
                  <Text style={[styles.label, { color: theme.colors.text }]}>% Comisión base</Text>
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
                    placeholder="30"
                    placeholderTextColor={theme.colors.textSecondary}
                    value={comisionBase}
                    onChangeText={setComisionBase}
                  />
                </View>
              </View>

              <Text style={[styles.label, { color: theme.colors.text }]}>Especialidad</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  },
                ]}
                placeholder="Ej: Alineación, Balanceo, Tren Delantero"
                placeholderTextColor={theme.colors.textSecondary}
                value={especialidad}
                onChangeText={setEspecialidad}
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
                  {editingMechanic ? 'Actualizar' : 'Guardar'}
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
  filterRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  chip: { flex: 1, paddingVertical: 7, paddingHorizontal: 4, borderRadius: 9, borderWidth: 1, alignItems: 'center' },
  chipText: { fontSize: 11, fontWeight: '700' },
  listContent: { padding: 16, paddingBottom: 92 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarImg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: '#B45309' },
  headerText: { flex: 1, marginRight: 8 },
  mechName: { fontSize: 15, fontWeight: '800' },
  mechSub: { fontSize: 12, marginTop: 2 },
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
  modalHeaderLeft: { flex: 1, marginRight: 10 },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  modalSub: { fontSize: 12, marginTop: 2 },
  summaryBanner: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  summaryText: { fontSize: 12, fontWeight: '700' },
  historyScroll: { maxHeight: 360 },
  subItemBox: { borderWidth: 1, borderRadius: 10, padding: 11, marginBottom: 8 },
  subItemTitle: { fontSize: 13, fontWeight: '700' },
  subItemMeta: { fontSize: 12, marginTop: 3 },
  emptyModalText: { fontSize: 13, textAlign: 'center', paddingVertical: 24 },
  photoPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  photoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPreview: { width: 56, height: 56, borderRadius: 28 },
  photoInfo: { flex: 1 },
  photoTitle: { fontSize: 14, fontWeight: '700' },
  photoSub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    fontSize: 14,
    marginBottom: 10,
  },
  rowTwo: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  halfCol: { flex: 1 },
  prefixPickerBox: {
    width: 96,
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 10,
  },
  picker: { height: 48 },
  cedInput: { flex: 1 },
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

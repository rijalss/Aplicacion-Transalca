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

export default function AdminCompaniesScreen() {
  const { theme } = useTheme();
  const {
    companies,
    addCompany,
    updateCompany,
    toggleCompanyStatus,
    addCompanyRepresentative,
    addCompanyFleetVehicle,
  } = useStore();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [detailTab, setDetailTab] = useState('flota'); 

  const [companyModalVisible, setCompanyModalVisible] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [fleetModalVisible, setFleetModalVisible] = useState(false);
  const [repModalVisible, setRepModalVisible] = useState(false);

  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const selectedCompany = companies.find((e) => e.id === selectedCompanyId) || null;
  const activeCount = companies.filter((e) => e.estado === 'Activa').length;
  const totalFleet = companies.reduce((acc, e) => acc + e.flota.length, 0);

  const filteredCompanies = companies.filter((e) => {
    const matchesStatus = statusFilter === 'Todos' || e.estado === statusFilter;
    const q = searchText.toLowerCase();
    const matchesSearch =
      e.razonSocial.toLowerCase().includes(q) ||
      e.rif.toLowerCase().includes(q) ||
      (e.sector || '').toLowerCase().includes(q) ||
      (e.email || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const companyFields = [
    {
      name: 'rifPrefijo',
      label: 'Prefijo RIF',
      type: 'select',
      options: ['J', 'G', 'V', 'E', 'P'],
      required: true,
    },
    {
      name: 'rifNumero',
      label: 'Número de RIF',
      placeholder: 'Ej: 405192834',
      keyboardType: 'numeric',
      regex: '^[0-9]{7,10}$',
      errorMsg: 'Ingrese entre 7 y 10 dígitos numéricos.',
      required: true,
    },
    {
      name: 'razonSocial',
      label: 'Razón Social',
      placeholder: 'Ej: Distribuidora Lara Express C.A.',
      required: true,
    },
    {
      name: 'sector',
      label: 'Sector',
      placeholder: 'Ej: Transporte y Logística',
    },
    {
      name: 'telefono',
      label: 'Teléfono',
      placeholder: 'Ej: 0251-2378810',
      keyboardType: 'phone-pad',
      required: true,
    },
    {
      name: 'email',
      label: 'Correo Electrónico',
      placeholder: 'contacto@empresa.com',
      keyboardType: 'email-address',
    },
    {
      name: 'direccion',
      label: 'Dirección Fiscal',
      placeholder: 'Zona Industrial / Av.',
      multiline: true,
    },
    {
      name: 'limiteCredito',
      label: 'Límite de Crédito (USD)',
      placeholder: 'Ej: 2500',
      keyboardType: 'numeric',
      regex: '^[0-9]+(\\.[0-9]{1,2})?$',
      errorMsg: 'Ingrese un monto válido.',
    },
    {
      name: 'diasCredito',
      label: 'Días de Crédito',
      placeholder: 'Ej: 30',
      keyboardType: 'numeric',
      regex: '^[0-9]{1,3}$',
      errorMsg: 'Ingrese un número entre 0 y 365.',
    },
  ];

  const repFields = [
    { name: 'cedula', label: 'Cédula', placeholder: 'Ej: V-16.204.510', required: true },
    { name: 'nombre', label: 'Nombre', placeholder: 'Ej: Andrés', required: true },
    { name: 'apellido', label: 'Apellido', placeholder: 'Ej: Paredes', required: true },
    {
      name: 'telefono',
      label: 'Teléfono',
      placeholder: 'Ej: 0414-5120088',
      keyboardType: 'phone-pad',
      required: true,
    },
    {
      name: 'email',
      label: 'Correo Electrónico',
      placeholder: 'correo@empresa.com',
      keyboardType: 'email-address',
    },
    {
      name: 'cargo',
      label: 'Cargo',
      type: 'select',
      options: [
        'Representante legal',
        'Encargado de flota',
        'Persona autorizada',
        'Otro',
      ],
      required: true,
    },
  ];

  const repOptions = selectedCompany?.representantes?.length
    ? selectedCompany.representantes.map((r) => `${r.nombre} ${r.apellido}`)
    : ['Sin representante asignado'];

  const fleetFields = [
    { name: 'marca', label: 'Marca', placeholder: 'Ej: Isuzu', required: true },
    { name: 'modelo', label: 'Modelo', placeholder: 'Ej: NPR 4x2', required: true },
    {
      name: 'anio',
      label: 'Año',
      placeholder: 'Ej: 2022',
      keyboardType: 'numeric',
      regex: '^(19|20)[0-9]{2}$',
      errorMsg: 'Ingrese un año válido.',
    },
    { name: 'placa', label: 'Placa', placeholder: 'Ej: A12BC4D', required: true },
    { name: 'color', label: 'Color', placeholder: 'Ej: Blanco' },
    { name: 'tipoVehiculo', label: 'Tipo de vehículo', placeholder: 'Camión, Pick-Up, Van...' },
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
      placeholder: 'Ej: 50000',
      keyboardType: 'numeric',
      regex: '^[0-9]+$',
      errorMsg: 'Ingrese un número entero válido.',
    },
    {
      name: 'representante',
      label: 'Representante que gestiona',
      type: 'select',
      options: repOptions,
      required: true,
    },
  ];

  const getCreditColors = (estadoCredito) => {
    if (estadoCredito === 'Al día') return { bg: theme.colors.successBg, text: theme.colors.success };
    if (estadoCredito === 'Con saldo') return { bg: theme.colors.warningBg, text: theme.colors.warning };
    return { bg: theme.colors.background, text: theme.colors.textSecondary };
  };

  const openCreateCompany = () => {
    setEditingCompany(null);
    setCompanyModalVisible(true);
  };

  const openEditCompany = (company) => {
    setEditingCompany(company);
    setCompanyModalVisible(true);
  };

  const handleSaveCompany = (data) => {
    if (editingCompany) {
      updateCompany(editingCompany.id, data);
      setCompanyModalVisible(false);
      setEditingCompany(null);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: 'Empresa actualizada correctamente.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    } else {
      const created = addCompany(data);
      setCompanyModalVisible(false);
      setAlertInfo({
        visible: true,
        title: 'Éxito',
        message: `Empresa ${created.razonSocial} (${created.rif}) registrada correctamente.`,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const handleSaveRepresentative = (data) => {
    if (!selectedCompany) return;
    addCompanyRepresentative(selectedCompany.id, data);
    setRepModalVisible(false);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `Representante ${data.nombre} ${data.apellido} registrado correctamente.`,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const handleSaveFleetVehicle = (data) => {
    if (!selectedCompany) return;
    addCompanyFleetVehicle(selectedCompany.id, data);
    setFleetModalVisible(false);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `Vehículo de flota ${data.marca} ${data.modelo} (${String(data.placa).toUpperCase()}) agregado.`,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const handleToggleStatus = (company) => {
    const nextAction = company.estado === 'Activa' ? 'desactivar' : 'activar';
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message: `¿Deseas ${nextAction} a ${company.razonSocial}?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: 'Confirmar',
          style: company.estado === 'Activa' ? 'destructive' : 'default',
          onPress: () => {
            toggleCompanyStatus(company.id);
            hideAlert();
          },
        },
      ],
    });
  };

  const renderCompany = ({ item }) => {
    const isActive = item.estado === 'Activa';
    const creditStyle = getCreditColors(item.estadoCredito);

    return (
      <Card
        onPress={() => {
          setSelectedCompanyId(item.id);
          setDetailTab('flota');
        }}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#CCFBF1' }]}>
            <Ionicons name="business-outline" size={22} color="#0F766E" />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.companyName, { color: theme.colors.text }]} numberOfLines={2}>
              {item.razonSocial}
            </Text>
            <Text style={[styles.companySub, { color: theme.colors.textSecondary }]}>
              {item.rif} • {item.sector}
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
        <InfoRow
          label="Flota / Rep."
          value={`${item.flota.length} unidad(es) • ${item.representantes.length} representante(s)`}
        />
        <View style={styles.creditRow}>
          <Text style={[styles.creditLabel, { color: theme.colors.textSecondary }]}>
            Crédito corporativo:
          </Text>
          <View style={styles.creditRight}>
            <Text style={[styles.creditAmount, { color: theme.colors.primary }]}>
              USD {Number(item.limiteCredito || 0).toFixed(2)} ({item.diasCredito} días)
            </Text>
            <View style={[styles.smallBadge, { backgroundColor: creditStyle.bg }]}>
              <Text style={[styles.smallBadgeText, { color: creditStyle.text }]}>
                {item.estadoCredito}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => {
              setSelectedCompanyId(item.id);
              setDetailTab('flota');
            }}
          >
            <Ionicons name="car-sport-outline" size={16} color={theme.colors.primary} />
            <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>Flota y Rep.</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionBtn,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            onPress={() => openEditCompany(item)}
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
            <Text style={[styles.kpiNum, { color: theme.colors.primary }]}>{companies.length}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Empresas</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: theme.colors.success }]}>{activeCount}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Activas</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.kpiNum, { color: '#0F766E' }]}>{totalFleet}</Text>
            <Text style={[styles.kpiLabel, { color: theme.colors.textSecondary }]}>Flota Total</Text>
          </View>
        </View>

        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar por RIF, razón social, sector o email..."
        />

        <View style={styles.filterRow}>
          {['Todos', 'Activa', 'Inactiva'].map((st) => {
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
                  {st === 'Activa' ? 'Activas' : st === 'Inactiva' ? 'Inactivas' : 'Todas'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filteredCompanies}
        renderItem={renderCompany}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="business-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No se encontraron empresas
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={openCreateCompany}
      >
        <Ionicons name="add" size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={!!selectedCompany}
        onRequestClose={() => setSelectedCompanyId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, { backgroundColor: theme.colors.card }]}>
            {selectedCompany && (
              <>
                <View style={[styles.modalHeader, { borderBottomColor: theme.colors.border }]}>
                  <View style={styles.modalHeaderLeft}>
                    <Text style={[styles.modalTitle, { color: theme.colors.text }]} numberOfLines={2}>
                      {selectedCompany.razonSocial}
                    </Text>
                    <Text style={[styles.modalSub, { color: theme.colors.textSecondary }]}>
                      {selectedCompany.rif} • {selectedCompany.sector}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedCompanyId(null)}>
                    <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>

                <View style={styles.detailTabsRow}>
                  {[
                    { key: 'flota', label: `Flota (${selectedCompany.flota.length})` },
                    {
                      key: 'representantes',
                      label: `Representantes (${selectedCompany.representantes.length})`,
                    },
                    { key: 'credito', label: 'Crédito' },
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
                  {detailTab === 'flota' && (
                    <>
                      <TouchableOpacity
                        style={[styles.addSubBtn, { backgroundColor: theme.colors.primary }]}
                        onPress={() => setFleetModalVisible(true)}
                      >
                        <Ionicons name="add-circle-outline" size={18} color="#FFF" />
                        <Text style={styles.addSubBtnText}>Registrar Vehículo de Flota</Text>
                      </TouchableOpacity>

                      {selectedCompany.flota.length === 0 ? (
                        <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                          No hay vehículos registrados en la flota de esta empresa.
                        </Text>
                      ) : (
                        selectedCompany.flota.map((v) => (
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
                              {v.tipoVehiculo} • {v.combustible} • {v.kilometraje} km
                            </Text>
                            <Text style={[styles.subItemMeta, { color: theme.colors.primary }]}>
                              Encargado: {v.representante}
                            </Text>
                          </View>
                        ))
                      )}
                    </>
                  )}

                  {detailTab === 'representantes' && (
                    <>
                      <TouchableOpacity
                        style={[styles.addSubBtn, { backgroundColor: theme.colors.primary }]}
                        onPress={() => setRepModalVisible(true)}
                      >
                        <Ionicons name="person-add-outline" size={18} color="#FFF" />
                        <Text style={styles.addSubBtnText}>Registrar Representante</Text>
                      </TouchableOpacity>

                      {selectedCompany.representantes.length === 0 ? (
                        <Text style={[styles.emptyModalText, { color: theme.colors.textSecondary }]}>
                          No hay representantes o encargados registrados.
                        </Text>
                      ) : (
                        selectedCompany.representantes.map((r) => (
                          <View
                            key={r.id}
                            style={[
                              styles.subItemBox,
                              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                            ]}
                          >
                            <Text style={[styles.subItemTitle, { color: theme.colors.text }]}>
                              {r.nombre} {r.apellido} ({r.cedula})
                            </Text>
                            <Text style={[styles.subItemMeta, { color: theme.colors.primary }]}>
                              {r.cargo}
                            </Text>
                            <Text style={[styles.subItemMeta, { color: theme.colors.textSecondary }]}>
                              {r.telefono} {r.email ? `• ${r.email}` : ''}
                            </Text>
                          </View>
                        ))
                      )}
                    </>
                  )}

                  {detailTab === 'credito' && (
                    <View
                      style={[
                        styles.subItemBox,
                        { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                      ]}
                    >
                      <InfoRow label="Razón Social" value={selectedCompany.razonSocial} />
                      <InfoRow label="RIF" value={selectedCompany.rif} />
                      <InfoRow label="Dirección" value={selectedCompany.direccion || 'No indicada'} />
                      <InfoRow
                        label="Límite de crédito"
                        value={`USD ${Number(selectedCompany.limiteCredito || 0).toFixed(2)}`}
                        valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
                      />
                      <InfoRow label="Plazo autorizado" value={`${selectedCompany.diasCredito} días`} />
                      <InfoRow label="Estado de crédito" value={selectedCompany.estadoCredito} />
                    </View>
                  )}
                </ScrollView>
              </>
            )}
          </View>
        </View>
      </Modal>

      <AddItemModal
        visible={companyModalVisible}
        onClose={() => {
          setCompanyModalVisible(false);
          setEditingCompany(null);
        }}
        onSubmit={handleSaveCompany}
        title={editingCompany ? 'Editar Empresa' : 'Registrar Empresa'}
        submitLabel={editingCompany ? 'Actualizar' : 'Guardar'}
        initialValues={
          editingCompany
            ? {
                rifPrefijo: editingCompany.rifPrefijo || 'J',
                rifNumero: editingCompany.rifNumero || '',
                razonSocial: editingCompany.razonSocial,
                sector: editingCompany.sector,
                telefono: editingCompany.telefono,
                email: editingCompany.email,
                direccion: editingCompany.direccion,
                limiteCredito: String(editingCompany.limiteCredito ?? 0),
                diasCredito: String(editingCompany.diasCredito ?? 0),
              }
            : { rifPrefijo: 'J', limiteCredito: '0', diasCredito: '0' }
        }
        fields={companyFields}
      />

      <AddItemModal
        visible={repModalVisible}
        onClose={() => setRepModalVisible(false)}
        onSubmit={handleSaveRepresentative}
        title="Registrar Representante"
        initialValues={{ cargo: 'Representante legal' }}
        fields={repFields}
      />

      <AddItemModal
        visible={fleetModalVisible}
        onClose={() => setFleetModalVisible(false)}
        onSubmit={handleSaveFleetVehicle}
        title="Registrar Vehículo de Flota"
        initialValues={{
          combustible: 'Gasoil',
          kilometraje: '0',
          representante: repOptions[0],
        }}
        fields={fleetFields}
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
  companyName: { fontSize: 15, fontWeight: '800', lineHeight: 20 },
  companySub: { fontSize: 12, marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, marginVertical: 10 },
  creditRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  creditLabel: { fontSize: 13, fontWeight: '500' },
  creditRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  creditAmount: { fontSize: 13, fontWeight: '800' },
  smallBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 7 },
  smallBadgeText: { fontSize: 10, fontWeight: '700' },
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
  modalTitle: { fontSize: 16, fontWeight: '800' },
  modalSub: { fontSize: 12, marginTop: 2 },
  detailTabsRow: { flexDirection: 'row', gap: 6, marginBottom: 12 },
  detailTabBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  detailTabText: { fontSize: 11, fontWeight: '700' },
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

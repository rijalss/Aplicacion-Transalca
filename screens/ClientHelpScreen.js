import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import Card from '../components/Card';
import CustomAlert from '../components/CustomAlert';
import TicketChatModal, {
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_TYPE_LABELS,
  getTicketStatusColors,
  getTicketPriorityColors,
} from '../components/TicketChatModal';
import { preguntasFrecuentes } from '../data/mockData';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useStore } from '../context/StoreContext';

export default function ClientHelpScreen({ navigation }) {
  const { theme } = useTheme();
  const { userData } = useUser();
  const { catalog, clients, tickets, createTicket, replyTicket } = useStore();

  const [activeTab, setActiveTab] = useState('guia'); 
  const [openFaqId, setOpenFaqId] = useState(preguntasFrecuentes[0]?.id || null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);

  const [asunto, setAsunto] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [tipo, setTipo] = useState('general');
  const [referenciaItem, setReferenciaItem] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const myTickets = tickets.filter(
    (t) => t.clienteId === userData.id || t.clienteCedula === userData.cedula
  );
  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || null;

  const clientProfile = clients.find(
    (c) => c.id === userData.id || c.cedula === userData.cedula
  );
  const myVehicles = clientProfile?.vehiculos || [];
  const productOptions = catalog.filter((item) => item.tipo === 'Producto');
  const serviceOptions = catalog.filter((item) => item.tipo === 'Servicio');

  const handleTypeChange = (nextType) => {
    setTipo(nextType);
    setReferenciaItem('');
  };

  const handleSubmitTicket = () => {
    if (!asunto.trim() || asunto.trim().length < 4) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Ingresa un asunto descriptivo (mínimo 4 caracteres).',
        buttons: [{ text: 'Entendido', onPress: hideAlert }],
      });
      return;
    }

    if (!descripcion.trim() || descripcion.trim().length < 8) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Describe tu problema con al menos 8 caracteres para poder ayudarte.',
        buttons: [{ text: 'Entendido', onPress: hideAlert }],
      });
      return;
    }

    const created = createTicket({
      user: userData,
      asunto,
      tipo,
      referenciaItem,
      prioridad,
      descripcion,
    });

    setAsunto('');
    setPrioridad('media');
    setTipo('general');
    setReferenciaItem('');
    setDescripcion('');

    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `Tu ticket ${created.codigo} fue enviado a soporte. Puedes seguir la conversación desde "Mis Tickets".`,
      buttons: [
        {
          text: 'Ver Mis Tickets',
          onPress: () => {
            hideAlert();
            setActiveTab('tickets');
            setSelectedTicketId(created.id);
          },
        },
      ],
    });
  };

  const handleReply = (ticketId, text) => {
    replyTicket(ticketId, {
      autor: 'cliente',
      autorNombre: `${userData.nombre} ${userData.apellido}`,
      texto: text,
    });
  };

  const quickActions = [
    { label: 'Catálogo', icon: 'grid-outline', screen: 'Catalog', color: '#E67E22' },
    { label: 'Mis Pedidos', icon: 'receipt-outline', screen: 'MyOrders', color: '#2563EB' },
    { label: 'Mi Perfil', icon: 'person-circle-outline', screen: 'Profile', color: '#16A34A' },
    { label: 'Escáner QR', icon: 'qr-code-outline', screen: 'Scanner', color: '#7C3AED' },
  ];

  const tabs = [
    { key: 'guia', label: 'Guía y FAQ' },
    { key: 'tickets', label: `Mis Tickets (${myTickets.length})` },
    { key: 'reportar', label: 'Reportar' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.topTabs,
          { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border },
        ]}
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? theme.colors.primary : theme.colors.background,
                  borderColor: active ? theme.colors.primary : theme.colors.border,
                },
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabBtnText,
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeTab === 'guia' && (
          <>
            <View style={[styles.heroBanner, { backgroundColor: '#0891B2' }]}>
              <View style={styles.heroLeft}>
                <Text style={styles.heroTag}>CENTRO DE AYUDA</Text>
                <Text style={styles.heroTitle}>¿Cómo podemos ayudarte hoy?</Text>
                <Text style={styles.heroSub}>
                  Consulta guías rápidas, preguntas frecuentes o abre un ticket con nuestro equipo.
                </Text>
              </View>
              <Ionicons name="headset-outline" size={44} color="rgba(255,255,255,0.9)" />
            </View>

            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Accesos Rápidos</Text>
            <View style={styles.quickGrid}>
              {quickActions.map((act) => (
                <TouchableOpacity
                  key={act.label}
                  style={[
                    styles.quickCard,
                    { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
                  ]}
                  onPress={() => navigation.navigate(act.screen)}
                >
                  <View style={[styles.quickIcon, { backgroundColor: act.color + '20' }]}>
                    <Ionicons name={act.icon} size={22} color={act.color} />
                  </View>
                  <Text style={[styles.quickText, { color: theme.colors.text }]}>{act.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Card>
              <View style={styles.guideHeader}>
                <Ionicons name="bag-check-outline" size={20} color={theme.colors.primary} />
                <Text style={[styles.guideTitle, { color: theme.colors.text }]}>
                  Cómo Comprar en la Tienda
                </Text>
              </View>
              {[
                'Ingresa a Catálogo y busca cauchos, repuestos o servicios.',
                'Filtra por categoría, tipo o sucursal y agrega ítems al carrito.',
                'Selecciona tu método de pago (Pago Móvil, Zelle o Binance Pay).',
                'Adjunta el comprobante, confirma tu orden y síguela en Mis Pedidos.',
              ].map((step, i) => (
                <Text key={i} style={[styles.guideStep, { color: theme.colors.textSecondary }]}>
                  {i + 1}. {step}
                </Text>
              ))}
            </Card>

            <Card>
              <View style={styles.guideHeader}>
                <Ionicons name="person-outline" size={20} color={theme.colors.primary} />
                <Text style={[styles.guideTitle, { color: theme.colors.text }]}>
                  Cómo Usar tu Cuenta
                </Text>
              </View>
              {[
                'Actualiza tus datos personales y foto en Mi Perfil.',
                'Usa el Escáner QR para validar facturas y promociones.',
                'Abre un ticket en la pestaña Reportar si necesitas soporte técnico.',
              ].map((step, i) => (
                <Text key={i} style={[styles.guideStep, { color: theme.colors.textSecondary }]}>
                  {i + 1}. {step}
                </Text>
              ))}
            </Card>

            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Preguntas Frecuentes
            </Text>
            {preguntasFrecuentes.map((faq) => {
              const expanded = openFaqId === faq.id;
              return (
                <Card key={faq.id} onPress={() => setOpenFaqId(expanded ? null : faq.id)}>
                  <View style={styles.faqHeader}>
                    <Text style={[styles.faqQuestion, { color: theme.colors.text }]}>
                      {faq.pregunta}
                    </Text>
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={20}
                      color={theme.colors.primary}
                    />
                  </View>
                  {expanded && (
                    <Text style={[styles.faqAnswer, { color: theme.colors.textSecondary }]}>
                      {faq.respuesta}
                    </Text>
                  )}
                </Card>
              );
            })}

            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => setActiveTab('reportar')}
            >
              <Ionicons name="chatbubble-ellipses-outline" size={18} color="#FFF" />
              <Text style={styles.ctaText}>Hablar con un Agente / Abrir Ticket</Text>
            </TouchableOpacity>
          </>
        )}

        {activeTab === 'tickets' && (
          <>
            <View style={styles.ticketsTopRow}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, marginBottom: 0 }]}>
                Mis Conversaciones ({myTickets.length})
              </Text>
              <TouchableOpacity
                style={[styles.newSmallBtn, { backgroundColor: theme.colors.primary }]}
                onPress={() => setActiveTab('reportar')}
              >
                <Ionicons name="add" size={16} color="#FFF" />
                <Text style={styles.newSmallBtnText}>Nuevo</Text>
              </TouchableOpacity>
            </View>

            {myTickets.length === 0 ? (
              <Card>
                <View style={styles.emptyBox}>
                  <Ionicons name="chatbubbles-outline" size={44} color={theme.colors.textSecondary} />
                  <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
                    Aún no tienes tickets registrados
                  </Text>
                  <Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
                    Si tienes alguna duda o inconveniente, abre un reporte para recibir atención.
                  </Text>
                </View>
              </Card>
            ) : (
              myTickets.map((tkt) => {
                const st = getTicketStatusColors(tkt.estado, theme);
                const pr = getTicketPriorityColors(tkt.prioridad, theme);
                const lastMsg = tkt.mensajes[tkt.mensajes.length - 1];
                return (
                  <Card key={tkt.id} onPress={() => setSelectedTicketId(tkt.id)}>
                    <View style={styles.tktHeader}>
                      <View style={styles.tktHeaderLeft}>
                        <Text style={[styles.tktCode, { color: theme.colors.primary }]}>
                          {tkt.codigo} • {TICKET_TYPE_LABELS[tkt.tipo] || tkt.tipo}
                        </Text>
                        <Text style={[styles.tktSubject, { color: theme.colors.text }]}>
                          {tkt.asunto}
                        </Text>
                      </View>
                      <View style={[styles.badge, { backgroundColor: st.bg }]}>
                        <Text style={[styles.badgeText, { color: st.text }]}>
                          {TICKET_STATUS_LABELS[tkt.estado] || tkt.estado}
                        </Text>
                      </View>
                    </View>

                    {lastMsg && (
                      <Text
                        style={[styles.tktPreview, { color: theme.colors.textSecondary }]}
                        numberOfLines={2}
                      >
                        {lastMsg.autorNombre}: {lastMsg.texto}
                      </Text>
                    )}

                    <View style={styles.tktFooter}>
                      <View style={[styles.badge, { backgroundColor: pr.bg }]}>
                        <Text style={[styles.badgeText, { color: pr.text }]}>
                          Prioridad {TICKET_PRIORITY_LABELS[tkt.prioridad] || tkt.prioridad}
                        </Text>
                      </View>
                      <Text style={[styles.tktOpenHint, { color: theme.colors.primary }]}>
                        Abrir chat ({tkt.mensajes.length}) →
                      </Text>
                    </View>
                  </Card>
                );
              })
            )}
          </>
        )}

        {activeTab === 'reportar' && (
          <Card>
            <Text style={[styles.formTitle, { color: theme.colors.text }]}>
              Reportar un Problema
            </Text>
            <Text style={[styles.formSub, { color: theme.colors.textSecondary }]}>
              Un agente de Transalca atenderá tu solicitud y te responderá por el chat del ticket.
            </Text>

            <Text style={[styles.label, { color: theme.colors.text }]}>Asunto *</Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Ej: Consulta sobre garantía o servicio"
              placeholderTextColor={theme.colors.textSecondary}
              value={asunto}
              onChangeText={setAsunto}
            />

            <Text style={[styles.label, { color: theme.colors.text }]}>Prioridad</Text>
            <View
              style={[
                styles.pickerBox,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <Picker
                selectedValue={prioridad}
                onValueChange={(val) => setPrioridad(val)}
                style={[styles.picker, { color: theme.colors.text }]}
                dropdownIconColor={theme.colors.text}
              >
                <Picker.Item label="Baja" value="baja" />
                <Picker.Item label="Media" value="media" />
                <Picker.Item label="Alta" value="alta" />
                <Picker.Item label="Crítica" value="critica" />
              </Picker>
            </View>

            <Text style={[styles.label, { color: theme.colors.text }]}>Tipo de reporte</Text>
            <View
              style={[
                styles.pickerBox,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <Picker
                selectedValue={tipo}
                onValueChange={handleTypeChange}
                style={[styles.picker, { color: theme.colors.text }]}
                dropdownIconColor={theme.colors.text}
              >
                <Picker.Item label="General" value="general" />
                <Picker.Item label="Vehículo" value="vehiculo" />
                <Picker.Item label="Producto" value="producto" />
                <Picker.Item label="Servicio" value="servicio" />
              </Picker>
            </View>

            {tipo === 'vehiculo' && (
              <>
                <Text style={[styles.label, { color: theme.colors.text }]}>Vehículo</Text>
                <View
                  style={[
                    styles.pickerBox,
                    { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                  ]}
                >
                  <Picker
                    selectedValue={referenciaItem}
                    onValueChange={(val) => setReferenciaItem(val)}
                    style={[styles.picker, { color: theme.colors.text }]}
                    dropdownIconColor={theme.colors.text}
                  >
                    <Picker.Item label="Seleccione su vehículo" value="" />
                    {myVehicles.map((v) => {
                      const label = `${v.marca} ${v.modelo} ${v.anio} (${v.placa})`;
                      return <Picker.Item key={v.id} label={label} value={label} />;
                    })}
                  </Picker>
                </View>
              </>
            )}

            {tipo === 'producto' && (
              <>
                <Text style={[styles.label, { color: theme.colors.text }]}>Producto</Text>
                <View
                  style={[
                    styles.pickerBox,
                    { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                  ]}
                >
                  <Picker
                    selectedValue={referenciaItem}
                    onValueChange={(val) => setReferenciaItem(val)}
                    style={[styles.picker, { color: theme.colors.text }]}
                    dropdownIconColor={theme.colors.text}
                  >
                    <Picker.Item label="Seleccione el producto" value="" />
                    {productOptions.map((p) => (
                      <Picker.Item key={p.id} label={p.nombre} value={p.nombre} />
                    ))}
                  </Picker>
                </View>
              </>
            )}

            {tipo === 'servicio' && (
              <>
                <Text style={[styles.label, { color: theme.colors.text }]}>Servicio</Text>
                <View
                  style={[
                    styles.pickerBox,
                    { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
                  ]}
                >
                  <Picker
                    selectedValue={referenciaItem}
                    onValueChange={(val) => setReferenciaItem(val)}
                    style={[styles.picker, { color: theme.colors.text }]}
                    dropdownIconColor={theme.colors.text}
                  >
                    <Picker.Item label="Seleccione el servicio" value="" />
                    {serviceOptions.map((s) => (
                      <Picker.Item key={s.id} label={s.nombre} value={s.nombre} />
                    ))}
                  </Picker>
                </View>
              </>
            )}

            <Text style={[styles.label, { color: theme.colors.text }]}>
              Descripción del problema *
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Cuéntanos con detalle qué ocurrió..."
              placeholderTextColor={theme.colors.textSecondary}
              value={descripcion}
              onChangeText={setDescripcion}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <TouchableOpacity
              style={[styles.submitBtn, { backgroundColor: theme.colors.primary }]}
              onPress={handleSubmitTicket}
            >
              <Ionicons name="send" size={18} color="#FFFFFF" />
              <Text style={styles.submitBtnText}>Enviar a Soporte</Text>
            </TouchableOpacity>
          </Card>
        )}
      </ScrollView>

      <TicketChatModal
        visible={!!selectedTicket}
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        isAdmin={false}
        onReply={handleReply}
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
  topTabs: {
    flexDirection: 'row',
    gap: 8,
    padding: 12,
    borderBottomWidth: 1,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabBtnText: { fontSize: 12, fontWeight: '700' },
  scrollContent: { padding: 16, paddingBottom: 34 },
  heroBanner: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  heroLeft: { flex: 1, marginRight: 10 },
  heroTag: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginBottom: 4 },
  heroSub: { color: 'rgba(255,255,255,0.92)', fontSize: 12, lineHeight: 17 },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  quickCard: {
    width: '48%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickText: { fontSize: 13, fontWeight: '700', flex: 1 },
  guideHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  guideTitle: { fontSize: 15, fontWeight: '800' },
  guideStep: { fontSize: 13, lineHeight: 20, marginBottom: 4 },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  faqQuestion: { fontSize: 14, fontWeight: '700', flex: 1 },
  faqAnswer: { fontSize: 13, lineHeight: 19, marginTop: 8 },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 6,
    gap: 8,
  },
  ctaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  ticketsTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  newSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    gap: 4,
  },
  newSmallBtnText: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingVertical: 20 },
  emptyTitle: { fontSize: 15, fontWeight: '700', marginTop: 10 },
  emptySub: { fontSize: 12, textAlign: 'center', marginTop: 4 },
  tktHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  tktHeaderLeft: { flex: 1 },
  tktCode: { fontSize: 11, fontWeight: '800', marginBottom: 2 },
  tktSubject: { fontSize: 15, fontWeight: '700' },
  tktPreview: { fontSize: 12, lineHeight: 18, marginTop: 8, marginBottom: 10 },
  tktFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  tktOpenHint: { fontSize: 12, fontWeight: '700' },
  formTitle: { fontSize: 17, fontWeight: '800', marginBottom: 4 },
  formSub: { fontSize: 12, lineHeight: 17, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4 },
  input: { borderWidth: 1, borderRadius: 10, padding: 12, fontSize: 14, marginBottom: 10 },
  pickerBox: { borderWidth: 1, borderRadius: 10, overflow: 'hidden', marginBottom: 10 },
  picker: { height: 48 },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    marginBottom: 14,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});

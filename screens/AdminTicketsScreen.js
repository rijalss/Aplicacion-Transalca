import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import CustomAlert from '../components/CustomAlert';
import TicketChatModal, {
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_TYPE_LABELS,
  getTicketStatusColors,
  getTicketPriorityColors,
} from '../components/TicketChatModal';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useStore } from '../context/StoreContext';

const STATUS_TABS = [
  { key: 'Todos', label: 'Todos' },
  { key: 'abierto', label: 'Abierto' },
  { key: 'en_revision', label: 'En revisión' },
  { key: 'espera_cliente', label: 'Espera cliente' },
  { key: 'resuelto', label: 'Resuelto' },
  { key: 'cerrado', label: 'Cerrado' },
];

export default function AdminTicketsScreen() {
  const { theme } = useTheme();
  const { userData } = useUser();
  const { tickets, replyTicket, updateTicketStatus } = useStore();

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || null;

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus = statusFilter === 'Todos' || t.estado === statusFilter;
    const matchesPriority = !priorityFilter || t.prioridad === priorityFilter;
    const q = searchText.toLowerCase();
    const matchesSearch =
      t.codigo.toLowerCase().includes(q) ||
      t.asunto.toLowerCase().includes(q) ||
      t.clienteNombre.toLowerCase().includes(q) ||
      t.clienteCedula.toLowerCase().includes(q);
    return matchesStatus && matchesPriority && matchesSearch;
  });

  const handleAdminReply = (ticketId, text) => {
    replyTicket(ticketId, {
      autor: 'admin',
      autorNombre: `${userData.nombre} (Soporte)`,
      texto: text,
    });
  };

  const handleStatusChange = (ticketId, newStatus) => {
    updateTicketStatus(ticketId, newStatus);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `El estado del ticket se actualizó a "${TICKET_STATUS_LABELS[newStatus] || newStatus}".`,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const renderItem = ({ item }) => {
    const st = getTicketStatusColors(item.estado, theme);
    const pr = getTicketPriorityColors(item.prioridad, theme);
    const lastMsg = item.mensajes[item.mensajes.length - 1];

    return (
      <Card onPress={() => setSelectedTicketId(item.id)}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#E0F2FE' }]}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color="#0891B2" />
          </View>
          <View style={styles.headerText}>
            <Text style={[styles.codeText, { color: theme.colors.primary }]}>
              {item.codigo} • {TICKET_TYPE_LABELS[item.tipo] || item.tipo}
            </Text>
            <Text style={[styles.subjectText, { color: theme.colors.text }]} numberOfLines={2}>
              {item.asunto}
            </Text>
          </View>
          <View style={[styles.badge, { backgroundColor: st.bg }]}>
            <Text style={[styles.badgeText, { color: st.text }]}>
              {TICKET_STATUS_LABELS[item.estado] || item.estado}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <InfoRow label="Cliente" value={`${item.clienteNombre} (${item.clienteCedula})`} />
        {item.referenciaItem ? <InfoRow label="Referencia" value={item.referenciaItem} /> : null}
        <InfoRow label="Fecha" value={item.fecha} />

        {lastMsg && (
          <View style={[styles.lastMsgBox, { backgroundColor: theme.colors.background }]}>
            <Text style={[styles.lastMsgText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
              {lastMsg.autorNombre}: {lastMsg.texto}
            </Text>
          </View>
        )}

        <View style={styles.footerRow}>
          <View style={[styles.badge, { backgroundColor: pr.bg }]}>
            <Text style={[styles.badgeText, { color: pr.text }]}>
              Prioridad {TICKET_PRIORITY_LABELS[item.prioridad] || item.prioridad}
            </Text>
          </View>
          <Text style={[styles.openHint, { color: theme.colors.primary }]}>
            Responder ({item.mensajes.length} mensajes) →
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
          placeholder="Buscar por código, asunto, cliente o cédula..."
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setStatusFilter(tab.key)}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: active ? '#FFF' : theme.colors.textSecondary },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View
          style={[
            styles.pickerBox,
            { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
          ]}
        >
          <Picker
            selectedValue={priorityFilter}
            onValueChange={(val) => setPriorityFilter(val)}
            style={[styles.picker, { color: theme.colors.text }]}
            dropdownIconColor={theme.colors.text}
          >
            <Picker.Item label="Todas las prioridades" value="" />
            <Picker.Item label="Prioridad Baja" value="baja" />
            <Picker.Item label="Prioridad Media" value="media" />
            <Picker.Item label="Prioridad Alta" value="alta" />
            <Picker.Item label="Prioridad Crítica" value="critica" />
          </Picker>
        </View>
      </View>

      <FlatList
        data={filteredTickets}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No hay tickets de soporte con estos filtros
            </Text>
          </View>
        }
      />

      <TicketChatModal
        visible={!!selectedTicket}
        ticket={selectedTicket}
        onClose={() => setSelectedTicketId(null)}
        isAdmin={true}
        onReply={handleAdminReply}
        onChangeStatus={handleStatusChange}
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
  chipsRow: { gap: 8, marginTop: 10, paddingRight: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 9, borderWidth: 1 },
  chipText: { fontSize: 12, fontWeight: '700' },
  pickerBox: {
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 10,
  },
  picker: { height: 46 },
  listContent: { padding: 16, paddingBottom: 32 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start' },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerText: { flex: 1, marginRight: 8 },
  codeText: { fontSize: 11, fontWeight: '800', marginBottom: 2 },
  subjectText: { fontSize: 14, fontWeight: '700', lineHeight: 19 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, marginVertical: 10 },
  lastMsgBox: { borderRadius: 9, padding: 9, marginTop: 4, marginBottom: 10 },
  lastMsgText: { fontSize: 12, lineHeight: 17 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  openHint: { fontSize: 12, fontWeight: '700' },
  emptyState: { alignItems: 'center', marginTop: 50 },
  emptyText: { marginTop: 10, fontSize: 14 },
});

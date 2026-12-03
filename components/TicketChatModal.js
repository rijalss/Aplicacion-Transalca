import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

export const TICKET_STATUS_LABELS = {
  abierto: 'Abierto',
  en_revision: 'En revisión',
  espera_cliente: 'Espera cliente',
  resuelto: 'Resuelto',
  cerrado: 'Cerrado',
};

export const TICKET_PRIORITY_LABELS = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta',
  critica: 'Crítica',
};

export const TICKET_TYPE_LABELS = {
  general: 'General',
  vehiculo: 'Vehículo',
  producto: 'Producto',
  servicio: 'Servicio',
};

export function getTicketStatusColors(estado, theme) {
  switch (estado) {
    case 'resuelto':
      return { bg: theme.colors.successBg, text: theme.colors.success };
    case 'cerrado':
      return { bg: theme.colors.border, text: theme.colors.textSecondary };
    case 'espera_cliente':
      return { bg: theme.colors.warningBg, text: theme.colors.warning };
    case 'en_revision':
      return { bg: '#DBEAFE', text: '#1D4ED8' };
    default:
      return { bg: theme.colors.primarySoft, text: theme.colors.primary };
  }
}

export function getTicketPriorityColors(prioridad, theme) {
  switch (prioridad) {
    case 'critica':
    case 'alta':
      return { bg: theme.colors.dangerBg, text: theme.colors.danger };
    case 'media':
      return { bg: theme.colors.warningBg, text: theme.colors.warning };
    default:
      return { bg: theme.colors.successBg, text: theme.colors.success };
  }
}

export default function TicketChatModal({
  visible,
  ticket,
  onClose,
  isAdmin = false,
  onReply,
  onChangeStatus,
}) {
  const { theme } = useTheme();
  const [messageText, setMessageText] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('abierto');

  useEffect(() => {
    if (visible && ticket) {
      setSelectedStatus(ticket.estado);
      setMessageText('');
    }
  }, [visible, ticket]);

  if (!visible || !ticket) return null;

  const statusColors = getTicketStatusColors(ticket.estado, theme);
  const priorityColors = getTicketPriorityColors(ticket.prioridad, theme);
  const isClosed = ticket.estado === 'cerrado';

  const handleSend = () => {
    if (!messageText.trim()) return;
    onReply && onReply(ticket.id, messageText.trim());
    setMessageText('');
  };

  const handleSaveStatus = () => {
    if (onChangeStatus && selectedStatus !== ticket.estado) {
      onChangeStatus(ticket.id, selectedStatus);
    }
  };

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.card }]}>
          <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
            <View style={styles.headerLeft}>
              <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
                {ticket.codigo} • {ticket.asunto}
              </Text>
              <Text style={[styles.subText, { color: theme.colors.textSecondary }]}>
                {ticket.clienteNombre} ({ticket.clienteCedula}) • {ticket.fecha}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.badgesRow}>
            <View style={[styles.badge, { backgroundColor: statusColors.bg }]}>
              <Text style={[styles.badgeText, { color: statusColors.text }]}>
                {TICKET_STATUS_LABELS[ticket.estado] || ticket.estado}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: priorityColors.bg }]}>
              <Text style={[styles.badgeText, { color: priorityColors.text }]}>
                Prioridad: {TICKET_PRIORITY_LABELS[ticket.prioridad] || ticket.prioridad}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: theme.colors.background }]}>
              <Text style={[styles.badgeText, { color: theme.colors.textSecondary }]}>
                {TICKET_TYPE_LABELS[ticket.tipo] || ticket.tipo}
              </Text>
            </View>
          </View>

          {ticket.referenciaItem ? (
            <View
              style={[
                styles.refBanner,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <Ionicons name="link-outline" size={16} color={theme.colors.primary} />
              <Text style={[styles.refText, { color: theme.colors.text }]} numberOfLines={1}>
                Referencia: {ticket.referenciaItem}
              </Text>
            </View>
          ) : null}

          {isAdmin && (
            <View
              style={[
                styles.statusBar,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <View style={[styles.pickerBox, { borderColor: theme.colors.border }]}>
                <Picker
                  selectedValue={selectedStatus}
                  onValueChange={(val) => setSelectedStatus(val)}
                  style={[styles.picker, { color: theme.colors.text }]}
                  dropdownIconColor={theme.colors.text}
                >
                  <Picker.Item label="Abierto" value="abierto" />
                  <Picker.Item label="En revisión" value="en_revision" />
                  <Picker.Item label="Espera cliente" value="espera_cliente" />
                  <Picker.Item label="Resuelto" value="resuelto" />
                  <Picker.Item label="Cerrado" value="cerrado" />
                </Picker>
              </View>
              <TouchableOpacity
                style={[
                  styles.saveStatusBtn,
                  {
                    backgroundColor:
                      selectedStatus === ticket.estado ? theme.colors.border : theme.colors.primary,
                  },
                ]}
                disabled={selectedStatus === ticket.estado}
                onPress={handleSaveStatus}
              >
                <Text style={styles.saveStatusText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          )}

          <ScrollView
            style={[
              styles.chatBox,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
          >
            {ticket.mensajes.map((msg) => {
              const isOwn = isAdmin ? msg.autor === 'admin' : msg.autor === 'cliente';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.bubble,
                    isOwn ? styles.bubbleRight : styles.bubbleLeft,
                    {
                      backgroundColor: isOwn ? theme.colors.primary : theme.colors.card,
                      borderColor: isOwn ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.bubbleAuthor,
                      { color: isOwn ? 'rgba(255,255,255,0.88)' : theme.colors.primary },
                    ]}
                  >
                    {msg.autorNombre}
                  </Text>
                  <Text
                    style={[
                      styles.bubbleText,
                      { color: isOwn ? '#FFFFFF' : theme.colors.text },
                    ]}
                  >
                    {msg.texto}
                  </Text>
                  <Text
                    style={[
                      styles.bubbleDate,
                      { color: isOwn ? 'rgba(255,255,255,0.75)' : theme.colors.textSecondary },
                    ]}
                  >
                    {msg.fecha}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          {isClosed ? (
            <View style={[styles.closedNotice, { backgroundColor: theme.colors.background }]}>
              <Ionicons name="lock-closed-outline" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.closedText, { color: theme.colors.textSecondary }]}>
                Este ticket está cerrado y no admite nuevos mensajes.
              </Text>
            </View>
          ) : (
            <View style={[styles.replyRow, { borderTopColor: theme.colors.border }]}>
              <TextInput
                style={[
                  styles.replyInput,
                  {
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text,
                  },
                ]}
                placeholder={isAdmin ? 'Responder al cliente...' : 'Escribe tu mensaje...'}
                placeholderTextColor={theme.colors.textSecondary}
                value={messageText}
                onChangeText={setMessageText}
                multiline
              />
              <TouchableOpacity
                style={[
                  styles.sendBtn,
                  {
                    backgroundColor: messageText.trim() ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                disabled={!messageText.trim()}
                onPress={handleSend}
              >
                <Ionicons name="send" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    marginBottom: 10,
  },
  headerLeft: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
  },
  subText: {
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  refBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  refText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
  },
  pickerBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 44,
  },
  saveStatusBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 8,
  },
  saveStatusText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  chatBox: {
    minHeight: 220,
    maxHeight: 330,
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 10,
  },
  chatContent: {
    padding: 12,
    gap: 10,
  },
  bubble: {
    maxWidth: '85%',
    borderRadius: 14,
    padding: 11,
    borderWidth: 1,
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  bubbleRight: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  bubbleAuthor: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },
  bubbleText: {
    fontSize: 13,
    lineHeight: 19,
  },
  bubbleDate: {
    fontSize: 10,
    marginTop: 5,
    textAlign: 'right',
  },
  closedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 10,
  },
  closedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  replyRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  replyInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    maxHeight: 88,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

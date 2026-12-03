import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';
import InfoRow from './InfoRow';

export default function OrderDetailModal({
  visible,
  order,
  onClose,
  isAdmin = false,
  onApprove,
  onReject,
}) {
  const { theme } = useTheme();
  const { bcvRate } = useStore();

  if (!visible || !order) return null;

  const getStatusStyle = (estado) => {
    if (estado === 'Aprobado') {
      return { bg: theme.colors.successBg, text: theme.colors.success, icon: 'checkmark-circle' };
    }
    if (estado === 'Rechazado') {
      return { bg: theme.colors.dangerBg, text: theme.colors.danger, icon: 'close-circle' };
    }
    return { bg: theme.colors.warningBg, text: theme.colors.warning, icon: 'time' };
  };

  const statusStyle = getStatusStyle(order.estado);
  const totalBs = (order.total * bcvRate).toFixed(2);

  return (
    <Modal animationType="slide" transparent={true} visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.card }]}>
          <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
            <View>
              <Text style={[styles.title, { color: theme.colors.text }]}>
                Detalle {order.codigo}
              </Text>
              <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
                {order.fecha}
              </Text>
            </View>

            <View style={styles.headerRight}>
              <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                <Ionicons name={statusStyle.icon} size={14} color={statusStyle.text} />
                <Text style={[styles.statusText, { color: statusStyle.text }]}>{order.estado}</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.body}>
            <View
              style={[
                styles.sectionBox,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Información General
              </Text>
              <InfoRow label="Cliente" value={order.clienteNombre} />
              <InfoRow label="Cédula" value={order.clienteCedula} />
              <InfoRow label="Sucursal" value={order.sucursal} />
              {order.notas ? <InfoRow label="Nota" value={order.notas} /> : null}
            </View>

            <View
              style={[
                styles.sectionBox,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Productos y Servicios ({order.items.length})
              </Text>
              {order.items.map((item, idx) => (
                <View
                  key={`${item.id}-${idx}`}
                  style={[
                    styles.itemRow,
                    idx < order.items.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}
                >
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, { color: theme.colors.text }]}>
                      {item.nombre}
                    </Text>
                    <Text style={[styles.itemSub, { color: theme.colors.textSecondary }]}>
                      {item.cantidad} x USD {item.precio.toFixed(2)}
                    </Text>
                  </View>
                  <Text style={[styles.itemSubtotal, { color: theme.colors.text }]}>
                    USD {(item.cantidad * item.precio).toFixed(2)}
                  </Text>
                </View>
              ))}

              <View style={[styles.totalBox, { borderTopColor: theme.colors.border }]}>
                <View style={styles.totalRow}>
                  <Text style={[styles.totalLabel, { color: theme.colors.text }]}>Total USD:</Text>
                  <Text style={[styles.totalAmount, { color: theme.colors.primary }]}>
                    USD {order.total.toFixed(2)}
                  </Text>
                </View>
                <Text style={[styles.bsRef, { color: theme.colors.textSecondary }]}>
                  Equivalente ref. BCV: Bs. {totalBs}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.sectionBox,
                { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
              ]}
            >
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
                Soporte de Pago
              </Text>
              <InfoRow label="Método" value={order.metodoPago} />
              <InfoRow label="Referencia" value={order.referencia} />

              <Text style={[styles.receiptLabel, { color: theme.colors.textSecondary }]}>
                Comprobante adjunto:
              </Text>

              {order.comprobanteUri && order.comprobanteUri !== 'simulado' ? (
                <Image source={{ uri: order.comprobanteUri }} style={styles.receiptImage} />
              ) : (
                <View
                  style={[
                    styles.simulatedReceipt,
                    { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
                  ]}
                >
                  <Ionicons name="receipt-outline" size={32} color={theme.colors.primary} />
                  <Text style={[styles.simTitle, { color: theme.colors.text }]}>
                    Comprobante Digital Registrado
                  </Text>
                  <Text style={[styles.simSub, { color: theme.colors.textSecondary }]}>
                    {order.metodoPago} • Ref: #{order.referencia}
                  </Text>
                  <Text style={[styles.simAmount, { color: theme.colors.primary }]}>
                    Monto reportado: USD {order.total.toFixed(2)} (Bs. {totalBs})
                  </Text>
                </View>
              )}

              {order.observacionAdmin ? (
                <View
                  style={[
                    styles.adminNoteBox,
                    { backgroundColor: statusStyle.bg },
                  ]}
                >
                  <Text style={[styles.adminNoteText, { color: statusStyle.text }]}>
                    Observación Admin: {order.observacionAdmin}
                  </Text>
                </View>
              ) : null}
            </View>
          </ScrollView>

          {isAdmin && order.estado === 'Pendiente' ? (
            <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#DC2626' }]}
                onPress={() => onReject && onReject(order)}
              >
                <Ionicons name="close-circle-outline" size={18} color="#FFF" />
                <Text style={styles.actionBtnText}>Rechazar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: '#16A34A' }]}
                onPress={() => onApprove && onApprove(order)}
              >
                <Ionicons name="checkmark-circle-outline" size={18} color="#FFF" />
                <Text style={styles.actionBtnText}>Aprobar Pago</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={[styles.footerSingle, { borderTopColor: theme.colors.border }]}>
              <TouchableOpacity
                style={[styles.closeFooterBtn, { backgroundColor: theme.colors.primary }]}
                onPress={onClose}
              >
                <Text style={styles.actionBtnText}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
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
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    marginBottom: 14,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  closeBtn: {
    padding: 2,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  dateText: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  body: {
    marginBottom: 8,
  },
  sectionBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  itemInfo: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
  },
  itemSub: {
    fontSize: 12,
    marginTop: 2,
  },
  itemSubtotal: {
    fontSize: 13,
    fontWeight: '700',
  },
  totalBox: {
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: '800',
  },
  bsRef: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 2,
  },
  receiptLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 8,
  },
  receiptImage: {
    width: '100%',
    height: 210,
    borderRadius: 12,
    resizeMode: 'cover',
    backgroundColor: '#E2E8F0',
  },
  simulatedReceipt: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  simTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
  simSub: {
    fontSize: 12,
    marginTop: 2,
  },
  simAmount: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 6,
  },
  adminNoteBox: {
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
  },
  adminNoteText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 10,
  },
  footerSingle: {
    paddingTop: 14,
    borderTopWidth: 1,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
    gap: 6,
  },
  closeFooterBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 13,
    borderRadius: 12,
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

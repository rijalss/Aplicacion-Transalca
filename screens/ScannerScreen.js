import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { useStore } from '../context/StoreContext';

export default function ScannerScreen({ navigation }) {
  const { theme } = useTheme();
  const { userData } = useUser();
  const {
    qrCodes,
    qrValidations,
    scanHistory,
    bcvRate,
    processQrScan,
    requestQrValidation,
    respondQrValidation,
  } = useStore();

  const isAdmin = userData.rol === 'admin';

  const [qrInput, setQrInput] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const pendingValidations = qrValidations.filter((v) => v.estado === 'pendiente');

  const handleProcessQr = (overrideRaw = null) => {
    const raw = (overrideRaw ?? qrInput).trim();
    if (!raw) {
      setAlertInfo({
        visible: true,
        title: 'Advertencia',
        message: 'Ingresa o escanea un código QR del sistema para procesarlo.',
        buttons: [{ text: 'Entendido', onPress: hideAlert }],
      });
      return;
    }

    if (overrideRaw) {
      setQrInput(overrideRaw);
    }

    const result = processQrScan(raw, userData);
    setScanResult(result);
    setCameraActive(false);

    if (!result.ok) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: result.message,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const handleCaptureQrFromGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const demoQr = qrCodes[0]?.codigo || 'QR-FACT-1001';
      handleProcessQr(demoQr);
    }
  };

  const handleRequestValidation = (orderId) => {
    const res = requestQrValidation(orderId);
    setAlertInfo({
      visible: true,
      title: res.ok ? 'Éxito' : 'Error',
      message: res.message,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const handleRespondValidation = (validation, decision) => {
    setAlertInfo({
      visible: true,
      title: 'Confirmar',
      message:
        decision === 'aprobar'
          ? `¿Aprobar la solicitud de validación QR para ${validation.ordenCodigo} (${validation.clienteNombre})?`
          : `¿Rechazar la solicitud de validación QR para ${validation.ordenCodigo}?`,
      buttons: [
        { text: 'Cancelar', style: 'cancel', onPress: hideAlert },
        {
          text: decision === 'aprobar' ? 'Aprobar' : 'Rechazar',
          style: decision === 'aprobar' ? 'default' : 'destructive',
          onPress: () => {
            respondQrValidation(validation.id, decision);
            hideAlert();
          },
        },
      ],
    });
  };

  const renderResultCard = () => {
    if (!scanResult || !scanResult.ok) return null;

    const isWarning =
      scanResult.mode === 'factura_restringida' ||
      scanResult.mode === 'factura_invalida' ||
      scanResult.mode === 'qr_sin_utilidad';

    return (
      <Card>
        <View style={styles.resultHeader}>
          <Ionicons
            name={
              scanResult.qrTipo === 'promocion'
                ? 'gift'
                : isWarning
                ? 'alert-circle'
                : 'checkmark-circle'
            }
            size={24}
            color={
              isWarning
                ? theme.colors.warning
                : scanResult.qrTipo === 'promocion'
                ? '#7C3AED'
                : theme.colors.success
            }
          />
          <View style={styles.resultTitleBox}>
            <Text style={[styles.resultTitle, { color: theme.colors.text }]}>
              Resultado del Escaneo
            </Text>
            <Text style={[styles.resultSub, { color: theme.colors.textSecondary }]}>
              {scanResult.qrCodigo} • Modo: {scanResult.mode}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.messageBox,
            {
              backgroundColor: isWarning ? theme.colors.warningBg : theme.colors.successBg,
            },
          ]}
        >
          <Text
            style={[
              styles.messageText,
              { color: isWarning ? theme.colors.warning : theme.colors.success },
            ]}
          >
            {scanResult.message}
          </Text>
        </View>

        {scanResult.promocion && (
          <View style={styles.promoBox}>
            <InfoRow label="Promoción" value={scanResult.promocion.nombre} />
            <InfoRow
              label="Puntos requeridos"
              value={`${scanResult.promocion.puntosRequeridos} pts`}
            />
            <InfoRow label="Recompensa" value={scanResult.promocion.recompensa} />
            <InfoRow label="Vigencia" value={scanResult.promocion.vigencia} />
          </View>
        )}

        {scanResult.order && (
          <View style={styles.orderBlock}>
            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
            <InfoRow label="Factura / Orden" value={scanResult.order.codigo} />
            <InfoRow label="Estado" value={scanResult.order.estado} />
            <InfoRow label="Fecha" value={scanResult.order.fecha} />
            <InfoRow
              label="Cliente"
              value={`${scanResult.order.clienteNombre} (${scanResult.order.clienteCedula})`}
            />
            <InfoRow
              label="Total"
              value={`USD ${scanResult.order.total.toFixed(2)} (Bs. ${(
                scanResult.order.total * bcvRate
              ).toFixed(2)})`}
              valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
            />

            <Text style={[styles.itemsHeading, { color: theme.colors.text }]}>
              Detalle de ítems ({scanResult.order.items.length})
            </Text>
            {scanResult.order.items.map((it, idx) => (
              <View
                key={`${it.id}-${idx}`}
                style={[styles.orderItemRow, { borderBottomColor: theme.colors.border }]}
              >
                <Text style={[styles.orderItemName, { color: theme.colors.text }]} numberOfLines={1}>
                  {it.cantidad}x {it.nombre}
                </Text>
                <Text style={[styles.orderItemPrice, { color: theme.colors.textSecondary }]}>
                  USD {(it.precio * it.cantidad).toFixed(2)}
                </Text>
              </View>
            ))}

            <View style={styles.resultActions}>
              {isAdmin ? (
                <>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: theme.colors.primary }]}
                    onPress={() => navigation.navigate('AdminServiceMechanics')}
                  >
                    <Ionicons name="construct-outline" size={16} color="#FFF" />
                    <Text style={styles.actionBtnText}>Ir a Servicio Mecánico</Text>
                  </TouchableOpacity>
                  {scanResult.order.estado === 'Pendiente' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: '#16A34A' }]}
                      onPress={() =>
                        navigation.navigate('AdminPayments', { initialFilter: 'Pendiente' })
                      }
                    >
                      <Ionicons name="checkmark-done-outline" size={16} color="#FFF" />
                      <Text style={styles.actionBtnText}>Validar Pago</Text>
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <>
                  {scanResult.order.estado === 'Pendiente' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: theme.colors.primary }]}
                      onPress={() => handleRequestValidation(scanResult.order.id)}
                    >
                      <Ionicons name="paper-plane-outline" size={16} color="#FFF" />
                      <Text style={styles.actionBtnText}>Solicitar Validación</Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    style={[
                      styles.actionBtn,
                      {
                        backgroundColor: theme.colors.background,
                        borderWidth: 1,
                        borderColor: theme.colors.border,
                      },
                    ]}
                    onPress={() => navigation.navigate('MyOrders')}
                  >
                    <Ionicons name="receipt-outline" size={16} color={theme.colors.text} />
                    <Text style={[styles.actionBtnText, { color: theme.colors.text }]}>
                      Mis Pedidos
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        )}
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.heroBanner, { backgroundColor: '#7C3AED' }]}>
          <View style={styles.heroLeft}>
            <View style={styles.sessionTag}>
              <Text style={styles.sessionTagText}>
                {isAdmin ? 'SESIÓN EMPLEADO / ADMIN' : 'SESIÓN CLIENTE'}
              </Text>
            </View>
            <Text style={styles.heroTitle}>Escáner de Códigos QR</Text>
            <Text style={styles.heroSub}>
              Valida facturas, aplica promociones o gestiona solicitudes de pago desde cámara o texto.
            </Text>
          </View>
          <Ionicons name="qr-code-outline" size={44} color="rgba(255,255,255,0.9)" />
        </View>

        <Card>
          <Text style={[styles.cardTitle, { color: theme.colors.text }]}>
            Ingresar o Escanear Código QR
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.colors.background,
                  borderColor: theme.colors.border,
                  color: theme.colors.text,
                },
              ]}
              placeholder="Ej: QR-FACT-1001, ORD-1003 o URL ?qr=101"
              placeholderTextColor={theme.colors.textSecondary}
              value={qrInput}
              onChangeText={setQrInput}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={[styles.processBtn, { backgroundColor: theme.colors.primary }]}
              onPress={() => handleProcessQr()}
            >
              <Ionicons name="search" size={18} color="#FFF" />
              <Text style={styles.processBtnText}>Procesar</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cameraControls}>
            <TouchableOpacity
              style={[
                styles.outlineBtn,
                {
                  borderColor: cameraActive ? theme.colors.danger : theme.colors.primary,
                  backgroundColor: theme.colors.background,
                },
              ]}
              onPress={() => setCameraActive((prev) => !prev)}
            >
              <Ionicons
                name={cameraActive ? 'stop-circle-outline' : 'camera-outline'}
                size={18}
                color={cameraActive ? theme.colors.danger : theme.colors.primary}
              />
              <Text
                style={[
                  styles.outlineBtnText,
                  { color: cameraActive ? theme.colors.danger : theme.colors.primary },
                ]}
              >
                {cameraActive ? 'Detener Visor' : 'Iniciar Visor QR'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.outlineBtn,
                { borderColor: theme.colors.border, backgroundColor: theme.colors.background },
              ]}
              onPress={handleCaptureQrFromGallery}
            >
              <Ionicons name="image-outline" size={18} color={theme.colors.text} />
              <Text style={[styles.outlineBtnText, { color: theme.colors.text }]}>
                Desde Imagen
              </Text>
            </TouchableOpacity>
          </View>

          <View
            style={[
              styles.scannerFrame,
              {
                backgroundColor: cameraActive ? '#0F172A' : theme.colors.background,
                borderColor: cameraActive ? theme.colors.primary : theme.colors.border,
              },
            ]}
          >
            <View style={[styles.qrReticle, { borderColor: cameraActive ? '#E67E22' : theme.colors.border }]}>
              <Ionicons
                name="scan-outline"
                size={52}
                color={cameraActive ? '#E67E22' : theme.colors.textSecondary}
              />
            </View>
            <Text
              style={[
                styles.scannerFrameText,
                { color: cameraActive ? '#F8FAFC' : theme.colors.textSecondary },
              ]}
            >
              {cameraActive
                ? 'Visor activo: toca un código QR de prueba abajo para simular la lectura'
                : 'Cámara lista para escanear códigos QR del sistema'}
            </Text>
          </View>

          <Text style={[styles.quickLabel, { color: theme.colors.textSecondary }]}>
            Códigos QR del sistema para prueba rápida:
          </Text>
          <View style={styles.quickChipsWrap}>
            {qrCodes.map((qr) => (
              <TouchableOpacity
                key={qr.id}
                style={[
                  styles.quickChip,
                  { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
                ]}
                onPress={() => handleProcessQr(qr.codigo)}
              >
                <Ionicons name="qr-code" size={14} color={theme.colors.primary} />
                <Text style={[styles.quickChipText, { color: theme.colors.primary }]}>
                  {qr.codigo}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {renderResultCard()}

        {isAdmin && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Solicitudes de Validación QR Pendientes ({pendingValidations.length})
            </Text>
            {pendingValidations.length === 0 ? (
              <Card>
                <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                  No hay solicitudes de validación QR pendientes en este momento.
                </Text>
              </Card>
            ) : (
              pendingValidations.map((req) => (
                <Card key={req.id}>
                  <View style={styles.valHeader}>
                    <Text style={[styles.valCode, { color: theme.colors.text }]}>
                      {req.ordenCodigo} • {req.clienteNombre}
                    </Text>
                    <View style={[styles.valBadge, { backgroundColor: theme.colors.warningBg }]}>
                      <Text style={[styles.valBadgeText, { color: theme.colors.warning }]}>
                        Pendiente
                      </Text>
                    </View>
                  </View>
                  <InfoRow label="Cédula" value={req.clienteCedula} />
                  <InfoRow label="Método" value={req.metodoPago} />
                  <InfoRow label="Total" value={`USD ${req.total.toFixed(2)}`} />
                  <InfoRow label="Fecha" value={req.fecha} />

                  <View style={styles.valActions}>
                    <TouchableOpacity
                      style={[styles.valBtn, { backgroundColor: '#DC2626' }]}
                      onPress={() => handleRespondValidation(req, 'rechazar')}
                    >
                      <Ionicons name="close" size={16} color="#FFF" />
                      <Text style={styles.valBtnText}>Rechazar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.valBtn, { backgroundColor: '#16A34A' }]}
                      onPress={() => handleRespondValidation(req, 'aprobar')}
                    >
                      <Ionicons name="checkmark" size={16} color="#FFF" />
                      <Text style={styles.valBtnText}>Aprobar Pago</Text>
                    </TouchableOpacity>
                  </View>
                </Card>
              ))
            )}
          </>
        )}

        {scanHistory.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              Escaneos Recientes ({scanHistory.length})
            </Text>
            {scanHistory.map((h) => (
              <Card key={h.id}>
                <View style={styles.historyRow}>
                  <View style={[styles.historyIcon, { backgroundColor: theme.colors.primarySoft }]}>
                    <Ionicons name="time-outline" size={18} color={theme.colors.primary} />
                  </View>
                  <View style={styles.historyBody}>
                    <Text style={[styles.historyCode, { color: theme.colors.text }]}>
                      {h.codigo} ({h.tipo})
                    </Text>
                    <Text style={[styles.historyMsg, { color: theme.colors.textSecondary }]}>
                      {h.message}
                    </Text>
                    <Text style={[styles.historyDate, { color: theme.colors.textSecondary }]}>
                      {h.fecha}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </>
        )}
      </ScrollView>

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
  scrollContent: { padding: 16, paddingBottom: 34 },
  heroBanner: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroLeft: { flex: 1, marginRight: 10 },
  sessionTag: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 6,
  },
  sessionTagText: { color: '#FFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  heroTitle: { color: '#FFF', fontSize: 19, fontWeight: '800', marginBottom: 4 },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 12, lineHeight: 17 },
  cardTitle: { fontSize: 15, fontWeight: '800', marginBottom: 10 },
  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  processBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 10,
    gap: 5,
  },
  processBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  cameraControls: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    gap: 6,
  },
  outlineBtnText: { fontSize: 13, fontWeight: '700' },
  scannerFrame: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 14,
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  qrReticle: {
    width: 96,
    height: 96,
    borderRadius: 16,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  scannerFrameText: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
  quickLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8 },
  quickChipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  quickChipText: { fontSize: 12, fontWeight: '700' },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  resultTitleBox: { flex: 1 },
  resultTitle: { fontSize: 15, fontWeight: '800' },
  resultSub: { fontSize: 11, marginTop: 2 },
  messageBox: { borderRadius: 10, padding: 10, marginBottom: 10 },
  messageText: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  promoBox: { marginTop: 4 },
  orderBlock: { marginTop: 2 },
  divider: { height: 1, marginVertical: 10 },
  itemsHeading: { fontSize: 13, fontWeight: '700', marginTop: 6, marginBottom: 6 },
  orderItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  orderItemName: { fontSize: 12, fontWeight: '600', flex: 1, marginRight: 8 },
  orderItemPrice: { fontSize: 12, fontWeight: '700' },
  resultActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  actionBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 6, marginBottom: 10 },
  emptyText: { fontSize: 13, textAlign: 'center', paddingVertical: 8 },
  valHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  valCode: { fontSize: 14, fontWeight: '800', flex: 1, marginRight: 8 },
  valBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  valBadgeText: { fontSize: 11, fontWeight: '700' },
  valActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  valBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 5,
  },
  valBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },
  historyRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyBody: { flex: 1 },
  historyCode: { fontSize: 13, fontWeight: '700' },
  historyMsg: { fontSize: 12, marginTop: 2 },
  historyDate: { fontSize: 11, marginTop: 3 },
});

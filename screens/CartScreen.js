import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Card from '../components/Card';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';
import { useUser } from '../context/UserContext';

export default function CartScreen({ navigation }) {
  const { theme } = useTheme();
  const {
    cart,
    cartTotal,
    bcvRate,
    branches,
    paymentMethods,
    updateCartQuantity,
    removeFromCart,
    createOrder,
  } = useStore();
  const { userData } = useUser();

  const [selectedBranch, setSelectedBranch] = useState(branches[0]?.nombre || '');
  const [selectedMethod, setSelectedMethod] = useState(paymentMethods[0]?.nombre || '');
  const [referencia, setReferencia] = useState('');
  const [notas, setNotas] = useState('');
  const [comprobanteUri, setComprobanteUri] = useState(null);
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const activeMethodObj = paymentMethods.find((m) => m.nombre === selectedMethod);
  const totalBs = (cartTotal * bcvRate).toFixed(2);

  const handleQtyChange = (itemId, delta) => {
    const res = updateCartQuantity(itemId, delta);
    if (!res.ok && res.message) {
      setAlertInfo({
        visible: true,
        title: 'Advertencia',
        message: res.message,
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
    }
  };

  const pickReceiptImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.85,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setComprobanteUri(result.assets[0].uri);
    }
  };

  const handleUseDemoReceipt = () => {
    setComprobanteUri('simulado');
    if (!referencia.trim()) {
      setReferencia(String(Math.floor(10000000 + Math.random() * 89999999)));
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    if (!selectedBranch) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Selecciona la sucursal de retiro o atención.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (!selectedMethod) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Selecciona un método de pago.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (!referencia.trim() || referencia.trim().length < 4) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Ingresa el número de referencia o confirmación del pago (mínimo 4 caracteres).',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    if (!comprobanteUri) {
      setAlertInfo({
        visible: true,
        title: 'Error',
        message: 'Adjunta la imagen de tu comprobante de pago antes de finalizar la compra.',
        buttons: [{ text: 'OK', onPress: hideAlert }],
      });
      return;
    }

    const newOrder = createOrder({
      user: userData,
      sucursal: selectedBranch,
      metodoPago: selectedMethod,
      referencia,
      comprobanteUri,
      notas,
    });

    setReferencia('');
    setNotas('');
    setComprobanteUri(null);

    setAlertInfo({
      visible: true,
      title: 'Compra Registrada',
      message: `Tu orden ${newOrder.codigo} por USD ${newOrder.total.toFixed(
        2
      )} fue registrada con estado Pendiente.\n\nEl administrador validará tu comprobante en breve.`,
      buttons: [
        {
          text: 'Ver Mis Pedidos',
          onPress: () => {
            hideAlert();
            navigation.replace('MyOrders');
          },
        },
      ],
    });
  };

  if (cart.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.emptyIconCircle, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons name="cart-outline" size={54} color={theme.colors.primary} />
        </View>
        <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>Tu carrito está vacío</Text>
        <Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
          Explora el catálogo de Transalca Group y agrega cauchos, repuestos o servicios.
        </Text>
        <TouchableOpacity
          style={[styles.goCatalogBtn, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('Catalog')}
        >
          <Ionicons name="grid-outline" size={18} color="#FFF" />
          <Text style={styles.goCatalogText}>Ir al Catálogo</Text>
        </TouchableOpacity>

        <CustomAlert
          visible={alertInfo.visible}
          title={alertInfo.title}
          message={alertInfo.message}
          buttons={alertInfo.buttons}
        />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { color: theme.colors.text }]}>
          Productos y Servicios ({cart.length})
        </Text>

        {cart.map((item) => (
          <Card key={item.id}>
            <View style={styles.itemTopRow}>
              <View style={styles.itemTitleBox}>
                <Text style={[styles.itemName, { color: theme.colors.text }]}>{item.nombre}</Text>
                <Text style={[styles.itemCode, { color: theme.colors.textSecondary }]}>
                  {item.codigo} • USD {item.precio.toFixed(2)} c/u
                </Text>
              </View>
              <TouchableOpacity onPress={() => removeFromCart(item.id)} style={styles.trashBtn}>
                <Ionicons name="trash-outline" size={20} color="#DC2626" />
              </TouchableOpacity>
            </View>

            <View style={styles.itemBottomRow}>
              <View style={styles.qtyControls}>
                <TouchableOpacity
                  style={[styles.qtyBtn, { borderColor: theme.colors.border }]}
                  onPress={() => handleQtyChange(item.id, -1)}
                >
                  <Ionicons name="remove" size={18} color={theme.colors.text} />
                </TouchableOpacity>
                <Text style={[styles.qtyValue, { color: theme.colors.text }]}>{item.cantidad}</Text>
                <TouchableOpacity
                  style={[styles.qtyBtn, { borderColor: theme.colors.border }]}
                  onPress={() => handleQtyChange(item.id, 1)}
                >
                  <Ionicons name="add" size={18} color={theme.colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={[styles.subtotalText, { color: theme.colors.primary }]}>
                USD {(item.precio * item.cantidad).toFixed(2)}
              </Text>
            </View>
          </Card>
        ))}

        <Text style={[styles.sectionHeader, { color: theme.colors.text, marginTop: 8 }]}>
          Datos de Pago y Entrega
        </Text>

        <Card>
          <Text style={[styles.label, { color: theme.colors.text }]}>Sucursal de Atención</Text>
          <View
            style={[
              styles.pickerBox,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Picker
              selectedValue={selectedBranch}
              onValueChange={(val) => setSelectedBranch(val)}
              style={[styles.picker, { color: theme.colors.text }]}
              dropdownIconColor={theme.colors.text}
            >
              {branches.map((b) => (
                <Picker.Item key={b.id} label={b.nombre} value={b.nombre} />
              ))}
            </Picker>
          </View>

          <Text style={[styles.label, { color: theme.colors.text }]}>Método de Pago</Text>
          <View
            style={[
              styles.pickerBox,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Picker
              selectedValue={selectedMethod}
              onValueChange={(val) => setSelectedMethod(val)}
              style={[styles.picker, { color: theme.colors.text }]}
              dropdownIconColor={theme.colors.text}
            >
              {paymentMethods.map((m) => (
                <Picker.Item key={m.id} label={`${m.nombre} (${m.moneda})`} value={m.nombre} />
              ))}
            </Picker>
          </View>

          {activeMethodObj && (
            <View
              style={[
                styles.paymentDetailsBox,
                { backgroundColor: theme.colors.primarySoft, borderColor: theme.colors.primary },
              ]}
            >
              <Text style={[styles.paymentDetailsTitle, { color: theme.colors.primary }]}>
                Datos para realizar el pago ({activeMethodObj.nombre}):
              </Text>
              <Text style={[styles.paymentDetailsText, { color: theme.colors.text }]}>
                {activeMethodObj.datos}
              </Text>
            </View>
          )}

          <Text style={[styles.label, { color: theme.colors.text }]}>
            Número de Referencia / Confirmación
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.background,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              },
            ]}
            placeholder="Ej: 84920155 o código Zelle/Binance"
            placeholderTextColor={theme.colors.textSecondary}
            value={referencia}
            onChangeText={setReferencia}
          />

          <Text style={[styles.label, { color: theme.colors.text }]}>Comprobante de Pago</Text>
          <TouchableOpacity
            style={[
              styles.uploadBtn,
              {
                backgroundColor: theme.colors.background,
                borderColor: comprobanteUri ? theme.colors.success : theme.colors.border,
              },
            ]}
            onPress={pickReceiptImage}
          >
            <Ionicons
              name={comprobanteUri ? 'checkmark-circle' : 'cloud-upload-outline'}
              size={24}
              color={comprobanteUri ? theme.colors.success : theme.colors.primary}
            />
            <Text style={[styles.uploadBtnText, { color: theme.colors.text }]}>
              {comprobanteUri
                ? 'Comprobante adjuntado (Toca para cambiar)'
                : 'Seleccionar captura de galería'}
            </Text>
          </TouchableOpacity>

          {!comprobanteUri && (
            <TouchableOpacity style={styles.demoReceiptLink} onPress={handleUseDemoReceipt}>
              <Text style={[styles.demoReceiptText, { color: theme.colors.primary }]}>
                ¿Probando en emulador sin fotos? Adjuntar comprobante de prueba
              </Text>
            </TouchableOpacity>
          )}

          {comprobanteUri && comprobanteUri !== 'simulado' && (
            <Image source={{ uri: comprobanteUri }} style={styles.previewImage} />
          )}

          {comprobanteUri === 'simulado' && (
            <View
              style={[
                styles.simBadge,
                { backgroundColor: theme.colors.successBg },
              ]}
            >
              <Ionicons name="receipt-outline" size={18} color={theme.colors.success} />
              <Text style={[styles.simBadgeText, { color: theme.colors.success }]}>
                Comprobante digital de demostración listo para enviar
              </Text>
            </View>
          )}

          <Text style={[styles.label, { color: theme.colors.text, marginTop: 12 }]}>
            Nota adicional (Opcional)
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: theme.colors.background,
                borderColor: theme.colors.border,
                color: theme.colors.text,
              },
            ]}
            placeholder="Ej: Retiro hoy a las 3:00 PM"
            placeholderTextColor={theme.colors.textSecondary}
            value={notas}
            onChangeText={setNotas}
          />
        </Card>

        <Card>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Subtotal ({cart.reduce((a, b) => a + b.cantidad, 0)} ítems):
            </Text>
            <Text style={[styles.summaryVal, { color: theme.colors.text }]}>
              USD {cartTotal.toFixed(2)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>
              Equivalente BCV (Bs. {bcvRate.toFixed(2)}):
            </Text>
            <Text style={[styles.summaryVal, { color: theme.colors.text }]}>Bs. {totalBs}</Text>
          </View>

          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: theme.colors.text }]}>Total a Pagar:</Text>
            <Text style={[styles.totalValue, { color: theme.colors.primary }]}>
              USD {cartTotal.toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.checkoutBtn, { backgroundColor: '#16A34A' }]}
            onPress={handleCheckout}
          >
            <Ionicons name="bag-check-outline" size={20} color="#FFF" />
            <Text style={styles.checkoutBtnText}>Finalizar Compra</Text>
          </TouchableOpacity>
        </Card>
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
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  emptyIconCircle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  goCatalogBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
    gap: 8,
  },
  goCatalogText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 10,
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTitleBox: {
    flex: 1,
    marginRight: 10,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
  },
  itemCode: {
    fontSize: 12,
    marginTop: 2,
  },
  trashBtn: {
    padding: 4,
  },
  itemBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyValue: {
    fontSize: 15,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  subtotalText: {
    fontSize: 16,
    fontWeight: '800',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 6,
  },
  pickerBox: {
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 10,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  paymentDetailsBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
  },
  paymentDetailsTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  paymentDetailsText: {
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 10,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 14,
    gap: 8,
  },
  uploadBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  demoReceiptLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  demoReceiptText: {
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  previewImage: {
    width: '100%',
    height: 170,
    borderRadius: 10,
    marginTop: 10,
    resizeMode: 'cover',
  },
  simBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginTop: 8,
    gap: 8,
  },
  simBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 13,
  },
  summaryVal: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    marginTop: 14,
    gap: 8,
  },
  checkoutBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
});

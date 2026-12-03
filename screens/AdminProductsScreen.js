import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import AddItemModal from '../components/AddItemModal';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

export default function AdminProductsScreen() {
  const { theme } = useTheme();
  const { catalog, categories, branches, addCatalogItem } = useStore();

  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const filteredData = catalog.filter(
    (item) =>
      item.nombre.toLowerCase().includes(searchText.toLowerCase()) ||
      item.codigo.toLowerCase().includes(searchText.toLowerCase()) ||
      item.categoria.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSubmit = (data) => {
    const created = addCatalogItem(data);
    setModalVisible(false);
    setAlertInfo({
      visible: true,
      title: 'Éxito',
      message: `${created.nombre} fue registrado y ya está disponible en el catálogo del cliente.`,
      buttons: [{ text: 'OK', onPress: hideAlert }],
    });
  };

  const renderItem = ({ item }) => (
    <Card
      onPress={() =>
        setAlertInfo({
          visible: true,
          title: item.nombre,
          message: `Código: ${item.codigo}\nCategoría: ${item.categoria}\nMarca: ${item.marca}\nSucursal: ${item.sucursal}\nPrecio: USD ${item.precio.toFixed(
            2
          )}`,
          buttons: [{ text: 'Cerrar', onPress: hideAlert }],
        })
      }
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
          <Ionicons
            name={item.tipo === 'Servicio' ? 'construct-outline' : 'cube-outline'}
            size={22}
            color={theme.colors.primary}
          />
        </View>
        <View style={styles.headerText}>
          <Text style={[styles.nombre, { color: theme.colors.text }]}>{item.nombre}</Text>
          <Text style={[styles.codigo, { color: theme.colors.textSecondary }]}>
            {item.codigo} • {item.categoria}
          </Text>
        </View>
        <View style={[styles.badge, { backgroundColor: theme.colors.successBg }]}>
          <Text style={[styles.badgeText, { color: theme.colors.success }]}>
            {item.tipo === 'Servicio' ? 'Servicio' : `Stock: ${item.stock}`}
          </Text>
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

      <InfoRow label="Sucursal" value={item.sucursal} />
      <InfoRow
        label="Precio Venta"
        value={`USD ${item.precio.toFixed(2)}`}
        valueStyle={{ color: theme.colors.primary, fontWeight: '800' }}
      />
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border },
        ]}
      >
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar producto o servicio..."
        />
      </View>

      <FlatList
        data={filteredData}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={26} color="#FFFFFF" />
      </TouchableOpacity>

      <AddItemModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
        title="Registrar en Catálogo"
        fields={[
          {
            name: 'nombre',
            label: 'Nombre del Producto o Servicio',
            placeholder: 'Ej: Caucho Hankook 195/65 R15',
            required: true,
          },
          {
            name: 'codigo',
            label: 'Código',
            placeholder: 'Ej: CAU-1956515',
            required: true,
          },
          {
            name: 'categoria',
            label: 'Categoría',
            type: 'select',
            options: categories,
            required: true,
          },
          {
            name: 'sucursal',
            label: 'Sucursal',
            type: 'select',
            options: branches.map((b) => b.nombre),
            required: true,
          },
          {
            name: 'precio',
            label: 'Precio (USD)',
            placeholder: 'Ej: 78.50',
            keyboardType: 'numeric',
            regex: '^[0-9]+(\\.[0-9]{1,2})?$',
            errorMsg: 'Ingrese un monto numérico válido (Ej: 78.50).',
            required: true,
          },
          {
            name: 'stock',
            label: 'Stock Disponible',
            placeholder: 'Ej: 15',
            keyboardType: 'numeric',
            regex: '^[0-9]+$',
            errorMsg: 'El stock debe ser un número entero.',
            required: true,
          },
        ]}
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
  container: {
    flex: 1,
  },
  searchContainer: {
    padding: 14,
    borderBottomWidth: 1,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 90,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
    marginRight: 8,
  },
  nombre: {
    fontSize: 15,
    fontWeight: '700',
  },
  codigo: {
    fontSize: 12,
    marginTop: 2,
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
  divider: {
    height: 1,
    marginVertical: 10,
  },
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
  },
});

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import SearchBar from '../components/SearchBar';
import Card from '../components/Card';
import InfoRow from '../components/InfoRow';
import CustomAlert from '../components/CustomAlert';
import { useTheme } from '../context/ThemeContext';
import { useStore } from '../context/StoreContext';

export default function CatalogScreen({ navigation }) {
  const { theme } = useTheme();
  const { catalog, categories, branches, addToCart, cartCount, cartTotal, bcvRate } = useStore();

  const [searchText, setSearchText] = useState('');
  const [selectedTab, setSelectedTab] = useState('Todos'); 
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [alertInfo, setAlertInfo] = useState({
    visible: false,
    title: '',
    message: '',
    buttons: [],
  });

  const hideAlert = () => setAlertInfo({ visible: false, title: '', message: '', buttons: [] });

  const filteredCatalog = catalog.filter((item) => {
    if (item.estado !== 'Activo') return false;
    const matchesSearch =
      item.nombre.toLowerCase().includes(searchText.toLowerCase()) ||
      item.codigo.toLowerCase().includes(searchText.toLowerCase()) ||
      item.categoria.toLowerCase().includes(searchText.toLowerCase());

    const matchesTab = selectedTab === 'Todos' || item.tipo === selectedTab;
    const matchesCategory = !selectedCategory || item.categoria === selectedCategory;
    const matchesBranch =
      !selectedBranch ||
      item.sucursal === selectedBranch ||
      (Array.isArray(item.sucursales) && item.sucursales.includes(selectedBranch));

    return matchesSearch && matchesTab && matchesCategory && matchesBranch;
  });

  const handleAddToCart = (item) => {
    const result = addToCart(item, 1);
    setAlertInfo({
      visible: true,
      title: result.ok ? 'Éxito' : 'Advertencia',
      message: result.message,
      buttons: result.ok
        ? [
            { text: 'Seguir viendo', style: 'cancel', onPress: hideAlert },
            {
              text: 'Ir al Carrito',
              onPress: () => {
                hideAlert();
                navigation.navigate('Cart');
              },
            },
          ]
        : [{ text: 'Entendido', onPress: hideAlert }],
    });
  };

  const getCategoryIcon = (categoria) => {
    if (categoria === 'Cauchos') return 'disc-outline';
    if (categoria === 'Lubricantes') return 'water-outline';
    if (categoria === 'Baterías') return 'flash-outline';
    if (categoria === 'Servicios') return 'construct-outline';
    return 'cube-outline';
  };

  const renderItem = ({ item }) => {
    const outOfStock = item.tipo === 'Producto' && item.stock <= 0;
    const precioBs = (item.precio * bcvRate).toFixed(2);

    return (
      <Card
        onPress={() =>
          setAlertInfo({
            visible: true,
            title: item.nombre,
            message: `${item.descripcion}\n\nCódigo: ${item.codigo}\nMarca: ${item.marca}\nSucursal: ${item.sucursal}\nPrecio: USD ${item.precio.toFixed(
              2
            )} (Bs. ${precioBs})`,
            buttons: [{ text: 'Cerrar', onPress: hideAlert }],
          })
        }
      >
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: theme.colors.primarySoft }]}>
            <Ionicons
              name={getCategoryIcon(item.categoria)}
              size={24}
              color={theme.colors.primary}
            />
          </View>
          <View style={styles.headerInfo}>
            <Text style={[styles.itemName, { color: theme.colors.text }]}>{item.nombre}</Text>
            <Text style={[styles.itemCode, { color: theme.colors.textSecondary }]}>
              {item.codigo} • {item.categoria}
            </Text>
          </View>
          <View
            style={[
              styles.stockBadge,
              {
                backgroundColor: outOfStock ? theme.colors.dangerBg : theme.colors.successBg,
              },
            ]}
          >
            <Text
              style={[
                styles.stockBadgeText,
                { color: outOfStock ? theme.colors.danger : theme.colors.success },
              ]}
            >
              {item.tipo === 'Servicio'
                ? 'Disponible'
                : outOfStock
                ? 'Agotado'
                : `Stock: ${item.stock}`}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        <InfoRow label="Sucursal" value={item.sucursal} />
        <InfoRow label="Ref. Bs (BCV)" value={`Bs. ${precioBs}`} />

        <View style={styles.cardFooter}>
          <View>
            <Text style={[styles.priceLabel, { color: theme.colors.textSecondary }]}>Precio</Text>
            <Text style={[styles.priceValue, { color: theme.colors.primary }]}>
              USD {item.precio.toFixed(2)}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.addButton,
              {
                backgroundColor: outOfStock ? theme.colors.border : theme.colors.primary,
              },
            ]}
            disabled={outOfStock}
            onPress={() => handleAddToCart(item)}
          >
            <Ionicons name="cart-outline" size={18} color="#FFFFFF" />
            <Text style={styles.addButtonText}>{outOfStock ? 'Sin Stock' : 'Agregar'}</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View
        style={[
          styles.filterSection,
          { backgroundColor: theme.colors.card, borderBottomColor: theme.colors.border },
        ]}
      >
        <SearchBar
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Buscar por medida (205/55), código o nombre..."
        />

        <View style={styles.tabsRow}>
          {['Todos', 'Producto', 'Servicio'].map((tab) => {
            const active = selectedTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? theme.colors.primary : theme.colors.background,
                    borderColor: active ? theme.colors.primary : theme.colors.border,
                  },
                ]}
                onPress={() => setSelectedTab(tab)}
              >
                <Text
                  style={[
                    styles.tabChipText,
                    { color: active ? '#FFFFFF' : theme.colors.textSecondary },
                  ]}
                >
                  {tab === 'Producto' ? 'Productos' : tab === 'Servicio' ? 'Servicios' : 'Todos'}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.pickersRow}>
          <View
            style={[
              styles.pickerWrapper,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Picker
              selectedValue={selectedCategory}
              onValueChange={(val) => setSelectedCategory(val)}
              style={[styles.picker, { color: theme.colors.text }]}
              dropdownIconColor={theme.colors.text}
            >
              <Picker.Item label="Todas las categorías" value="" />
              {categories.map((cat) => (
                <Picker.Item key={cat} label={cat} value={cat} />
              ))}
            </Picker>
          </View>

          <View
            style={[
              styles.pickerWrapper,
              { backgroundColor: theme.colors.background, borderColor: theme.colors.border },
            ]}
          >
            <Picker
              selectedValue={selectedBranch}
              onValueChange={(val) => setSelectedBranch(val)}
              style={[styles.picker, { color: theme.colors.text }]}
              dropdownIconColor={theme.colors.text}
            >
              <Picker.Item label="Todas las sucursales" value="" />
              {branches.map((b) => (
                <Picker.Item key={b.id} label={b.nombre} value={b.nombre} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      <FlatList
        data={filteredCatalog}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={[
          styles.listContent,
          cartCount > 0 && { paddingBottom: 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search-outline" size={48} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No se encontraron productos con esos filtros
            </Text>
          </View>
        }
      />

      {cartCount > 0 && (
        <TouchableOpacity
          style={[styles.cartBar, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('Cart')}
          activeOpacity={0.9}
        >
          <View style={styles.cartBarLeft}>
            <View style={styles.cartBadge}>
              <Text style={[styles.cartBadgeText, { color: theme.colors.primary }]}>
                {cartCount}
              </Text>
            </View>
            <Text style={styles.cartBarText}>Ver Mi Carrito</Text>
          </View>
          <Text style={styles.cartBarTotal}>USD {cartTotal.toFixed(2)} →</Text>
        </TouchableOpacity>
      )}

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
  filterSection: {
    padding: 14,
    borderBottomWidth: 1,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  tabChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pickersRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  pickerWrapper: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  picker: {
    height: 46,
  },
  listContent: {
    padding: 16,
    paddingBottom: 30,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  itemCode: {
    fontSize: 12,
    marginTop: 3,
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stockBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  priceLabel: {
    fontSize: 11,
  },
  priceValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 50,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 15,
  },
  cartBar: {
    position: 'absolute',
    bottom: 18,
    left: 16,
    right: 16,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
  },
  cartBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cartBadge: {
    backgroundColor: '#FFFFFF',
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    fontWeight: '800',
    fontSize: 13,
  },
  cartBarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cartBarTotal: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});

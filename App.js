import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { UserProvider } from './context/UserContext';
import { StoreProvider } from './context/StoreContext';

import LoginScreen from './screens/LoginScreen';
import RecoverPasswordScreen from './screens/RecoverPasswordScreen';
import ClientHomeScreen from './screens/ClientHomeScreen';
import CatalogScreen from './screens/CatalogScreen';
import CartScreen from './screens/CartScreen';
import MyOrdersScreen from './screens/MyOrdersScreen';
import AdminDashboardScreen from './screens/AdminDashboardScreen';
import AdminPaymentsScreen from './screens/AdminPaymentsScreen';
import AdminProductsScreen from './screens/AdminProductsScreen';
import AdminServicesScreen from './screens/AdminServicesScreen';
import AdminMechanicsScreen from './screens/AdminMechanicsScreen';
import AdminServiceMechanicsScreen from './screens/AdminServiceMechanicsScreen';
import AdminTicketsScreen from './screens/AdminTicketsScreen';
import AdminClientsScreen from './screens/AdminClientsScreen';
import AdminCompaniesScreen from './screens/AdminCompaniesScreen';
import ClientHelpScreen from './screens/ClientHelpScreen';
import ScannerScreen from './screens/ScannerScreen';
import ProfileScreen from './screens/ProfileScreen';
import EditProfileScreen from './screens/EditProfileScreen';

const Stack = createNativeStackNavigator();

function AppContent() {
  const { theme, isDarkMode } = useTheme();

  const navigationTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.card,
      text: theme.colors.text,
      border: theme.colors.border,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          headerStyle: {
            backgroundColor: theme.colors.card,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="RecoverPassword" component={RecoverPasswordScreen} />

        <Stack.Screen
          name="ClientHome"
          component={ClientHomeScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="Catalog"
          component={CatalogScreen}
          options={{
            headerShown: true,
            headerTitle: 'Catálogo Transalca',
          }}
        />
        <Stack.Screen
          name="Cart"
          component={CartScreen}
          options={{
            headerShown: true,
            headerTitle: 'Mi Carrito y Pago',
          }}
        />
        <Stack.Screen
          name="MyOrders"
          component={MyOrdersScreen}
          options={{
            headerShown: true,
            headerTitle: 'Mis Pedidos',
          }}
        />
        <Stack.Screen
          name="ClientHelp"
          component={ClientHelpScreen}
          options={{
            headerShown: true,
            headerTitle: 'Ayuda y Soporte',
          }}
        />

        <Stack.Screen
          name="AdminDashboard"
          component={AdminDashboardScreen}
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="AdminPayments"
          component={AdminPaymentsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Validar Pagos y Órdenes',
          }}
        />
        <Stack.Screen
          name="AdminProducts"
          component={AdminProductsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Catálogo y Stock',
          }}
        />
        <Stack.Screen
          name="AdminServices"
          component={AdminServicesScreen}
          options={{
            headerShown: true,
            headerTitle: 'Gestión de Servicios',
          }}
        />
        <Stack.Screen
          name="AdminMechanics"
          component={AdminMechanicsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Gestión de Mecánicos',
          }}
        />
        <Stack.Screen
          name="AdminServiceMechanics"
          component={AdminServiceMechanicsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Servicio Mecánico',
          }}
        />
        <Stack.Screen
          name="AdminTickets"
          component={AdminTicketsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Tickets de Soporte',
          }}
        />
        <Stack.Screen
          name="AdminClients"
          component={AdminClientsScreen}
          options={{
            headerShown: true,
            headerTitle: 'Gestión de Clientes',
          }}
        />
        <Stack.Screen
          name="AdminCompanies"
          component={AdminCompaniesScreen}
          options={{
            headerShown: true,
            headerTitle: 'Gestión de Empresas',
          }}
        />

        <Stack.Screen
          name="Scanner"
          component={ScannerScreen}
          options={{
            headerShown: true,
            headerTitle: 'Escáner QR',
          }}
        />

        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            headerShown: true,
            headerTitle: 'Mi Perfil',
          }}
        />
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{
            headerShown: true,
            headerTitle: 'Editar Perfil',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <StoreProvider>
          <AppContent />
        </StoreProvider>
      </UserProvider>
    </ThemeProvider>
  );
}

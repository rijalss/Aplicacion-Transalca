import React, { createContext, useState, useContext } from 'react';

const UserContext = createContext();

export const DEMO_USERS = {
  cliente: {
    id: 101,
    usuario: 'cliente_demo',
    nombre: 'Carlos',
    apellido: 'Mendoza',
    email: 'carlos.mendoza@correo.com',
    telefono: '0414-5289104',
    cedula: 'V-18.452.910',
    direccion: 'Av. Venezuela con Calle 26, Barquisimeto',
    rol: 'cliente',
    image: null,
  },
  admin: {
    id: 1,
    usuario: 'admin_transalca',
    nombre: 'Laura',
    apellido: 'Alvarado',
    email: 'admin@transalca.com',
    telefono: '0412-8901234',
    cedula: 'V-14.220.511',
    direccion: 'Sede Principal Zona Industrial I, Barquisimeto',
    rol: 'admin',
    image: null,
  },
};

export const UserProvider = ({ children }) => {
  const [userData, setUserData] = useState(DEMO_USERS.cliente);

  const loginUser = (role = 'cliente', customUsername = '') => {
    const baseUser = role === 'admin' ? DEMO_USERS.admin : DEMO_USERS.cliente;
    setUserData({
      ...baseUser,
      usuario: customUsername ? customUsername.trim() : baseUser.usuario,
    });
  };

  const updateUser = (newData) => {
    setUserData((prev) => ({ ...prev, ...newData }));
  };

  return (
    <UserContext.Provider value={{ userData, loginUser, updateUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => useContext(UserContext);

import React, { createContext, useState, useContext } from 'react';
import {
  catalogoInicial,
  sucursales,
  categorias,
  metodosPago,
  pedidosIniciales,
  TASA_BCV,
  clientesIniciales,
  empresasIniciales,
  mecanicosIniciales,
  serviciosMecanicosIniciales,
  ticketsIniciales,
  codigosQrIniciales,
  solicitudesValidacionQrIniciales,
} from '../data/mockData';

const StoreContext = createContext();

const formatNow = () => {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
};

export const StoreProvider = ({ children }) => {
  const [catalog, setCatalog] = useState(catalogoInicial);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState(pedidosIniciales);

  const [clients, setClients] = useState(clientesIniciales);
  const [companies, setCompanies] = useState(empresasIniciales);
  const [mechanics, setMechanics] = useState(mecanicosIniciales);
  const [serviceMechanics, setServiceMechanics] = useState(serviciosMecanicosIniciales);
  const [tickets, setTickets] = useState(ticketsIniciales);
  const [qrCodes] = useState(codigosQrIniciales);
  const [qrValidations, setQrValidations] = useState(solicitudesValidacionQrIniciales);
  const [scanHistory, setScanHistory] = useState([]);

  const addToCart = (product, qty = 1) => {
    const currentItem = catalog.find((p) => p.id === product.id);
    if (!currentItem) {
      return { ok: false, message: 'El producto no se encuentra disponible.' };
    }

    const existingInCart = cart.find((c) => c.id === product.id);
    const currentQty = existingInCart ? existingInCart.cantidad : 0;
    const nextQty = currentQty + qty;

    if (currentItem.tipo === 'Producto' && nextQty > currentItem.stock) {
      return {
        ok: false,
        message: `Solo hay ${currentItem.stock} unidades disponibles de este producto.`,
      };
    }

    if (existingInCart) {
      setCart((prev) =>
        prev.map((c) => (c.id === product.id ? { ...c, cantidad: nextQty } : c))
      );
    } else {
      setCart((prev) => [
        ...prev,
        {
          id: currentItem.id,
          codigo: currentItem.codigo,
          nombre: currentItem.nombre,
          precio: currentItem.precio,
          tipo: currentItem.tipo,
          categoria: currentItem.categoria,
          sucursal: currentItem.sucursal,
          cantidad: qty,
        },
      ]);
    }

    return { ok: true, message: `${currentItem.nombre} se agregó al carrito.` };
  };

  const updateCartQuantity = (itemId, delta) => {
    const cartItem = cart.find((c) => c.id === itemId);
    if (!cartItem) return { ok: false };

    const nextQty = cartItem.cantidad + delta;
    if (nextQty <= 0) {
      removeFromCart(itemId);
      return { ok: true };
    }

    const catalogItem = catalog.find((p) => p.id === itemId);
    if (catalogItem && catalogItem.tipo === 'Producto' && nextQty > catalogItem.stock) {
      return {
        ok: false,
        message: `Stock máximo disponible: ${catalogItem.stock} unidades.`,
      };
    }

    setCart((prev) =>
      prev.map((c) => (c.id === itemId ? { ...c, cantidad: nextQty } : c))
    );
    return { ok: true };
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((c) => c.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.cantidad, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

  const createOrder = ({ user, sucursal, metodoPago, referencia, comprobanteUri, notas }) => {
    const nextId = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1001;

    const newOrder = {
      id: nextId,
      codigo: `ORD-${nextId}`,
      clienteId: user.id,
      clienteNombre: `${user.nombre} ${user.apellido}`,
      clienteCedula: user.cedula,
      sucursal,
      metodoPago,
      referencia: referencia.trim(),
      total: Number(cartTotal.toFixed(2)),
      estado: 'Pendiente',
      fecha: formatNow(),
      comprobanteUri,
      notas: notas ? notas.trim() : '',
      observacionAdmin: '',
      items: cart.map((c) => ({ ...c })),
    };

    setCatalog((prevCatalog) =>
      prevCatalog.map((prod) => {
        const bought = cart.find((c) => c.id === prod.id);
        if (bought && prod.tipo === 'Producto') {
          return { ...prod, stock: Math.max(0, prod.stock - bought.cantidad) };
        }
        return prod;
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const approveOrder = (orderId, observacion = 'Pago validado y aprobado por administración.') => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, estado: 'Aprobado', observacionAdmin: observacion }
          : order
      )
    );
  };

  const rejectOrder = (
    orderId,
    observacion = 'Comprobante o referencia bancaria no pudo ser verificada.'
  ) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (targetOrder && targetOrder.estado !== 'Rechazado') {
      setCatalog((prevCatalog) =>
        prevCatalog.map((prod) => {
          const itemInOrder = targetOrder.items.find((i) => i.id === prod.id);
          if (itemInOrder && prod.tipo === 'Producto') {
            return { ...prod, stock: prod.stock + itemInOrder.cantidad };
          }
          return prod;
        })
      );
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, estado: 'Rechazado', observacionAdmin: observacion }
          : order
      )
    );
  };

  const addCatalogItem = (data) => {
    const nextId = catalog.length > 0 ? Math.max(...catalog.map((c) => c.id)) + 1 : 1;
    const isService = data.categoria === 'Servicios';
    const branchName = data.sucursal || sucursales[0].nombre;
    const newItem = {
      id: nextId,
      codigo: data.codigo.trim().toUpperCase(),
      nombre: data.nombre.trim(),
      categoria: data.categoria || 'Cauchos',
      tipo: isService ? 'Servicio' : 'Producto',
      tipoServicio: isService ? data.tipoServicio || 'general' : undefined,
      duracionEstimada: isService ? parseInt(data.duracionEstimada, 10) || 60 : undefined,
      marca: data.marca ? data.marca.trim() : isService ? 'Transalca Service' : 'Genérico',
      precio: parseFloat(data.precio) || 0,
      stock: isService ? 99 : parseInt(data.stock, 10) || 0,
      sucursal: branchName,
      sucursales: isService ? [branchName] : undefined,
      descripcion: data.descripcion || 'Producto disponible en catálogo Transalca.',
      estado: 'Activo',
    };
    setCatalog((prev) => [newItem, ...prev]);
    return newItem;
  };

  const addService = (data) => {
    const nextId = catalog.length > 0 ? Math.max(...catalog.map((c) => c.id)) + 1 : 1;
    const selectedBranches =
      Array.isArray(data.sucursales) && data.sucursales.length > 0
        ? data.sucursales
        : [data.sucursal || sucursales[0].nombre];
    const generatedCode =
      (data.codigo || '').trim().toUpperCase() || `SRV-${String(nextId).padStart(3, '0')}`;

    const newService = {
      id: nextId,
      codigo: generatedCode,
      nombre: data.nombre.trim(),
      categoria: 'Servicios',
      tipo: 'Servicio',
      tipoServicio: data.tipoServicio || 'general',
      duracionEstimada: parseInt(data.duracionEstimada, 10) || 60,
      marca: 'Transalca Service',
      precio: parseFloat(data.precio) || 0,
      stock: 99,
      sucursal: selectedBranches[0],
      sucursales: selectedBranches,
      descripcion: (data.descripcion || '').trim() || 'Servicio automotriz especializado Transalca.',
      estado: 'Activo',
    };
    setCatalog((prev) => [newService, ...prev]);
    return newService;
  };

  const updateService = (serviceId, data) => {
    setCatalog((prev) =>
      prev.map((item) => {
        if (item.id !== serviceId) return item;
        const selectedBranches =
          Array.isArray(data.sucursales) && data.sucursales.length > 0
            ? data.sucursales
            : item.sucursales || [item.sucursal];
        return {
          ...item,
          codigo: data.codigo ? data.codigo.trim().toUpperCase() : item.codigo,
          nombre: data.nombre ? data.nombre.trim() : item.nombre,
          tipoServicio: data.tipoServicio || item.tipoServicio || 'general',
          duracionEstimada:
            data.duracionEstimada !== undefined
              ? parseInt(data.duracionEstimada, 10) || 60
              : item.duracionEstimada,
          precio: data.precio !== undefined ? parseFloat(data.precio) || 0 : item.precio,
          sucursal: selectedBranches[0],
          sucursales: selectedBranches,
          descripcion: data.descripcion !== undefined ? data.descripcion.trim() : item.descripcion,
        };
      })
    );
  };

  const toggleServiceStatus = (serviceId) => {
    setCatalog((prev) =>
      prev.map((item) =>
        item.id === serviceId
          ? { ...item, estado: item.estado === 'Activo' ? 'Inactivo' : 'Activo' }
          : item
      )
    );
  };

  const addMechanic = (data) => {
    const nextId = mechanics.length > 0 ? Math.max(...mechanics.map((m) => m.id || 0)) + 1 : 1;
    const prefijo = (data.cedulaPrefijo || 'V').toUpperCase();
    const numeroLimpio = String(data.cedulaNumero || '').replace(/\D/g, '');
    const cedula = `${prefijo}-${numeroLimpio}`;

    const newMechanic = {
      id: nextId,
      cedulaPrefijo: prefijo,
      cedulaNumero: numeroLimpio,
      cedula,
      nombre: data.nombre.trim(),
      apellido: data.apellido.trim(),
      telefono: (data.telefono || '').trim(),
      especialidad: (data.especialidad || '').trim() || 'Mecánica General',
      comisionBase: parseFloat(data.comisionBase) || 30,
      fotoUri: data.fotoUri || null,
      estado: 'Activo',
    };
    setMechanics((prev) => [newMechanic, ...prev]);
    return newMechanic;
  };

  const updateMechanic = (mechanicId, data) => {
    let oldCedula = '';
    let newCedula = '';
    let newFullName = '';

    setMechanics((prev) =>
      prev.map((m) => {
        if (m.id !== mechanicId) return m;
        oldCedula = m.cedula;
        const prefijo = (data.cedulaPrefijo || m.cedulaPrefijo || 'V').toUpperCase();
        const numeroLimpio = data.cedulaNumero
          ? String(data.cedulaNumero).replace(/\D/g, '')
          : m.cedulaNumero;
        const updatedNombre = data.nombre ? data.nombre.trim() : m.nombre;
        const updatedApellido = data.apellido ? data.apellido.trim() : m.apellido;
        newCedula = `${prefijo}-${numeroLimpio}`;
        newFullName = `${updatedNombre} ${updatedApellido}`;

        return {
          ...m,
          cedulaPrefijo: prefijo,
          cedulaNumero: numeroLimpio,
          cedula: newCedula,
          nombre: updatedNombre,
          apellido: updatedApellido,
          telefono: data.telefono !== undefined ? data.telefono.trim() : m.telefono,
          especialidad: data.especialidad !== undefined ? data.especialidad.trim() : m.especialidad,
          comisionBase:
            data.comisionBase !== undefined ? parseFloat(data.comisionBase) || 30 : m.comisionBase,
          fotoUri: data.fotoUri !== undefined ? data.fotoUri : m.fotoUri,
        };
      })
    );

    if (oldCedula && newFullName) {
      setServiceMechanics((prev) =>
        prev.map((sm) =>
          sm.mecanicoCedula === oldCedula
            ? { ...sm, mecanicoCedula: newCedula, mecanicoNombre: newFullName }
            : sm
        )
      );
    }
  };

  const toggleMechanicStatus = (mechanicId) => {
    setMechanics((prev) =>
      prev.map((m) =>
        m.id === mechanicId
          ? { ...m, estado: m.estado === 'Activo' ? 'Inactivo' : 'Activo' }
          : m
      )
    );
  };

  const addClient = (data) => {
    const nextId = clients.length > 0 ? Math.max(...clients.map((c) => c.id)) + 1 : 101;
    const prefijo = (data.cedulaPrefijo || 'V').toUpperCase();
    const numeroLimpio = String(data.cedulaNumero || '').replace(/\D/g, '');
    const cedulaFormateada = `${prefijo}-${numeroLimpio}`;

    const newClient = {
      id: nextId,
      cedulaPrefijo: prefijo,
      cedulaNumero: numeroLimpio,
      cedula: cedulaFormateada,
      nombre: data.nombre.trim(),
      apellido: data.apellido.trim(),
      telefono: data.telefono.trim(),
      email: (data.email || '').trim(),
      direccion: (data.direccion || '').trim(),
      estado: 'Activo',
      vehiculos: [],
    };
    setClients((prev) => [newClient, ...prev]);
    return newClient;
  };

  const updateClient = (clientId, data) => {
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const prefijo = (data.cedulaPrefijo || c.cedulaPrefijo || 'V').toUpperCase();
        const numeroLimpio = data.cedulaNumero
          ? String(data.cedulaNumero).replace(/\D/g, '')
          : c.cedulaNumero;
        return {
          ...c,
          cedulaPrefijo: prefijo,
          cedulaNumero: numeroLimpio,
          cedula: `${prefijo}-${numeroLimpio}`,
          nombre: data.nombre ? data.nombre.trim() : c.nombre,
          apellido: data.apellido ? data.apellido.trim() : c.apellido,
          telefono: data.telefono ? data.telefono.trim() : c.telefono,
          email: data.email !== undefined ? data.email.trim() : c.email,
          direccion: data.direccion !== undefined ? data.direccion.trim() : c.direccion,
        };
      })
    );
  };

  const toggleClientStatus = (clientId) => {
    setClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? { ...c, estado: c.estado === 'Activo' ? 'Inactivo' : 'Activo' }
          : c
      )
    );
  };

  const addClientVehicle = (clientId, vehicleData) => {
    let created = null;
    setClients((prev) =>
      prev.map((c) => {
        if (c.id !== clientId) return c;
        const nextVehicleId =
          c.vehiculos.length > 0 ? Math.max(...c.vehiculos.map((v) => v.id)) + 1 : 1;
        created = {
          id: nextVehicleId,
          marca: vehicleData.marca.trim(),
          modelo: vehicleData.modelo.trim(),
          anio: String(vehicleData.anio || '').trim() || '2024',
          placa: String(vehicleData.placa || '').trim().toUpperCase(),
          color: (vehicleData.color || '').trim() || 'No especificado',
          tipoVehiculo: (vehicleData.tipoVehiculo || '').trim() || 'Sedán',
          combustible: vehicleData.combustible || 'Gasolina',
          kilometraje: parseInt(vehicleData.kilometraje, 10) || 0,
        };
        return { ...c, vehiculos: [created, ...c.vehiculos] };
      })
    );
    return created;
  };

  const addCompany = (data) => {
    const nextId = companies.length > 0 ? Math.max(...companies.map((e) => e.id)) + 1 : 201;
    const prefijo = (data.rifPrefijo || 'J').toUpperCase();
    const rifNumero = String(data.rifNumero || '').replace(/\D/g, '');
    const limite = parseFloat(data.limiteCredito) || 0;
    const dias = parseInt(data.diasCredito, 10) || 0;

    const newCompany = {
      id: nextId,
      rifPrefijo: prefijo,
      rifNumero,
      rif: `${prefijo}-${rifNumero}`,
      razonSocial: data.razonSocial.trim(),
      sector: (data.sector || '').trim() || 'General',
      telefono: data.telefono.trim(),
      email: (data.email || '').trim(),
      direccion: (data.direccion || '').trim(),
      limiteCredito: limite,
      diasCredito: dias,
      estadoCredito: limite > 0 ? 'Al día' : 'Sin crédito',
      estado: 'Activa',
      representantes: [],
      flota: [],
    };
    setCompanies((prev) => [newCompany, ...prev]);
    return newCompany;
  };

  const updateCompany = (companyId, data) => {
    setCompanies((prev) =>
      prev.map((e) => {
        if (e.id !== companyId) return e;
        const prefijo = (data.rifPrefijo || e.rifPrefijo || 'J').toUpperCase();
        const rifNumero = data.rifNumero
          ? String(data.rifNumero).replace(/\D/g, '')
          : e.rifNumero;
        const limite =
          data.limiteCredito !== undefined ? parseFloat(data.limiteCredito) || 0 : e.limiteCredito;
        const dias =
          data.diasCredito !== undefined ? parseInt(data.diasCredito, 10) || 0 : e.diasCredito;
        return {
          ...e,
          rifPrefijo: prefijo,
          rifNumero,
          rif: `${prefijo}-${rifNumero}`,
          razonSocial: data.razonSocial ? data.razonSocial.trim() : e.razonSocial,
          sector: data.sector !== undefined ? data.sector.trim() : e.sector,
          telefono: data.telefono ? data.telefono.trim() : e.telefono,
          email: data.email !== undefined ? data.email.trim() : e.email,
          direccion: data.direccion !== undefined ? data.direccion.trim() : e.direccion,
          limiteCredito: limite,
          diasCredito: dias,
          estadoCredito: limite > 0 ? (e.estadoCredito === 'Sin crédito' ? 'Al día' : e.estadoCredito) : 'Sin crédito',
        };
      })
    );
  };

  const toggleCompanyStatus = (companyId) => {
    setCompanies((prev) =>
      prev.map((e) =>
        e.id === companyId
          ? { ...e, estado: e.estado === 'Activa' ? 'Inactiva' : 'Activa' }
          : e
      )
    );
  };

  const addCompanyRepresentative = (companyId, repData) => {
    let created = null;
    setCompanies((prev) =>
      prev.map((e) => {
        if (e.id !== companyId) return e;
        const nextRepId =
          e.representantes.length > 0 ? Math.max(...e.representantes.map((r) => r.id)) + 1 : 1;
        created = {
          id: nextRepId,
          cedula: repData.cedula.trim().toUpperCase(),
          nombre: repData.nombre.trim(),
          apellido: repData.apellido.trim(),
          telefono: repData.telefono.trim(),
          email: (repData.email || '').trim(),
          cargo: repData.cargo || 'Representante legal',
          estado: 'Activo',
        };
        return { ...e, representantes: [created, ...e.representantes] };
      })
    );
    return created;
  };

  const addCompanyFleetVehicle = (companyId, vehicleData) => {
    let created = null;
    setCompanies((prev) =>
      prev.map((e) => {
        if (e.id !== companyId) return e;
        const nextId = e.flota.length > 0 ? Math.max(...e.flota.map((v) => v.id)) + 1 : 1;
        created = {
          id: nextId,
          marca: vehicleData.marca.trim(),
          modelo: vehicleData.modelo.trim(),
          anio: String(vehicleData.anio || '').trim() || '2024',
          placa: String(vehicleData.placa || '').trim().toUpperCase(),
          color: (vehicleData.color || '').trim() || 'Blanco',
          tipoVehiculo: (vehicleData.tipoVehiculo || '').trim() || 'Vehículo de flota',
          combustible: vehicleData.combustible || 'Gasolina',
          kilometraje: parseInt(vehicleData.kilometraje, 10) || 0,
          representante: vehicleData.representante || 'Sin asignar',
        };
        return { ...e, flota: [created, ...e.flota] };
      })
    );
    return created;
  };

  const addServiceMechanic = (data) => {
    const nextId =
      serviceMechanics.length > 0 ? Math.max(...serviceMechanics.map((s) => s.id)) + 1 : 201;
    const serviceObj = catalog.find((c) => c.id === Number(data.servicioId));
    const clientObj = clients.find((c) => c.cedula === data.clienteCedula);
    const mechanicObj = mechanics.find((m) => m.cedula === data.mecanicoCedula);
    const vehicleObj = clientObj?.vehiculos.find((v) => v.placa === data.vehiculoPlaca);

    const precio = serviceObj ? serviceObj.precio : 0;
    const pct = parseFloat(data.porcentajeComision) || (mechanicObj ? mechanicObj.comisionBase : 30);
    const ganancia = Number(((precio * pct) / 100).toFixed(2));
    const estadoInicial = data.estado || (mechanicObj ? 'asignado' : 'sin_asignar');

    const newItem = {
      id: nextId,
      codigo: `SM-${nextId}`,
      servicioId: serviceObj?.id || 0,
      servicioNombre: serviceObj?.nombre || 'Servicio técnico',
      precioServicio: precio,
      ordenCodigo: data.ordenCodigo ? data.ordenCodigo.trim().toUpperCase() : 'Directo',
      clienteCedula: clientObj?.cedula || data.clienteCedula || '',
      clienteNombre: clientObj ? `${clientObj.nombre} ${clientObj.apellido}` : 'Cliente',
      vehiculoPlaca: vehicleObj?.placa || data.vehiculoPlaca || 'N/A',
      vehiculoResumen: vehicleObj
        ? `${vehicleObj.marca} ${vehicleObj.modelo} ${vehicleObj.anio} (${vehicleObj.placa})`
        : data.vehiculoPlaca || 'Sin vehículo',
      mecanicoCedula: mechanicObj?.cedula || '',
      mecanicoNombre: mechanicObj
        ? `${mechanicObj.nombre} ${mechanicObj.apellido || ''}`.trim()
        : 'Sin asignar',
      porcentajeComision: pct,
      gananciaMecanico: ganancia,
      estado: estadoInicial,
      fecha: formatNow(),
      observaciones: (data.observaciones || '').trim(),
    };

    setServiceMechanics((prev) => [newItem, ...prev]);
    return newItem;
  };

  const assignMechanicToService = (serviceMechanicId, mecanicoCedula, porcentajeComision) => {
    const mechanicObj = mechanics.find((m) => m.cedula === mecanicoCedula);
    if (!mechanicObj) return;

    setServiceMechanics((prev) =>
      prev.map((item) => {
        if (item.id !== serviceMechanicId) return item;
        const pct = parseFloat(porcentajeComision) || mechanicObj.comisionBase || 30;
        const ganancia = Number(((item.precioServicio * pct) / 100).toFixed(2));
        return {
          ...item,
          mecanicoCedula: mechanicObj.cedula,
          mecanicoNombre: `${mechanicObj.nombre} ${mechanicObj.apellido || ''}`.trim(),
          porcentajeComision: pct,
          gananciaMecanico: ganancia,
          estado: item.estado === 'sin_asignar' ? 'asignado' : item.estado,
        };
      })
    );
  };

  const updateServiceMechanicStatus = (serviceMechanicId, newStatus) => {
    setServiceMechanics((prev) =>
      prev.map((item) =>
        item.id === serviceMechanicId ? { ...item, estado: newStatus } : item
      )
    );
  };

  const createTicket = ({ user, asunto, tipo, referenciaItem, prioridad, descripcion }) => {
    const nextId = tickets.length > 0 ? Math.max(...tickets.map((t) => t.id)) + 1 : 301;
    const fecha = formatNow();
    const autorNombre = `${user.nombre} ${user.apellido}`;

    const newTicket = {
      id: nextId,
      codigo: `TKT-${nextId}`,
      clienteId: user.id,
      clienteNombre: autorNombre,
      clienteCedula: user.cedula,
      asunto: asunto.trim(),
      tipo: tipo || 'general',
      referenciaItem: referenciaItem || '',
      prioridad: prioridad || 'media',
      estado: 'abierto',
      fecha,
      descripcion: descripcion.trim(),
      mensajes: [
        {
          id: 1,
          autor: 'cliente',
          autorNombre,
          texto: descripcion.trim(),
          fecha,
        },
      ],
    };

    setTickets((prev) => [newTicket, ...prev]);
    return newTicket;
  };

  const replyTicket = (ticketId, { autor, autorNombre, texto }) => {
    const cleanText = texto.trim();
    if (!cleanText) return;
    const fecha = formatNow();

    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== ticketId) return t;
        const nextMsgId = t.mensajes.length + 1;
        const nextStatus =
          autor === 'admin' && t.estado === 'abierto'
            ? 'en_revision'
            : autor === 'cliente' && t.estado === 'espera_cliente'
            ? 'en_revision'
            : t.estado;
        return {
          ...t,
          estado: nextStatus,
          mensajes: [
            ...t.mensajes,
            {
              id: nextMsgId,
              autor,
              autorNombre,
              texto: cleanText,
              fecha,
            },
          ],
        };
      })
    );
  };

  const updateTicketStatus = (ticketId, newStatus) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, estado: newStatus } : t))
    );
  };

  const processQrScan = (rawInput, user) => {
    const raw = String(rawInput || '').trim();
    if (!raw) {
      return { ok: false, mode: 'error', message: 'Ingresa o escanea un código QR válido.' };
    }

    const isAdmin = user?.rol === 'admin';
    const upper = raw.toUpperCase();

    const queryMatch = raw.match(/[?&]qr=(\d+)/i);
    const numericId = queryMatch ? Number(queryMatch[1]) : /^\d+$/.test(raw) ? Number(raw) : null;

    let matchedQr = qrCodes.find(
      (q) =>
        (numericId && q.id === numericId) ||
        q.codigo.toUpperCase() === upper ||
        q.url.toUpperCase() === upper
    );

    let matchedOrder = null;
    if (!matchedQr) {
      const ordMatch = orders.find(
        (o) => o.codigo.toUpperCase() === upper || `QR-FACT-${o.id}` === upper
      );
      if (ordMatch) {
        matchedQr = {
          id: ordMatch.id,
          codigo: `QR-FACT-${ordMatch.id}`,
          tipo: 'factura',
          utilidad: 'Factura de orden de venta',
          ordenId: ordMatch.id,
          activo: true,
        };
        matchedOrder = ordMatch;
      }
    }

    if (!matchedQr) {
      return {
        ok: false,
        mode: 'qr_invalido',
        message: 'No se encontró ningún registro asociado a ese código QR en el sistema Transalca.',
      };
    }

    if (!matchedQr.activo) {
      return {
        ok: false,
        mode: 'qr_sin_utilidad',
        message: 'Este código QR se encuentra desactivado o expirado.',
      };
    }

    let result = null;

    if (matchedQr.tipo === 'promocion') {
      result = {
        ok: true,
        qrId: matchedQr.id,
        qrCodigo: matchedQr.codigo,
        qrTipo: 'promocion',
        mode: isAdmin ? 'promocion_info' : 'promocion_directa_aplicada',
        message: isAdmin
          ? 'Promoción activa consultada correctamente.'
          : '¡Promoción escaneada! Beneficio disponible para tu cuenta de fidelización.',
        promocion: matchedQr.promocion,
      };
    } else if (matchedQr.tipo === 'factura') {
      const order = matchedOrder || orders.find((o) => o.id === matchedQr.ordenId);
      if (!order) {
        return { ok: false, mode: 'factura_invalida', message: 'La orden asociada al QR no existe.' };
      }

      if (!isAdmin && order.clienteId !== user.id) {
        result = {
          ok: true,
          qrId: matchedQr.id,
          qrCodigo: matchedQr.codigo,
          qrTipo: 'factura',
          mode: 'factura_restringida',
          message: 'Esta factura pertenece a otro cliente y no puede ser visualizada con tu sesión.',
        };
      } else if (order.estado !== 'Aprobado') {
        result = {
          ok: true,
          qrId: matchedQr.id,
          qrCodigo: matchedQr.codigo,
          qrTipo: 'factura',
          mode: 'factura_invalida',
          message: `La orden ${order.codigo} tiene estado "${order.estado}". La factura fiscal se valida al aprobar el pago.`,
          order,
        };
      } else {
        result = {
          ok: true,
          qrId: matchedQr.id,
          qrCodigo: matchedQr.codigo,
          qrTipo: 'factura',
          mode: isAdmin ? 'factura_validada' : 'factura_cliente',
          message: isAdmin
            ? `Factura ${order.codigo} validada correctamente.`
            : `Factura ${order.codigo} cargada correctamente.`,
          order,
        };
      }
    } else if (matchedQr.tipo === 'validar_pago') {
      const order = orders.find((o) => o.id === matchedQr.ordenId);
      result = {
        ok: true,
        qrId: matchedQr.id,
        qrCodigo: matchedQr.codigo,
        qrTipo: 'validar_pago',
        mode: 'validar_pago',
        message: order
          ? `Código de validación de pago para la orden ${order.codigo} (${order.estado}).`
          : 'Código QR de validación de pago detectado.',
        order,
      };
    }

    if (result) {
      setScanHistory((prev) => [
        {
          id: Date.now(),
          codigo: matchedQr.codigo,
          tipo: matchedQr.tipo,
          mode: result.mode,
          message: result.message,
          fecha: formatNow(),
        },
        ...prev.slice(0, 9),
      ]);
    }

    return result;
  };

  const requestQrValidation = (orderId) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) {
      return { ok: false, message: 'No se encontró la orden indicada.' };
    }
    const existing = qrValidations.find(
      (v) => v.ordenId === orderId && v.estado === 'pendiente'
    );
    if (existing) {
      return { ok: true, message: 'Ya existe una solicitud de validación pendiente para esta orden.' };
    }

    const nextId =
      qrValidations.length > 0 ? Math.max(...qrValidations.map((v) => v.id)) + 1 : 1;
    const newReq = {
      id: nextId,
      tipo: 'validar_pago',
      ordenId: order.id,
      ordenCodigo: order.codigo,
      clienteNombre: order.clienteNombre,
      clienteCedula: order.clienteCedula,
      metodoPago: order.metodoPago,
      total: order.total,
      estado: 'pendiente',
      fecha: formatNow(),
    };
    setQrValidations((prev) => [newReq, ...prev]);
    return {
      ok: true,
      message: `Solicitud de validación enviada al administrador para ${order.codigo}.`,
    };
  };

  const respondQrValidation = (validationId, decision) => {
    const target = qrValidations.find((v) => v.id === validationId);
    if (!target || target.estado !== 'pendiente') return;

    if (decision === 'aprobar') {
      approveOrder(target.ordenId, 'Pago aprobado desde solicitud de validación QR.');
    } else {
      rejectOrder(target.ordenId, 'Validación de pago rechazada desde módulo Escáner QR.');
    }

    setQrValidations((prev) =>
      prev.map((v) =>
        v.id === validationId
          ? { ...v, estado: decision === 'aprobar' ? 'aprobada' : 'rechazada' }
          : v
      )
    );
  };

  return (
    <StoreContext.Provider
      value={{
        catalog,
        branches: sucursales,
        categories: categorias,
        paymentMethods: metodosPago,
        bcvRate: TASA_BCV,
        cart,
        cartCount,
        cartTotal,
        orders,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        createOrder,
        approveOrder,
        rejectOrder,
        addCatalogItem,
        clients,
        addClient,
        updateClient,
        toggleClientStatus,
        addClientVehicle,
        companies,
        addCompany,
        updateCompany,
        toggleCompanyStatus,
        addCompanyRepresentative,
        addCompanyFleetVehicle,
        addService,
        updateService,
        toggleServiceStatus,
        mechanics,
        addMechanic,
        updateMechanic,
        toggleMechanicStatus,
        serviceMechanics,
        addServiceMechanic,
        assignMechanicToService,
        updateServiceMechanicStatus,
        tickets,
        createTicket,
        replyTicket,
        updateTicketStatus,
        qrCodes,
        qrValidations,
        scanHistory,
        processQrScan,
        requestQrValidation,
        respondQrValidation,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);

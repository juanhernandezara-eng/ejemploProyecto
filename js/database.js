// BiblioCECAR Database Layer using localStorage
const BiblioDB = (() => {
  // Key names in localStorage
  const KEYS = {
    USERS: 'biblio_users',
    BOOKS: 'biblio_books',
    CLIENTS: 'biblio_clients',
    LOTS: 'biblio_lots',
    ENTRIES: 'biblio_entries',
    SALES: 'biblio_sales',
    CURRENT_USER: 'biblio_current_user'
  };

  // Helper: Get data from localStorage or default
  function read(key, defaultVal = []) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultVal;
    } catch (e) {
      console.error("Error reading from localStorage", e);
      return defaultVal;
    }
  }

  // Helper: Write data to localStorage
  function write(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.error("Error writing to localStorage", e);
    }
  }

  // Default values
  const defaultUsers = [
    {
      id: 1,
      identification: "11002233",
      nombres: "Administrador General",
      correo: "admin@cecar.edu.co",
      contrasena: "admin123",
      rol: 1, // Administrador
      estado: true
    },
    {
      id: 2,
      identification: "11002244",
      nombres: "Bibliotecario Operador",
      correo: "operator@cecar.edu.co",
      contrasena: "operator123",
      rol: 2, // Bibliotecario/Operador
      estado: true
    },
    {
      id: 3,
      identification: "11002255",
      nombres: "Lector Invitado",
      correo: "guest@cecar.edu.co",
      contrasena: "guest123",
      rol: 3, // Consulta/Invitado
      estado: true
    }
  ];

  const defaultLots = ["LOTE-2026A", "LOTE-2026B", "LOTE-2026C"];

  const defaultBooks = [
    {
      id: 1,
      nombre: "Cien Años de Soledad",
      nivel: "Literatura Hispanoamericana",
      tipo: 1, // Ficción
      edicion: "Edición Conmemorativa 2015",
      unidades: 12,
      lote: "LOTE-2026A",
      valorCompra: 15000.00,
      valorVentaPublico: 28000.00
    },
    {
      id: 2,
      nombre: "Cálculo Trascendentes Tempranas",
      nivel: "Ingeniería y Ciencias",
      tipo: 2, // Educativo / Técnico
      edicion: "8va Edición",
      unidades: 5,
      lote: "LOTE-2026B",
      valorCompra: 45000.00,
      valorVentaPublico: 68000.00
    },
    {
      id: 3,
      nombre: "El Coronel no tiene quien le escriba",
      nivel: "Literatura Hispanoamericana",
      tipo: 1,
      edicion: "Edición Bolsillo 2018",
      unidades: 8,
      lote: "LOTE-2026A",
      valorCompra: 10000.00,
      valorVentaPublico: 18000.00
    }
  ];

  const defaultClients = [
    {
      identification: "98765432",
      nombres: "Juan Sebastián Pérez",
      correo: "juan.perez@gmail.com",
      celular: "3001234567",
      fechaNacimiento: "1995-04-12"
    },
    {
      identification: "10023456",
      nombres: "María Camila Restrepo",
      correo: "maria.restrepo@cecar.edu.co",
      celular: "3159876543",
      fechaNacimiento: "2001-09-22"
    }
  ];

  const defaultEntries = [
    {
      id: 1,
      libroId: 1,
      unidades: 10,
      lote: "LOTE-2026A",
      valorCompra: 15000.00,
      valorVentaPublico: 28000.00,
      fecha: "2026-05-10"
    },
    {
      id: 2,
      libroId: 2,
      unidades: 5,
      lote: "LOTE-2026B",
      valorCompra: 45000.00,
      valorVentaPublico: 68000.00,
      fecha: "2026-05-15"
    },
    {
      id: 3,
      libroId: 3,
      unidades: 8,
      lote: "LOTE-2026A",
      valorCompra: 10000.00,
      valorVentaPublico: 18000.00,
      fecha: "2026-05-18"
    },
    {
      id: 4,
      libroId: 1,
      unidades: 2,
      lote: "LOTE-2026C",
      valorCompra: 16000.00,
      valorVentaPublico: 30000.00,
      fecha: "2026-05-25"
    }
  ];

  const defaultSales = [
    {
      id: 1,
      clienteIdentificacion: "98765432",
      comprobante: "VTA-0001",
      observaciones: "Compra de inicio de semestre universitario",
      fecha: "2026-05-28",
      items: [
        { libroId: 1, lote: "LOTE-2026A", cantidad: 1, precioUnitario: 28000.00 },
        { libroId: 3, lote: "LOTE-2026A", cantidad: 2, precioUnitario: 18000.00 }
      ],
      total: 64000.00
    }
  ];

  // Initialize DB if empty
  function init() {
    if (!localStorage.getItem(KEYS.USERS)) write(KEYS.USERS, defaultUsers);
    if (!localStorage.getItem(KEYS.LOTS)) write(KEYS.LOTS, defaultLots);
    if (!localStorage.getItem(KEYS.BOOKS)) write(KEYS.BOOKS, defaultBooks);
    if (!localStorage.getItem(KEYS.CLIENTS)) write(KEYS.CLIENTS, defaultClients);
    if (!localStorage.getItem(KEYS.ENTRIES)) write(KEYS.ENTRIES, defaultEntries);
    if (!localStorage.getItem(KEYS.SALES)) write(KEYS.SALES, defaultSales);
  }

  // Get current active user
  function getCurrentUser() {
    return read(KEYS.CURRENT_USER, null);
  }

  // Set current user
  function setCurrentUser(user) {
    write(KEYS.CURRENT_USER, user);
  }

  // Logout
  function logout() {
    localStorage.removeItem(KEYS.CURRENT_USER);
  }

  // Initial call
  init();

  return {
    // Auth services
    login(correo, contrasena) {
      const users = read(KEYS.USERS);
      const user = users.find(u => u.correo.toLowerCase() === correo.toLowerCase() && u.contrasena === contrasena);
      if (!user) throw new Error("Credenciales inválidas.");
      if (!user.estado) throw new Error("Usuario inactivo. Contacte al administrador.");
      
      const sessionUser = {
        id: user.id,
        nombres: user.nombres,
        correo: user.correo,
        rol: user.rol,
        identification: user.identification
      };
      setCurrentUser(sessionUser);
      return sessionUser;
    },

    getCurrentUser,
    logout,

    // Users CRUD
    getUsers() {
      return read(KEYS.USERS);
    },
    saveUser(user) {
      const users = read(KEYS.USERS);
      if (!user.nombres || !user.correo) throw new Error("Nombres y correo son obligatorios.");
      
      // Email format validate
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(user.correo)) throw new Error("Formato de correo electrónico inválido.");

      if (user.id) {
        // Update
        const idx = users.findIndex(u => u.id === parseInt(user.id));
        if (idx === -1) throw new Error("Usuario no encontrado.");
        
        // Check duplicate email
        const dup = users.find(u => u.id !== user.id && u.correo.toLowerCase() === user.correo.toLowerCase());
        if (dup) throw new Error("El correo ya está registrado por otro usuario.");

        users[idx] = {
          ...users[idx],
          nombres: user.nombres,
          correo: user.correo,
          rol: parseInt(user.rol),
          estado: user.estado !== undefined ? user.estado : users[idx].estado,
          identification: user.identification || users[idx].identification
        };
        // Update current session details if updating oneself
        const cur = getCurrentUser();
        if (cur && cur.id === user.id) {
          setCurrentUser({
            ...cur,
            nombres: user.nombres,
            correo: user.correo,
            rol: parseInt(user.rol)
          });
        }
      } else {
        // Create
        if (!user.contrasena || user.contrasena.length < 6) {
          throw new Error("La contraseña es obligatoria y debe tener al menos 6 caracteres.");
        }
        const dup = users.find(u => u.correo.toLowerCase() === user.correo.toLowerCase());
        if (dup) throw new Error("El correo ya está registrado.");

        const newUser = {
          id: Date.now(),
          identification: user.identification || "",
          nombres: user.nombres,
          correo: user.correo,
          contrasena: user.contrasena,
          rol: parseInt(user.rol) || 3, // Default guest
          estado: true
        };
        users.push(newUser);
      }
      write(KEYS.USERS, users);
      return true;
    },
    toggleUserStatus(id) {
      const users = read(KEYS.USERS);
      const idx = users.findIndex(u => u.id === parseInt(id));
      if (idx === -1) throw new Error("Usuario no encontrado.");
      
      // Prevent deactivating own account
      const cur = getCurrentUser();
      if (cur && cur.id === parseInt(id)) {
        throw new Error("No puedes desactivar tu propia cuenta.");
      }

      users[idx].estado = !users[idx].estado;
      write(KEYS.USERS, users);
      return users[idx].estado;
    },
    deleteUser(id) {
      const users = read(KEYS.USERS);
      const idx = users.findIndex(u => u.id === parseInt(id));
      if (idx === -1) throw new Error("Usuario no encontrado.");
      
      const cur = getCurrentUser();
      if (cur && cur.id === parseInt(id)) {
        throw new Error("No puedes eliminar tu propio usuario.");
      }
      
      users.splice(idx, 1);
      write(KEYS.USERS, users);
      return true;
    },

    // Books CRUD
    getBooks() {
      return read(KEYS.BOOKS);
    },
    getBookDetail(id) {
      const books = read(KEYS.BOOKS);
      return books.find(b => b.id === parseInt(id));
    },
    saveBook(book) {
      const books = read(KEYS.BOOKS);
      if (!book.nombre || !book.lote) throw new Error("Nombre del libro y lote son obligatorios.");
      if (book.valorCompra <= 0 || book.valorVentaPublico <= 0) throw new Error("Los valores deben ser mayores a cero.");
      if (book.valorVentaPublico < book.valorCompra) throw new Error("El precio de venta no debería ser menor al de compra.");
      
      if (book.id) {
        // Edit
        const idx = books.findIndex(b => b.id === parseInt(book.id));
        if (idx === -1) throw new Error("Libro no encontrado.");
        
        books[idx] = {
          ...books[idx],
          nombre: book.nombre,
          nivel: book.nivel || "",
          tipo: parseInt(book.tipo) || 1,
          edicion: book.edicion || "",
          lote: book.lote,
          valorCompra: parseFloat(book.valorCompra),
          valorVentaPublico: parseFloat(book.valorVentaPublico),
          unidades: parseInt(book.unidades) // Note: units are also tracked dynamically, but this represents the base/direct units
        };
      } else {
        // Create
        const newBook = {
          id: Date.now(),
          nombre: book.nombre,
          nivel: book.nivel || "",
          tipo: parseInt(book.tipo) || 1,
          edicion: book.edicion || "",
          unidades: parseInt(book.unidades) || 0,
          lote: book.lote,
          valorCompra: parseFloat(book.valorCompra),
          valorVentaPublico: parseFloat(book.valorVentaPublico)
        };
        books.push(newBook);

        // Automatically log an initial inventory entry if units > 0
        if (newBook.unidades > 0) {
          const entries = read(KEYS.ENTRIES);
          entries.push({
            id: Date.now() + 1,
            libroId: newBook.id,
            unidades: newBook.unidades,
            lote: newBook.lote,
            valorCompra: newBook.valorCompra,
            valorVentaPublico: newBook.valorVentaPublico,
            fecha: new Date().toISOString().split('T')[0]
          });
          write(KEYS.ENTRIES, entries);
        }
      }
      write(KEYS.BOOKS, books);
      return true;
    },
    deleteBook(id) {
      const books = read(KEYS.BOOKS);
      const idx = books.findIndex(b => b.id === parseInt(id));
      if (idx === -1) throw new Error("Libro no encontrado.");
      
      // Prevent deletion if there are sales or entries associated
      const sales = read(KEYS.SALES);
      const hasSales = sales.some(s => s.items.some(it => it.libroId === parseInt(id)));
      if (hasSales) throw new Error("No se puede eliminar el libro porque ya cuenta con ventas registradas.");

      books.splice(idx, 1);
      write(KEYS.BOOKS, books);
      return true;
    },

    // Clients CRUD
    getClients() {
      return read(KEYS.CLIENTS);
    },
    getClientDetail(identification) {
      const clients = read(KEYS.CLIENTS);
      return clients.find(c => c.identification === identification);
    },
    saveClient(client) {
      const clients = read(KEYS.CLIENTS);
      if (!client.identification || !client.nombres || !client.correo) {
        throw new Error("Identificación, Nombres y Correo son obligatorios.");
      }

      // Check email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(client.correo)) throw new Error("Formato de correo electrónico inválido.");

      const existingIdx = clients.findIndex(c => c.identification === client.identification);

      if (client.isEdit) {
        // Edit mode (we matching by identification)
        if (existingIdx === -1) throw new Error("Cliente no encontrado.");
        clients[existingIdx] = {
          identification: client.identification,
          nombres: client.nombres,
          correo: client.correo,
          celular: client.celular || "",
          fechaNacimiento: client.fechaNacimiento || ""
        };
      } else {
        // Create mode
        if (existingIdx !== -1) throw new Error("Un cliente con esa identificación ya está registrado.");
        
        clients.push({
          identification: client.identification,
          nombres: client.nombres,
          correo: client.correo,
          celular: client.celular || "",
          fechaNacimiento: client.fechaNacimiento || ""
        });
      }
      write(KEYS.CLIENTS, clients);
      return true;
    },
    deleteClient(identification) {
      const clients = read(KEYS.CLIENTS);
      const idx = clients.findIndex(c => c.identification === identification);
      if (idx === -1) throw new Error("Cliente no encontrado.");
      
      const sales = read(KEYS.SALES);
      const hasSales = sales.some(s => s.clienteIdentificacion === identification);
      if (hasSales) throw new Error("No se puede eliminar el cliente porque posee ventas registradas.");

      clients.splice(idx, 1);
      write(KEYS.CLIENTS, clients);
      return true;
    },

    // Lots CRUD
    getLots() {
      return read(KEYS.LOTS);
    },
    saveLot(lotName) {
      const lots = read(KEYS.LOTS);
      const trimmed = lotName.trim().toUpperCase();
      if (!trimmed) throw new Error("El lote no puede estar vacío.");
      if (lots.includes(trimmed)) throw new Error("Este lote ya está registrado.");
      lots.push(trimmed);
      write(KEYS.LOTS, lots);
      return trimmed;
    },

    // Inventory Entries (Ingresos) CRUD
    getEntries() {
      return read(KEYS.ENTRIES);
    },
    saveEntry(entry) {
      const entries = read(KEYS.ENTRIES);
      const books = read(KEYS.BOOKS);
      
      const libroId = parseInt(entry.libroId);
      const book = books.find(b => b.id === libroId);
      if (!book) throw new Error("El libro seleccionado no existe.");
      
      const units = parseInt(entry.unidades);
      if (isNaN(units) || units <= 0) throw new Error("Las unidades deben ser un número mayor a cero.");
      
      const valorCompra = parseFloat(entry.valorCompra);
      const valorVentaPublico = parseFloat(entry.valorVentaPublico);
      if (isNaN(valorCompra) || valorCompra <= 0 || isNaN(valorVentaPublico) || valorVentaPublico <= 0) {
        throw new Error("Los valores de compra y venta deben ser números mayores a cero.");
      }

      const newEntry = {
        id: Date.now(),
        libroId: libroId,
        unidades: units,
        lote: entry.lote.trim().toUpperCase(),
        valorCompra: valorCompra,
        valorVentaPublico: valorVentaPublico,
        fecha: entry.fecha || new Date().toISOString().split('T')[0]
      };
      
      entries.push(newEntry);
      write(KEYS.ENTRIES, entries);

      // Also update the book base units and price in the catalog
      book.unidades = (book.unidades || 0) + units;
      book.valorCompra = valorCompra;
      book.valorVentaPublico = valorVentaPublico;
      book.lote = newEntry.lote;
      write(KEYS.BOOKS, books);

      return true;
    },

    // Inventory status (Calculations)
    // Aggregates stock by book, grouping by lote
    getInventoryByLote() {
      const books = read(KEYS.BOOKS);
      const entries = read(KEYS.ENTRIES);
      const sales = read(KEYS.SALES);
      
      // Calculate total entries per book & lot
      const stockMap = {};

      entries.forEach(ent => {
        const key = `${ent.libroId}_${ent.lote}`;
        if (!stockMap[key]) {
          stockMap[key] = {
            libroId: ent.libroId,
            lote: ent.lote,
            comprados: 0,
            vendidos: 0,
            stock: 0
          };
        }
        stockMap[key].comprados += ent.unidades;
      });

      // Deduct sales per book & lot
      sales.forEach(sale => {
        sale.items.forEach(item => {
          const key = `${item.libroId}_${item.lote}`;
          if (!stockMap[key]) {
            stockMap[key] = {
              libroId: item.libroId,
              lote: item.lote,
              comprados: 0,
              vendidos: 0,
              stock: 0
            };
          }
          stockMap[key].vendidos += item.cantidad;
        });
      });

      // Calculate final stock
      const inventory = [];
      Object.keys(stockMap).forEach(key => {
        const item = stockMap[key];
        item.stock = item.comprados - item.vendidos;
        
        // Find book details
        const book = books.find(b => b.id === item.libroId);
        if (book) {
          inventory.push({
            libroId: item.libroId,
            nombre: book.nombre,
            nivel: book.nivel,
            tipo: book.tipo,
            lote: item.lote,
            stock: item.stock,
            valorVenta: book.valorVentaPublico
          });
        }
      });

      return inventory;
    },

    // Returns general stock of each book in the system
    getGeneralStock() {
      const books = read(KEYS.BOOKS);
      const invByLote = this.getInventoryByLote();
      
      return books.map(book => {
        const bookLots = invByLote.filter(i => i.libroId === book.id);
        const totalStock = bookLots.reduce((acc, curr) => acc + curr.stock, 0);
        return {
          id: book.id,
          nombre: book.nombre,
          nivel: book.nivel,
          tipo: book.tipo,
          edicion: book.edicion,
          stock: totalStock,
          valorCompra: book.valorCompra,
          valorVentaPublico: book.valorVentaPublico,
          lots: bookLots.map(l => ({ lote: l.lote, stock: l.stock }))
        };
      });
    },

    // Sales Service
    getSales() {
      return read(KEYS.SALES);
    },
    saveSale(sale) {
      const sales = read(KEYS.SALES);
      const clients = read(KEYS.CLIENTS);
      const books = read(KEYS.BOOKS);
      
      // Validate client
      const client = clients.find(c => c.identification === sale.clienteIdentificacion);
      if (!client) throw new Error("El cliente seleccionado no existe.");
      
      if (!sale.comprobante) throw new Error("El número de comprobante es obligatorio.");
      if (sales.some(s => s.comprobante === sale.comprobante)) {
        throw new Error("Ya existe una venta registrada con este número de comprobante.");
      }

      if (!sale.items || sale.items.length === 0) {
        throw new Error("Debe agregar al menos un libro a la venta.");
      }

      // Check stock availability for each item
      const inventory = this.getInventoryByLote();
      const processedItems = sale.items.map(item => {
        const libroId = parseInt(item.libroId);
        const book = books.find(b => b.id === libroId);
        if (!book) throw new Error(`El libro con ID ${libroId} no existe.`);

        const qty = parseInt(item.cantidad);
        if (isNaN(qty) || qty <= 0) throw new Error(`La cantidad para "${book.nombre}" debe ser mayor a cero.`);

        // Find available stock for this book & lot
        const lotStock = inventory.find(inv => inv.libroId === libroId && inv.lote === item.lote);
        const available = lotStock ? lotStock.stock : 0;
        
        if (available < qty) {
          throw new Error(`Stock insuficiente para "${book.nombre}" en el lote "${item.lote}". Disponible: ${available}, Solicitado: ${qty}`);
        }

        return {
          libroId: libroId,
          lote: item.lote,
          cantidad: qty,
          precioUnitario: book.valorVentaPublico
        };
      });

      // Calculate total
      const total = processedItems.reduce((acc, curr) => acc + (curr.cantidad * curr.precioUnitario), 0);

      const newSale = {
        id: Date.now(),
        clienteIdentificacion: sale.clienteIdentificacion,
        comprobante: sale.comprobante,
        observaciones: sale.observaciones || "",
        fecha: sale.fecha || new Date().toISOString().split('T')[0],
        items: processedItems,
        total: total
      };

      sales.push(newSale);
      write(KEYS.SALES, sales);

      // Deduct units from books table (for direct quick view)
      processedItems.forEach(item => {
        const book = books.find(b => b.id === item.libroId);
        if (book) {
          book.unidades = Math.max(0, (book.unidades || 0) - item.cantidad);
        }
      });
      write(KEYS.BOOKS, books);

      return newSale;
    },

    // Dashboard Statistics (RF7)
    getDashboardStats() {
      const books = read(KEYS.BOOKS);
      const clients = read(KEYS.CLIENTS);
      const sales = read(KEYS.SALES);
      const inventory = this.getInventoryByLote();
      
      const totalBooks = books.length;
      const totalClients = clients.length;
      const totalSales = sales.reduce((acc, curr) => acc + curr.total, 0);
      const totalStock = inventory.reduce((acc, curr) => acc + curr.stock, 0);

      // Total investment value and potential sale value
      let valInventoryCost = 0;
      inventory.forEach(inv => {
        const book = books.find(b => b.id === inv.libroId);
        if (book) {
          valInventoryCost += (inv.stock * book.valorCompra);
        }
      });

      // Get low stock books (stock <= 3)
      const generalStock = this.getGeneralStock();
      const lowStockBooks = generalStock.filter(b => b.stock <= 3);

      // Get sales chart data (last 7 days or simplified data points)
      const salesHistory = sales.map(s => ({
        fecha: s.fecha,
        total: s.total
      })).slice(-7); // take last 7

      return {
        totalBooks,
        totalClients,
        totalSales,
        totalStock,
        valInventoryCost,
        lowStockBooks: lowStockBooks.slice(0, 5), // top 5 low stock
        salesHistory
      };
    }
  };
})();
window.BiblioDB = BiblioDB;

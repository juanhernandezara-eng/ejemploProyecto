// Page Views Renderers for BiblioCECAR
const BiblioViews = (() => {

  // Helper: check permissions
  function checkPermission(requiredRoles, redirectHash = "#dashboard") {
    const user = BiblioDB.getCurrentUser();
    if (!user) {
      window.location.hash = "#login";
      return false;
    }
    if (!requiredRoles.includes(user.rol)) {
      BiblioUI.Toast.show("Acceso denegado: Rol no autorizado.", "error");
      window.location.hash = redirectHash;
      return false;
    }
    return true;
  }

  // Helper: check if action is allowed (returns boolean to hide/show buttons)
  function isAllowed(roles) {
    const user = BiblioDB.getCurrentUser();
    return user && roles.includes(user.rol);
  }

  // --- VIEW: LOGIN / REGISTER ---
  const Login = {
    render(container) {
      const isRegisterMode = container.dataset.mode === 'register';
      
      container.innerHTML = `
        <div class="auth-wrapper">
          <div class="auth-card animate-fade-in">
            <div class="auth-header">
              <span class="auth-logo">📚</span>
              <h2>${isRegisterMode ? 'Crear una Cuenta' : 'BiblioCECAR'}</h2>
              <p>${isRegisterMode ? 'Regístrate para gestionar la biblioteca' : 'Inicia sesión para continuar'}</p>
            </div>
            
            <form id="auth-form" class="auth-form">
              ${isRegisterMode ? `
                <div class="form-group">
                  <label for="auth-id">Identificación (Opcional)</label>
                  <input type="text" id="auth-id" placeholder="C.C. o pasaporte">
                </div>
              ` : ''}
              
              ${isRegisterMode ? `
                <div class="form-group">
                  <label for="auth-name">Nombres Completos</label>
                  <input type="text" id="auth-name" placeholder="Ej. Juan Pérez" required>
                </div>
              ` : ''}
              
              <div class="form-group">
                <label for="auth-email">Correo Electrónico</label>
                <input type="email" id="auth-email" placeholder="correo@ejemplo.com" required>
              </div>
              
              <div class="form-group">
                <label for="auth-password">Contraseña</label>
                <input type="password" id="auth-password" placeholder="Mínimo 6 caracteres" required>
              </div>

              ${isRegisterMode ? `
                <div class="form-group">
                  <label for="auth-role">Rol del Usuario</label>
                  <select id="auth-role" required>
                    <option value="3">Invitado (Consulta)</option>
                    <option value="2">Bibliotecario / Operador</option>
                    <option value="1">Administrador</option>
                  </select>
                </div>
              ` : ''}
              
              <button type="submit" class="btn btn-primary btn-block">
                ${isRegisterMode ? 'Registrarse' : 'Iniciar Sesión'}
              </button>
            </form>
            
            <div class="auth-footer">
              <p>${isRegisterMode ? '¿Ya tienes una cuenta?' : '¿No tienes cuenta con nosotros?'}</p>
              <button id="toggle-auth-mode" class="btn-link">
                ${isRegisterMode ? 'Inicia Sesión aquí' : 'Regístrate aquí'}
              </button>
            </div>
          </div>
        </div>
      `;

      // Bind events
      document.getElementById('auth-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('auth-email').value.trim();
        const password = document.getElementById('auth-password').value;

        if (isRegisterMode) {
          const nombres = document.getElementById('auth-name').value.trim();
          const rol = parseInt(document.getElementById('auth-role').value);
          const identification = document.getElementById('auth-id').value.trim();

          try {
            BiblioDB.saveUser({
              identification,
              nombres,
              correo: email,
              contrasena: password,
              rol
            });
            BiblioUI.Toast.show("Usuario registrado exitosamente. Ahora puedes iniciar sesión.", "success");
            container.dataset.mode = 'login';
            Login.render(container);
          } catch (err) {
            BiblioUI.Toast.show(err.message, "error");
          }
        } else {
          try {
            const user = BiblioDB.login(email, password);
            BiblioUI.Toast.show(`¡Bienvenido de nuevo, ${user.nombres}!`, "success");
            window.location.hash = "#dashboard";
          } catch (err) {
            BiblioUI.Toast.show(err.message, "error");
          }
        }
      });

      document.getElementById('toggle-auth-mode').addEventListener('click', () => {
        container.dataset.mode = isRegisterMode ? 'login' : 'register';
        Login.render(container);
      });
    }
  };

  // --- VIEW: DASHBOARD ---
  const Dashboard = {
    render(container) {
      if (!checkPermission([1, 2, 3])) return;
      
      const stats = BiblioDB.getDashboardStats();
      const user = BiblioDB.getCurrentUser();

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Panel de Control</h1>
            <p class="subtitle">Bienvenido al sistema BiblioCECAR, ${user.nombres}.</p>
          </div>
          <button class="btn btn-primary" id="refresh-dashboard">🔄 Actualizar Datos</button>
        </div>

        <div class="metrics-grid animate-fade-in">
          <div class="kpi-card glassmorphic">
            <div class="card-icon info">📚</div>
            <div class="card-details">
              <h3>Títulos de Libros</h3>
              <span class="value">${stats.totalBooks}</span>
            </div>
          </div>
          
          <div class="kpi-card glassmorphic">
            <div class="card-icon success">📦</div>
            <div class="card-details">
              <h3>Stock de Inventario</h3>
              <span class="value">${stats.totalStock} uds</span>
            </div>
          </div>

          <div class="kpi-card glassmorphic">
            <div class="card-icon warning">👤</div>
            <div class="card-details">
              <h3>Clientes Registrados</h3>
              <span class="value">${stats.totalClients}</span>
            </div>
          </div>

          <div class="kpi-card glassmorphic">
            <div class="card-icon danger">💰</div>
            <div class="card-details">
              <h3>Facturado</h3>
              <span class="value">$${stats.totalSales.toLocaleString('es-CO')}</span>
            </div>
          </div>
        </div>

        <div class="dashboard-grid animate-fade-in">
          <div class="dashboard-section glassmorphic flex-2">
            <div class="section-header">
              <h2>Historial de Ventas Recientes</h2>
            </div>
            <div class="chart-container">
              ${stats.salesHistory.length === 0 ? `
                <div class="empty-state">No hay ventas registradas recientemente.</div>
              ` : `
                <div class="bar-chart">
                  ${stats.salesHistory.map(h => {
                    const maxVal = Math.max(...stats.salesHistory.map(s => s.total), 1);
                    const percentage = (h.total / maxVal) * 100;
                    return `
                      <div class="bar-wrapper">
                        <div class="bar-value">$${(h.total/1000).toFixed(0)}k</div>
                        <div class="bar" style="height: ${Math.max(15, percentage)}%"></div>
                        <div class="bar-label">${h.fecha.substring(5)}</div>
                      </div>
                    `;
                  }).join('')}
                </div>
              `}
            </div>
          </div>

          <div class="dashboard-section glassmorphic flex-1">
            <div class="section-header">
              <h2>Alertas de Stock Bajo</h2>
              <span class="badge danger">Límite &le; 3</span>
            </div>
            
            <div class="stock-alerts">
              ${stats.lowStockBooks.length === 0 ? `
                <div class="empty-state">Todo el inventario está en niveles óptimos.</div>
              ` : `
                <ul class="alert-list">
                  ${stats.lowStockBooks.map(b => `
                    <li class="alert-item">
                      <div class="alert-info">
                        <span class="book-title">${b.nombre}</span>
                        <span class="book-meta">${b.nivel}</span>
                      </div>
                      <div class="alert-action">
                        <span class="badge ${b.stock === 0 ? 'danger-dark' : 'warning-dark'}">${b.stock} uds</span>
                        <button class="btn btn-icon btn-sm view-book-detail" data-id="${b.id}">👁️</button>
                      </div>
                    </li>
                  `).join('')}
                </ul>
              `}
            </div>
          </div>
        </div>

        <div class="dashboard-shortcuts animate-fade-in">
          <h2>Accesos Rápidos</h2>
          <div class="shortcuts-grid">
            <a href="#books" class="shortcut-item">📚 Catálogo de Libros</a>
            <a href="#clients" class="shortcut-item">👤 Fichero de Clientes</a>
            <a href="#inventory" class="shortcut-item">📦 Estado Inventario</a>
            ${isAllowed([1, 2]) ? `
              <a href="#ingresos" class="shortcut-item">📥 Ingresar Stock</a>
              <a href="#sales" class="shortcut-item">🛒 Registrar Venta</a>
            ` : ''}
          </div>
        </div>
      `;

      // Bind Refresh
      document.getElementById('refresh-dashboard').addEventListener('click', () => {
        Dashboard.render(container);
        BiblioUI.Toast.show("Datos del dashboard actualizados", "success");
      });

      // Bind detail viewers
      container.querySelectorAll('.view-book-detail').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const bookId = parseInt(e.currentTarget.dataset.id);
          showBookDetails(bookId);
        });
      });
    }
  };

  // --- VIEW: USERS (Admin Only) ---
  const Users = {
    render(container) {
      if (!checkPermission([1])) return;

      const renderTable = (filterName = "", filterRole = "") => {
        const users = BiblioDB.getUsers();
        let filtered = users;

        if (filterName) {
          filtered = filtered.filter(u => u.nombres.toLowerCase().includes(filterName.toLowerCase()) || u.correo.toLowerCase().includes(filterName.toLowerCase()));
        }
        if (filterRole) {
          filtered = filtered.filter(u => u.rol === parseInt(filterRole));
        }

        const tableBody = document.getElementById('users-table-body');
        if (!tableBody) return;

        if (filtered.length === 0) {
          tableBody.innerHTML = `<tr><td colspan="6" class="text-center">No se encontraron usuarios.</td></tr>`;
          return;
        }

        tableBody.innerHTML = filtered.map(u => `
          <tr>
            <td>${u.identification || '<em class="dim">No registrada</em>'}</td>
            <td><strong>${u.nombres}</strong></td>
            <td>${u.correo}</td>
            <td><span class="badge badge-role-${u.rol}">${BiblioUI.getRoleName(u.rol)}</span></td>
            <td>
              <span class="badge ${u.estado ? 'badge-success' : 'badge-danger'}">
                ${u.estado ? 'Activo' : 'Inactivo'}
              </span>
            </td>
            <td>
              <div class="table-actions">
                <button class="btn btn-sm btn-outline edit-user" data-id="${u.id}">✏️ Editar</button>
                <button class="btn btn-sm ${u.estado ? 'btn-danger-outline' : 'btn-success-outline'} toggle-user-status" data-id="${u.id}">
                  ${u.estado ? '🚫 Desactivar' : '✅ Activar'}
                </button>
              </div>
            </td>
          </tr>
        `).join('');

        // Re-bind click events
        tableBody.querySelectorAll('.edit-user').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            openUserFormModal(id, () => renderTable(filterName, filterRole));
          });
        });

        tableBody.querySelectorAll('.toggle-user-status').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            try {
              const newStatus = BiblioDB.toggleUserStatus(id);
              BiblioUI.Toast.show(`Usuario ${newStatus ? 'activado' : 'desactivado'} correctamente.`, "info");
              renderTable(filterName, filterRole);
            } catch (err) {
              BiblioUI.Toast.show(err.message, "error");
            }
          });
        });
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Gestión de Usuarios</h1>
            <p class="subtitle">Administra los accesos y roles de la plataforma.</p>
          </div>
          <button class="btn btn-primary" id="btn-create-user">➕ Crear Nuevo Usuario</button>
        </div>

        <div class="filter-panel glassmorphic animate-fade-in">
          <div class="form-group flex-2">
            <label for="search-user-name">Buscar por nombre o correo</label>
            <input type="text" id="search-user-name" placeholder="Ej. Admin, Juan, etc.">
          </div>
          <div class="form-group flex-1">
            <label for="filter-user-role">Filtrar por Rol</label>
            <select id="filter-user-role">
              <option value="">Todos los roles</option>
              <option value="1">Administrador</option>
              <option value="2">Bibliotecario / Operador</option>
              <option value="3">Invitado (Consulta)</option>
            </select>
          </div>
        </div>

        <div class="table-responsive glassmorphic animate-fade-in">
          <table class="table">
            <thead>
              <tr>
                <th>Identificación</th>
                <th>Nombre Completo</th>
                <th>Correo Electrónico</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="users-table-body">
              <!-- Rendered dynamically -->
            </tbody>
          </table>
        </div>
      `;

      // Initial table render
      renderTable();

      // Bind filters
      const nameInput = document.getElementById('search-user-name');
      const roleSelect = document.getElementById('filter-user-role');
      
      const applyFilters = () => {
        renderTable(nameInput.value.trim(), roleSelect.value);
      };

      nameInput.addEventListener('input', applyFilters);
      roleSelect.addEventListener('change', applyFilters);

      // Create User Button
      document.getElementById('btn-create-user').addEventListener('click', () => {
        openUserFormModal(null, applyFilters);
      });
    }
  };

  // Helper Modal form for creating/updating a User
  function openUserFormModal(userId = null, callback) {
    const isEdit = userId !== null;
    let userData = { identification: "", nombres: "", correo: "", rol: 3, estado: true };

    if (isEdit) {
      const user = BiblioDB.getUsers().find(u => u.id === userId);
      if (user) userData = user;
    }

    const modalContent = `
      <form id="modal-user-form" class="modal-form">
        <input type="hidden" id="form-user-id" value="${userId || ''}">
        
        <div class="form-group">
          <label for="form-user-ident">Identificación (Opcional)</label>
          <input type="text" id="form-user-ident" value="${userData.identification}" placeholder="Cédula o ID">
        </div>

        <div class="form-group">
          <label for="form-user-nombres">Nombres Completos</label>
          <input type="text" id="form-user-nombres" value="${userData.nombres}" placeholder="Nombre completo" required>
        </div>

        <div class="form-group">
          <label for="form-user-correo">Correo Electrónico</label>
          <input type="email" id="form-user-correo" value="${userData.correo}" placeholder="correo@cecar.edu.co" required>
        </div>

        ${!isEdit ? `
          <div class="form-group">
            <label for="form-user-pass">Contraseña</label>
            <input type="password" id="form-user-pass" placeholder="Mínimo 6 caracteres" required>
          </div>
        ` : ''}

        <div class="form-group">
          <label for="form-user-rol">Rol asignado</label>
          <select id="form-user-rol">
            <option value="3" ${userData.rol === 3 ? 'selected' : ''}>Invitado (Consulta)</option>
            <option value="2" ${userData.rol === 2 ? 'selected' : ''}>Bibliotecario / Operador</option>
            <option value="1" ${userData.rol === 1 ? 'selected' : ''}>Administrador</option>
          </select>
        </div>
      </form>
    `;

    BiblioUI.Modal.open({
      title: isEdit ? "Editar Usuario" : "Crear Nuevo Usuario",
      content: modalContent,
      footerButtons: [
        {
          text: "Cancelar",
          type: "secondary",
          action: (e, modal) => modal.close()
        },
        {
          text: isEdit ? "Guardar Cambios" : "Crear Usuario",
          type: "primary",
          action: (e, modal) => {
            const form = document.getElementById('modal-user-form');
            if (!form.reportValidity()) return;

            const updatedUser = {
              id: userId,
              identification: document.getElementById('form-user-ident').value.trim(),
              nombres: document.getElementById('form-user-nombres').value.trim(),
              correo: document.getElementById('form-user-correo').value.trim(),
              rol: parseInt(document.getElementById('form-user-rol').value)
            };

            if (!isEdit) {
              updatedUser.contrasena = document.getElementById('form-user-pass').value;
            }

            try {
              BiblioDB.saveUser(updatedUser);
              BiblioUI.Toast.show(isEdit ? "Usuario actualizado correctamente." : "Usuario creado exitosamente.", "success");
              modal.close();
              if (callback) callback();
            } catch (err) {
              BiblioUI.Toast.show(err.message, "error");
            }
          }
        }
      ]
    });
  }

  // --- VIEW: BOOKS ---
  const Books = {
    render(container) {
      if (!checkPermission([1, 2, 3])) return;

      const canWrite = isAllowed([1, 2]);

      const renderGrid = (search = "", level = "", type = "", edition = "") => {
        const books = BiblioDB.getGeneralStock();
        let filtered = books;

        if (search) {
          filtered = filtered.filter(b => b.nombre.toLowerCase().includes(search.toLowerCase()));
        }
        if (level) {
          filtered = filtered.filter(b => b.nivel.toLowerCase().includes(level.toLowerCase()));
        }
        if (type) {
          filtered = filtered.filter(b => b.tipo === parseInt(type));
        }
        if (edition) {
          filtered = filtered.filter(b => b.edicion.toLowerCase().includes(edition.toLowerCase()));
        }

        const grid = document.getElementById('books-grid');
        if (!grid) return;

        if (filtered.length === 0) {
          grid.innerHTML = `<div class="empty-state" style="grid-column: 1/-1;">No se encontraron libros en el catálogo.</div>`;
          return;
        }

        grid.innerHTML = filtered.map(b => {
          const typeLabel = b.tipo === 1 ? 'Ficción/Literatura' : 'Académico/Técnico';
          return `
            <div class="book-card glassmorphic animate-scale-up">
              <div class="book-cover">📖</div>
              <div class="book-details">
                <span class="book-badge">${typeLabel}</span>
                <h3>${b.nombre}</h3>
                <p class="level">Nivel: ${b.nivel || 'General'}</p>
                <p class="edition">${b.edicion || 'Edición estándar'}</p>
                
                <div class="book-footer-info">
                  <div class="price-info">
                    <span class="price">$${b.valorVentaPublico.toLocaleString('es-CO')}</span>
                  </div>
                  <div class="stock-info">
                    <span class="badge ${b.stock === 0 ? 'danger-dark' : b.stock <= 3 ? 'warning-dark' : 'success-dark'}">
                      Stock: ${b.stock} uds
                    </span>
                  </div>
                </div>

                <div class="book-card-actions">
                  <button class="btn btn-sm btn-outline view-details" data-id="${b.id}">🔍 Ver Ficha</button>
                  ${canWrite ? `
                    <button class="btn btn-sm btn-outline edit-book" data-id="${b.id}">✏️ Editar</button>
                  ` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('');

        // Bind clicks
        grid.querySelectorAll('.view-details').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            showBookDetails(id);
          });
        });

        if (canWrite) {
          grid.querySelectorAll('.edit-book').forEach(btn => {
            btn.addEventListener('click', (e) => {
              const id = parseInt(e.currentTarget.dataset.id);
              openBookFormModal(id, () => renderGrid(search, level, type, edition));
            });
          });
        }
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Catálogo de Libros</h1>
            <p class="subtitle">Gestiona y consulta los libros del inventario.</p>
          </div>
          ${canWrite ? `
            <button class="btn btn-primary" id="btn-create-book">➕ Registrar Libro</button>
          ` : ''}
        </div>

        <div class="filter-panel glassmorphic animate-fade-in">
          <div class="form-group flex-2">
            <label for="search-book-name">Buscar por Título</label>
            <input type="text" id="search-book-name" placeholder="Ej. Cien años de soledad...">
          </div>
          <div class="form-group flex-1">
            <label for="search-book-level">Filtrar Nivel</label>
            <input type="text" id="search-book-level" placeholder="Ej. Literatura, Ingeniería...">
          </div>
          <div class="form-group flex-1">
            <label for="search-book-type">Tipo de Libro</label>
            <select id="search-book-type">
              <option value="">Todos</option>
              <option value="1">Ficción/Literatura</option>
              <option value="2">Académico/Técnico</option>
            </select>
          </div>
        </div>

        <div class="books-grid animate-fade-in" id="books-grid">
          <!-- Rendered dynamically -->
        </div>
      `;

      // Initial Render
      renderGrid();

      // Bind filters
      const nameInput = document.getElementById('search-book-name');
      const levelInput = document.getElementById('search-book-level');
      const typeSelect = document.getElementById('search-book-type');

      const applyFilters = () => {
        renderGrid(nameInput.value.trim(), levelInput.value.trim(), typeSelect.value);
      };

      nameInput.addEventListener('input', applyFilters);
      levelInput.addEventListener('input', applyFilters);
      typeSelect.addEventListener('change', applyFilters);

      if (canWrite) {
        document.getElementById('btn-create-book').addEventListener('click', () => {
          openBookFormModal(null, applyFilters);
        });
      }
    }
  };

  // Helper Modal for showing Book Detailed Card (RF2 - Detalle)
  function showBookDetails(bookId) {
    const book = BiblioDB.getGeneralStock().find(b => b.id === bookId);
    if (!book) return;

    const typeLabel = book.tipo === 1 ? 'Ficción / Literatura' : 'Académico / Técnico';

    const detailHtml = `
      <div class="book-detail-sheet">
        <div class="detail-header">
          <span class="cover-big">📖</span>
          <div class="header-text">
            <h2>${book.nombre}</h2>
            <span class="badge badge-role-2">${typeLabel}</span>
          </div>
        </div>
        
        <div class="detail-grid">
          <div class="detail-item"><strong>Categoría/Nivel:</strong> <span>${book.nivel || 'N/A'}</span></div>
          <div class="detail-item"><strong>Edición:</strong> <span>${book.edicion || 'N/A'}</span></div>
          <div class="detail-item"><strong>Stock Total:</strong> 
            <span class="badge ${book.stock === 0 ? 'danger-dark' : book.stock <= 3 ? 'warning-dark' : 'success-dark'}">${book.stock} unidades</span>
          </div>
          <div class="detail-item"><strong>Valor Compra:</strong> <span>$${book.valorCompra.toLocaleString('es-CO')}</span></div>
          <div class="detail-item"><strong>Precio Venta Público:</strong> <span>$${book.valorVentaPublico.toLocaleString('es-CO')}</span></div>
        </div>

        <div class="detail-lots-section">
          <h4>Existencias por Lote:</h4>
          ${book.lots.length === 0 ? `
            <p class="dim text-center">No hay stock disponible en lotes actualmente.</p>
          ` : `
            <table class="table table-sm">
              <thead>
                <tr>
                  <th>Lote</th>
                  <th>Stock en Lote</th>
                </tr>
              </thead>
              <tbody>
                ${book.lots.map(l => `
                  <tr>
                    <td><code>${l.lote}</code></td>
                    <td><strong>${l.stock} uds</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
        </div>
      </div>
    `;

    BiblioUI.Modal.open({
      title: "Ficha Técnica del Libro",
      content: detailHtml,
      footerButtons: [
        {
          text: "Cerrar",
          type: "secondary",
          action: (e, modal) => modal.close()
        }
      ]
    });
  }

  // Helper Modal for creating/updating a book
  function openBookFormModal(bookId = null, callback) {
    const isEdit = bookId !== null;
    let bookData = { nombre: "", nivel: "", tipo: 1, edicion: "", unidades: 0, lote: "", valorCompra: "", valorVentaPublico: "" };

    const lots = BiblioDB.getLots();

    if (isEdit) {
      const book = BiblioDB.getBookDetail(bookId);
      if (book) bookData = book;
    }

    const modalContent = `
      <form id="modal-book-form" class="modal-form">
        <div class="form-group">
          <label for="form-book-nombre">Nombre del Libro</label>
          <input type="text" id="form-book-nombre" value="${bookData.nombre}" placeholder="Título completo" required>
        </div>

        <div class="form-group">
          <label for="form-book-nivel">Nivel / Área de Conocimiento</label>
          <input type="text" id="form-book-nivel" value="${bookData.nivel}" placeholder="Ej. Ingeniería, Literatura Infantil">
        </div>

        <div class="form-row">
          <div class="form-group flex-1">
            <label for="form-book-tipo">Tipo de Libro</label>
            <select id="form-book-tipo">
              <option value="1" ${bookData.tipo === 1 ? 'selected' : ''}>Ficción</option>
              <option value="2" ${bookData.tipo === 2 ? 'selected' : ''}>Educativo/Técnico</option>
            </select>
          </div>
          <div class="form-group flex-1">
            <label for="form-book-edicion">Edición</label>
            <input type="text" id="form-book-edicion" value="${bookData.edicion}" placeholder="Ej. 3ra Edición">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group flex-1">
            <label for="form-book-lote">Lote Asociado</label>
            <div style="display: flex; gap: 8px;">
              <select id="form-book-lote" style="flex: 1;" required>
                <option value="">Seleccione Lote</option>
                ${lots.map(l => `<option value="${l}" ${bookData.lote === l ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
              <button type="button" class="btn btn-outline" id="btn-quick-add-lot" style="padding: 0 10px;">🏷️+</button>
            </div>
          </div>
          <div class="form-group flex-1">
            <label for="form-book-unidades">Unidades Iniciales</label>
            <input type="number" id="form-book-unidades" value="${bookData.unidades}" min="0" ${isEdit ? 'disabled' : ''} placeholder="Stock inicial">
            ${isEdit ? '<small class="dim">El stock se actualiza mediante Ingresos o Ventas.</small>' : ''}
          </div>
        </div>

        <div class="form-row">
          <div class="form-group flex-1">
            <label for="form-book-compra">Valor de Compra ($)</label>
            <input type="number" step="0.01" min="0" id="form-book-compra" value="${bookData.valorCompra}" placeholder="0.00" required>
          </div>
          <div class="form-group flex-1">
            <label for="form-book-venta">Valor Venta Público ($)</label>
            <input type="number" step="0.01" min="0" id="form-book-venta" value="${bookData.valorVentaPublico}" placeholder="0.00" required>
          </div>
        </div>
      </form>
    `;

    BiblioUI.Modal.open({
      title: isEdit ? "Modificar Datos de Libro" : "Registrar Nuevo Libro en Catálogo",
      content: modalContent,
      footerButtons: [
        {
          text: "Cancelar",
          type: "secondary",
          action: (e, modal) => modal.close()
        },
        {
          text: isEdit ? "Actualizar" : "Registrar",
          type: "primary",
          action: (e, modal) => {
            const form = document.getElementById('modal-book-form');
            if (!form.reportValidity()) return;

            const record = {
              id: bookId,
              nombre: document.getElementById('form-book-nombre').value.trim(),
              nivel: document.getElementById('form-book-nivel').value.trim(),
              tipo: parseInt(document.getElementById('form-book-tipo').value),
              edicion: document.getElementById('form-book-edicion').value.trim(),
              lote: document.getElementById('form-book-lote').value,
              unidades: parseInt(document.getElementById('form-book-unidades').value) || 0,
              valorCompra: parseFloat(document.getElementById('form-book-compra').value),
              valorVentaPublico: parseFloat(document.getElementById('form-book-venta').value)
            };

            try {
              BiblioDB.saveBook(record);
              BiblioUI.Toast.show(isEdit ? "Catálogo actualizado." : "Libro catalogado con éxito.", "success");
              modal.close();
              if (callback) callback();
            } catch (err) {
              BiblioUI.Toast.show(err.message, "error");
            }
          }
        }
      ]
    });

    // Quick add lot button listener
    document.getElementById('btn-quick-add-lot').addEventListener('click', () => {
      const lotName = prompt("Ingrese el identificador para el nuevo Lote:");
      if (lotName) {
        try {
          const registered = BiblioDB.saveLot(lotName);
          const select = document.getElementById('form-book-lote');
          const opt = document.createElement('option');
          opt.value = registered;
          opt.innerText = registered;
          opt.selected = true;
          select.appendChild(opt);
          BiblioUI.Toast.show(`Lote "${registered}" creado e inserción automática.`, "success");
        } catch (err) {
          alert(err.message);
        }
      }
    });
  }

  // --- VIEW: CLIENTS ---
  const Clients = {
    render(container) {
      if (!checkPermission([1, 2, 3])) return;

      const canWrite = isAllowed([1, 2]);

      const renderTable = (searchName = "") => {
        const clients = BiblioDB.getClients();
        let filtered = clients;

        if (searchName) {
          filtered = filtered.filter(c => c.nombres.toLowerCase().includes(searchName.toLowerCase()) || c.identification.includes(searchName));
        }

        const tbody = document.getElementById('clients-table-body');
        if (!tbody) return;

        if (filtered.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" class="text-center">No se encontraron clientes.</td></tr>`;
          return;
        }

        tbody.innerHTML = filtered.map(c => `
          <tr>
            <td><code>${c.identification}</code></td>
            <td><strong>${c.nombres}</strong></td>
            <td>${c.correo}</td>
            <td>${c.celular || '<em class="dim">N/D</em>'}</td>
            <td>
              <div class="table-actions">
                <button class="btn btn-sm btn-outline view-client-detail" data-ident="${c.identification}">👁️ Ficha</button>
                ${canWrite ? `
                  <button class="btn btn-sm btn-outline edit-client" data-ident="${c.identification}">✏️ Editar</button>
                ` : ''}
              </div>
            </td>
          </tr>
        `).join('');

        // Bind clicks
        tbody.querySelectorAll('.view-client-detail').forEach(btn => {
          btn.addEventListener('click', (e) => {
            showClientDetails(e.currentTarget.dataset.ident);
          });
        });

        if (canWrite) {
          tbody.querySelectorAll('.edit-client').forEach(btn => {
            btn.addEventListener('click', (e) => {
              openClientFormModal(e.currentTarget.dataset.ident, () => renderTable(searchName));
            });
          });
        }
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Fichero de Clientes</h1>
            <p class="subtitle">Administra los datos de los usuarios solicitantes y compradores.</p>
          </div>
          ${canWrite ? `
            <button class="btn btn-primary" id="btn-create-client">➕ Registrar Cliente</button>
          ` : ''}
        </div>

        <div class="filter-panel glassmorphic animate-fade-in">
          <div class="form-group flex-1">
            <label for="search-client-name">Buscar por Nombre o Identificación</label>
            <input type="text" id="search-client-name" placeholder="Ej. Juan Pérez o 9876...">
          </div>
        </div>

        <div class="table-responsive glassmorphic animate-fade-in">
          <table class="table">
            <thead>
              <tr>
                <th>Identificación</th>
                <th>Nombre Completo</th>
                <th>Correo Electrónico</th>
                <th>Celular</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="clients-table-body">
              <!-- Rendered dynamically -->
            </tbody>
          </table>
        </div>
      `;

      renderTable();

      const nameInput = document.getElementById('search-client-name');
      nameInput.addEventListener('input', () => renderTable(nameInput.value.trim()));

      if (canWrite) {
        document.getElementById('btn-create-client').addEventListener('click', () => {
          openClientFormModal(null, () => renderTable(nameInput.value.trim()));
        });
      }
    }
  };

  // Helper Modal: Detailed customer lookup (RF3 - Detalle por id)
  function showClientDetails(ident) {
    const client = BiblioDB.getClientDetail(ident);
    if (!client) return;

    // Fetch transactions
    const sales = BiblioDB.getSales().filter(s => s.clienteIdentificacion === ident);

    const modalHtml = `
      <div class="client-detail-sheet">
        <div class="detail-header">
          <div class="avatar-large">${client.nombres.charAt(0).toUpperCase()}</div>
          <div>
            <h2>${client.nombres}</h2>
            <p class="dim">Identificación: ${client.identification}</p>
          </div>
        </div>

        <div class="detail-grid">
          <div class="detail-item"><strong>Correo Electrónico:</strong> <span>${client.correo}</span></div>
          <div class="detail-item"><strong>Teléfono Celular:</strong> <span>${client.celular || 'No registrado'}</span></div>
          <div class="detail-item"><strong>Fecha de Nacimiento:</strong> <span>${client.fechaNacimiento || 'No registrada'}</span></div>
          <div class="detail-item"><strong>Compras Históricas:</strong> <span>${sales.length} compras</span></div>
        </div>

        <div class="detail-sales-history">
          <h4>Historial de Compras:</h4>
          ${sales.length === 0 ? `
            <p class="dim text-center">Este cliente no ha registrado compras.</p>
          ` : `
            <table class="table table-sm">
              <thead>
                <tr>
                  <th>Venta</th>
                  <th>Fecha</th>
                  <th>Total Pagado</th>
                </tr>
              </thead>
              <tbody>
                ${sales.map(s => `
                  <tr>
                    <td><code>${s.comprobante}</code></td>
                    <td>${s.fecha}</td>
                    <td><strong>$${s.total.toLocaleString('es-CO')}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          `}
        </div>
      </div>
    `;

    BiblioUI.Modal.open({
      title: "Detalle de Cliente",
      content: modalHtml,
      footerButtons: [
        {
          text: "Cerrar",
          type: "secondary",
          action: (e, modal) => modal.close()
        }
      ]
    });
  }

  // Helper Modal: Create/Edit Client
  function openClientFormModal(ident = null, callback) {
    const isEdit = ident !== null;
    let clientData = { identification: "", nombres: "", correo: "", celular: "", fechaNacimiento: "" };

    if (isEdit) {
      const client = BiblioDB.getClientDetail(ident);
      if (client) clientData = client;
    }

    const modalContent = `
      <form id="modal-client-form" class="modal-form">
        <div class="form-group">
          <label for="form-client-ident">Documento de Identidad (Identificación)</label>
          <input type="text" id="form-client-ident" value="${clientData.identification}" placeholder="Identificación única" required ${isEdit ? 'disabled' : ''}>
        </div>

        <div class="form-group">
          <label for="form-client-nombres">Nombres Completos</label>
          <input type="text" id="form-client-nombres" value="${clientData.nombres}" placeholder="Ej. María Camila Restrepo" required>
        </div>

        <div class="form-group">
          <label for="form-client-correo">Correo Electrónico</label>
          <input type="email" id="form-client-correo" value="${clientData.correo}" placeholder="ejemplo@correo.com" required>
        </div>

        <div class="form-row">
          <div class="form-group flex-1">
            <label for="form-client-celular">Teléfono Celular</label>
            <input type="tel" id="form-client-celular" value="${clientData.celular}" placeholder="Número de contacto">
          </div>
          <div class="form-group flex-1">
            <label for="form-client-born">Fecha de Nacimiento</label>
            <input type="date" id="form-client-born" value="${clientData.fechaNacimiento}">
          </div>
        </div>
      </form>
    `;

    BiblioUI.Modal.open({
      title: isEdit ? "Actualizar Ficha de Cliente" : "Registrar Nuevo Cliente",
      content: modalContent,
      footerButtons: [
        {
          text: "Cancelar",
          type: "secondary",
          action: (e, modal) => modal.close()
        },
        {
          text: isEdit ? "Actualizar Datos" : "Registrar",
          type: "primary",
          action: (e, modal) => {
            const form = document.getElementById('modal-client-form');
            if (!form.reportValidity()) return;

            const clientRecord = {
              isEdit: isEdit,
              identification: document.getElementById('form-client-ident').value.trim(),
              nombres: document.getElementById('form-client-nombres').value.trim(),
              correo: document.getElementById('form-client-correo').value.trim(),
              celular: document.getElementById('form-client-celular').value.trim(),
              fechaNacimiento: document.getElementById('form-client-born').value
            };

            try {
              BiblioDB.saveClient(clientRecord);
              BiblioUI.Toast.show(isEdit ? "Ficha de cliente actualizada." : "Cliente ingresado con éxito.", "success");
              modal.close();
              if (callback) callback();
            } catch (err) {
              BiblioUI.Toast.show(err.message, "error");
            }
          }
        }
      ]
    });
  }

  // --- VIEW: INVENTORY ---
  const Inventory = {
    render(container) {
      if (!checkPermission([1, 2, 3])) return;

      const renderStockTable = (searchLot = "") => {
        const list = BiblioDB.getInventoryByLote();
        let filtered = list;

        if (searchLot) {
          filtered = filtered.filter(i => i.lote.toLowerCase().includes(searchLot.toLowerCase()) || i.nombre.toLowerCase().includes(searchLot.toLowerCase()));
        }

        const tbody = document.getElementById('inventory-table-body');
        if (!tbody) return;

        if (filtered.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" class="text-center">No hay lotes que coincidan con la búsqueda.</td></tr>`;
          return;
        }

        tbody.innerHTML = filtered.map(item => `
          <tr>
            <td><code>${item.lote}</code></td>
            <td><strong>${item.nombre}</strong></td>
            <td><span class="badge ${item.tipo === 1 ? 'badge-role-3' : 'badge-role-2'}">${item.tipo === 1 ? 'Ficción' : 'Académico'}</span></td>
            <td>
              <span class="badge ${item.stock === 0 ? 'danger-dark' : item.stock <= 3 ? 'warning-dark' : 'success-dark'}">
                ${item.stock} uds
              </span>
            </td>
            <td>$${item.valorVenta.toLocaleString('es-CO')}</td>
          </tr>
        `).join('');
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Control de Inventario</h1>
            <p class="subtitle">Verifique el stock disponible consolidado o filtrado por lote (existencias).</p>
          </div>
        </div>

        <div class="filter-panel glassmorphic animate-fade-in">
          <div class="form-group flex-1">
            <label for="search-inventory-lot">Filtrar por Lote o Nombre del Libro</label>
            <input type="text" id="search-inventory-lot" placeholder="Ej. LOTE-2026A o Cien años...">
          </div>
        </div>

        <div class="table-responsive glassmorphic animate-fade-in">
          <table class="table">
            <thead>
              <tr>
                <th>Lote del Libro</th>
                <th>Nombre del Libro</th>
                <th>Tipo</th>
                <th>Stock Disponible</th>
                <th>Precio al Público</th>
              </tr>
            </thead>
            <tbody id="inventory-table-body">
              <!-- Dynamic content -->
            </tbody>
          </table>
        </div>
      `;

      renderStockTable();

      const searchInput = document.getElementById('search-inventory-lot');
      searchInput.addEventListener('input', () => renderStockTable(searchInput.value.trim()));
    }
  };

  // --- VIEW: INGRESOS DE INVENTARIO (Administrador/Bibliotecario) ---
  const Ingresos = {
    render(container) {
      if (!checkPermission([1, 2])) return;

      const books = BiblioDB.getBooks();
      const lots = BiblioDB.getLots();

      const renderHistory = (searchBookId = "", searchLot = "", startDate = "", endDate = "") => {
        const entries = BiblioDB.getEntries();
        let filtered = entries;

        if (searchBookId) {
          filtered = filtered.filter(e => e.libroId === parseInt(searchBookId));
        }
        if (searchLot) {
          filtered = filtered.filter(e => e.lote.toLowerCase().includes(searchLot.toLowerCase()));
        }
        if (startDate) {
          filtered = filtered.filter(e => e.fecha >= startDate);
        }
        if (endDate) {
          filtered = filtered.filter(e => e.fecha <= endDate);
        }

        const tbody = document.getElementById('ingresos-table-body');
        if (!tbody) return;

        if (filtered.length === 0) {
          tbody.innerHTML = `<tr><td colspan="6" class="text-center">No se encontraron registros de ingresos.</td></tr>`;
          return;
        }

        tbody.innerHTML = filtered.map(e => {
          const bookObj = books.find(b => b.id === e.libroId);
          const bookName = bookObj ? bookObj.nombre : 'Libro Desconocido';
          return `
            <tr>
              <td>${e.fecha}</td>
              <td><strong>${bookName}</strong></td>
              <td><code>${e.lote}</code></td>
              <td>${e.unidades} uds</td>
              <td>$${e.valorCompra.toLocaleString('es-CO')}</td>
              <td>$${e.valorVentaPublico.toLocaleString('es-CO')}</td>
            </tr>
          `;
        }).join('');
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Ingresos de Inventario</h1>
            <p class="subtitle">Registra compras de lotes de libros e incrementa las existencias en catálogo.</p>
          </div>
        </div>

        <div class="grid-form-list">
          <!-- Register Form -->
          <div class="form-container glassmorphic animate-fade-in">
            <h2>Nuevo Registro de Ingreso</h2>
            <form id="ingreso-form" class="standard-form">
              <div class="form-group">
                <label for="ingreso-libro">Seleccione el Libro</label>
                <select id="ingreso-libro" required>
                  <option value="">-- Seleccionar Libro --</option>
                  ${books.map(b => `<option value="${b.id}">${b.nombre} (Ed: ${b.edicion || 'Standard'})</option>`).join('')}
                </select>
              </div>

              <div class="form-row">
                <div class="form-group flex-1">
                  <label for="ingreso-lote">Lote de Entrega</label>
                  <select id="ingreso-lote" required>
                    <option value="">-- Seleccionar Lote --</option>
                    ${lots.map(l => `<option value="${l}">${l}</option>`).join('')}
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label for="ingreso-unidades">Cantidad (Unidades)</label>
                  <input type="number" id="ingreso-unidades" min="1" placeholder="Ej. 10" required>
                </div>
              </div>

              <div class="form-row">
                <div class="form-group flex-1">
                  <label for="ingreso-costo">Costo de Compra (Unidad)</label>
                  <input type="number" step="0.01" min="0" id="ingreso-costo" placeholder="Valor compra" required>
                </div>
                <div class="form-group flex-1">
                  <label for="ingreso-venta">Valor de Venta (Público)</label>
                  <input type="number" step="0.01" min="0" id="ingreso-venta" placeholder="Valor venta público" required>
                </div>
              </div>

              <div class="form-group">
                <label for="ingreso-fecha">Fecha de Ingreso</label>
                <input type="date" id="ingreso-fecha" value="${new Date().toISOString().split('T')[0]}" required>
              </div>

              <button type="submit" class="btn btn-primary btn-block">📥 Registrar Ingreso a Bodega</button>
            </form>
          </div>

          <!-- History Lists -->
          <div class="history-container glassmorphic animate-fade-in">
            <h2>Historial de Entradas</h2>
            
            <div class="filter-panel-small">
              <div class="form-group">
                <select id="filter-ingreso-libro">
                  <option value="">Filtrar por libro...</option>
                  ${books.map(b => `<option value="${b.id}">${b.nombre}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <input type="text" id="filter-ingreso-lote" placeholder="Lote...">
              </div>
              <div class="form-group">
                <input type="date" id="filter-ingreso-start" placeholder="Desde...">
              </div>
            </div>

            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Libro</th>
                    <th>Lote</th>
                    <th>Uds</th>
                    <th>Costo</th>
                    <th>PVP</th>
                  </tr>
                </thead>
                <tbody id="ingresos-table-body">
                  <!-- Dynamic rows -->
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      renderHistory();

      // Submit handle
      document.getElementById('ingreso-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const data = {
          libroId: document.getElementById('ingreso-libro').value,
          lote: document.getElementById('ingreso-lote').value,
          unidades: document.getElementById('ingreso-unidades').value,
          valorCompra: document.getElementById('ingreso-costo').value,
          valorVentaPublico: document.getElementById('ingreso-venta').value,
          fecha: document.getElementById('ingreso-fecha').value
        };

        try {
          BiblioDB.saveEntry(data);
          BiblioUI.Toast.show("Inventario incrementado con éxito", "success");
          
          // Clear inputs
          document.getElementById('ingreso-unidades').value = "";
          document.getElementById('ingreso-costo').value = "";
          document.getElementById('ingreso-venta').value = "";
          
          // Re-render historical list and reload lists
          renderHistory();
        } catch (err) {
          BiblioUI.Toast.show(err.message, "error");
        }
      });

      // Filter events
      const filterBook = document.getElementById('filter-ingreso-libro');
      const filterLote = document.getElementById('filter-ingreso-lote');
      const filterStart = document.getElementById('filter-ingreso-start');

      const applyFilters = () => {
        renderHistory(filterBook.value, filterLote.value.trim(), filterStart.value);
      };

      filterBook.addEventListener('change', applyFilters);
      filterLote.addEventListener('input', applyFilters);
      filterStart.addEventListener('change', applyFilters);
    }
  };

  // --- VIEW: SALES SYSTEM (RF6 - Ventas) ---
  const Sales = {
    render(container) {
      if (!checkPermission([1, 2])) return;

      const clients = BiblioDB.getClients();
      const inventory = BiblioDB.getInventoryByLote(); // lists books and lots having positive stock

      // Cart session memory for POS
      let cart = [];

      // Calculate checkout values
      const updateCartUI = () => {
        const cartTbody = document.getElementById('cart-items-body');
        if (!cartTbody) return;

        if (cart.length === 0) {
          cartTbody.innerHTML = `<tr><td colspan="5" class="text-center dim">El carrito está vacío. Agregue libros.</td></tr>`;
          document.getElementById('checkout-total').innerText = "$0";
          return;
        }

        let total = 0;
        cartTbody.innerHTML = cart.map((item, idx) => {
          const sub = item.cantidad * item.precio;
          total += sub;
          return `
            <tr>
              <td><strong>${item.nombre}</strong></td>
              <td><code>${item.lote}</code></td>
              <td>$${item.precio.toLocaleString('es-CO')}</td>
              <td>
                <input type="number" class="cart-qty-input" data-index="${idx}" min="1" max="${item.maxStock}" value="${item.cantidad}" style="width: 60px; padding: 4px;">
                <span style="font-size: 0.8rem; display:block;" class="dim">Máx: ${item.maxStock}</span>
              </td>
              <td>$${sub.toLocaleString('es-CO')}</td>
              <td>
                <button class="btn btn-icon btn-sm remove-cart-item" data-index="${idx}">❌</button>
              </td>
            </tr>
          `;
        }).join('');

        document.getElementById('checkout-total').innerText = `$${total.toLocaleString('es-CO')}`;

        // Bind update inputs
        cartTbody.querySelectorAll('.cart-qty-input').forEach(input => {
          input.addEventListener('change', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            const val = parseInt(e.currentTarget.value);
            const max = parseInt(e.currentTarget.max);

            if (isNaN(val) || val <= 0) {
              cart[index].cantidad = 1;
            } else if (val > max) {
              BiblioUI.Toast.show(`Stock insuficiente en lote. Solo disponible ${max} unidades.`, "warning");
              cart[index].cantidad = max;
            } else {
              cart[index].cantidad = val;
            }
            updateCartUI();
          });
        });

        // Bind deletes
        cartTbody.querySelectorAll('.remove-cart-item').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const index = parseInt(e.currentTarget.dataset.index);
            cart.splice(index, 1);
            updateCartUI();
          });
        });
      };

      const renderSalesHistory = (searchClient = "", searchBookId = "", startDate = "") => {
        const sales = BiblioDB.getSales();
        const clientsList = BiblioDB.getClients();
        const booksList = BiblioDB.getBooks();

        let filtered = sales;

        if (searchClient) {
          filtered = filtered.filter(s => {
            const clObj = clientsList.find(c => c.identification === s.clienteIdentificacion);
            return s.clienteIdentificacion.includes(searchClient) || (clObj && clObj.nombres.toLowerCase().includes(searchClient.toLowerCase()));
          });
        }
        if (searchBookId) {
          filtered = filtered.filter(s => s.items.some(it => it.libroId === parseInt(searchBookId)));
        }
        if (startDate) {
          filtered = filtered.filter(s => s.fecha >= startDate);
        }

        const tbody = document.getElementById('history-sales-tbody');
        if (!tbody) return;

        if (filtered.length === 0) {
          tbody.innerHTML = `<tr><td colspan="5" class="text-center">No se encontraron comprobantes de venta.</td></tr>`;
          return;
        }

        tbody.innerHTML = filtered.map(s => {
          const clientObj = clientsList.find(c => c.identification === s.clienteIdentificacion);
          const clientName = clientObj ? clientObj.nombres : 'Cliente Desconocido';
          return `
            <tr>
              <td><code>${s.comprobante}</code></td>
              <td>${s.fecha}</td>
              <td>${clientName}</td>
              <td>$${s.total.toLocaleString('es-CO')}</td>
              <td>
                <button class="btn btn-sm btn-outline view-invoice" data-id="${s.id}">👁️ Ver Recibo</button>
              </td>
            </tr>
          `;
        }).join('');

        // Bind clicks
        tbody.querySelectorAll('.view-invoice').forEach(btn => {
          btn.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            showSaleInvoiceModal(id);
          });
        });
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Facturación de Ventas</h1>
            <p class="subtitle">Registra salidas y compras de libros de clientes con deducción de stock.</p>
          </div>
        </div>

        <div class="grid-form-list sales-wrapper">
          
          <!-- Terminal checkout -->
          <div class="pos-terminal glassmorphic animate-fade-in">
            <h2>Punto de Venta (POS)</h2>
            <form id="pos-billing-form" class="standard-form">
              <div class="form-row">
                <div class="form-group flex-2">
                  <label for="pos-cliente">Seleccione Cliente</label>
                  <select id="pos-cliente" required>
                    <option value="">-- Seleccionar Cliente --</option>
                    ${clients.map(c => `<option value="${c.identification}">${c.nombres} (C.C. ${c.identification})</option>`).join('')}
                  </select>
                </div>
                <div class="form-group flex-1">
                  <label for="pos-comprobante">N° Comprobante</label>
                  <input type="text" id="pos-comprobante" placeholder="Ej. VTA-0005" required>
                </div>
              </div>

              <!-- Cart Adder Subform -->
              <div class="cart-adder-subform">
                <h3>Agregar Artículo</h3>
                <div class="adder-row">
                  <div class="form-group flex-2">
                    <label for="pos-select-book">Libro - Lote disponible</label>
                    <select id="pos-select-book">
                      <option value="">-- Buscar Libro/Lote --</option>
                      ${inventory.filter(i => i.stock > 0).map(i => `
                        <option value="${i.libroId}_${i.lote}" data-id="${i.libroId}" data-lote="${i.lote}" data-stock="${i.stock}" data-price="${i.valorVenta}" data-name="${i.nombre}">
                          ${i.nombre} - Lote: ${i.lote} (Stock: ${i.stock} uds) - $${i.valorVenta.toLocaleString('es-CO')}
                        </option>
                      `).join('')}
                    </select>
                  </div>
                  <div class="form-group flex-1" style="max-width: 90px;">
                    <label for="pos-qty">Cantidad</label>
                    <input type="number" id="pos-qty" min="1" value="1">
                  </div>
                  <button type="button" class="btn btn-outline" id="btn-add-item-cart">➕ Agregar</button>
                </div>
              </div>

              <!-- Cart Listing Table -->
              <div class="cart-list-wrapper">
                <table class="table table-sm">
                  <thead>
                    <tr>
                      <th>Libro</th>
                      <th>Lote</th>
                      <th>Precio Unit.</th>
                      <th>Cant.</th>
                      <th>Subtotal</th>
                      <th>Eliminar</th>
                    </tr>
                  </thead>
                  <tbody id="cart-items-body">
                    <!-- Dynamic -->
                  </tbody>
                </table>
              </div>

              <div class="checkout-footer">
                <div class="observations-box form-group">
                  <label for="pos-observaciones">Observaciones / Comentario</label>
                  <textarea id="pos-observaciones" placeholder="Escriba comentarios de la venta..." rows="2"></textarea>
                </div>
                <div class="total-summary">
                  <span class="label">Total Facturado:</span>
                  <span class="value" id="checkout-total">$0</span>
                </div>
              </div>

              <button type="submit" class="btn btn-success btn-block" style="margin-top: 15px;">🛒 Finalizar Venta e Imprimir Comprobante</button>
            </form>
          </div>

          <!-- Sales History logs -->
          <div class="sales-history glassmorphic animate-fade-in">
            <h2>Historial de Transacciones</h2>
            
            <div class="filter-panel-small">
              <div class="form-group flex-2">
                <input type="text" id="filter-sales-client" placeholder="Buscar por cliente...">
              </div>
              <div class="form-group flex-1">
                <input type="date" id="filter-sales-date">
              </div>
            </div>

            <div class="table-responsive" style="max-height: 450px; overflow-y: auto;">
              <table class="table table-sm">
                <thead>
                  <tr>
                    <th>Comprobante</th>
                    <th>Fecha</th>
                    <th>Cliente</th>
                    <th>Total</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody id="history-sales-tbody">
                  <!-- Dynamic -->
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      // Suggest clean voucher number
      const count = BiblioDB.getSales().length + 1;
      document.getElementById('pos-comprobante').value = `VTA-${String(count).padStart(4, '0')}`;

      updateCartUI();
      renderSalesHistory();

      // Adder events
      document.getElementById('btn-add-item-cart').addEventListener('click', () => {
        const bookSelect = document.getElementById('pos-select-book');
        const selectedOpt = bookSelect.options[bookSelect.selectedIndex];
        
        if (!selectedOpt.value) {
          BiblioUI.Toast.show("Por favor seleccione un libro con stock.", "warning");
          return;
        }

        const libroId = parseInt(selectedOpt.dataset.id);
        const lote = selectedOpt.dataset.lote;
        const nombre = selectedOpt.dataset.name;
        const precio = parseFloat(selectedOpt.dataset.price);
        const maxStock = parseInt(selectedOpt.dataset.stock);
        const cantidad = parseInt(document.getElementById('pos-qty').value);

        if (isNaN(cantidad) || cantidad <= 0) {
          BiblioUI.Toast.show("Cantidad inválida.", "warning");
          return;
        }

        if (cantidad > maxStock) {
          BiblioUI.Toast.show(`Stock insuficiente. Solo quedan ${maxStock} unidades.`, "error");
          return;
        }

        // Check if already in cart
        const existingIdx = cart.findIndex(c => c.libroId === libroId && c.lote === lote);
        if (existingIdx !== -1) {
          const totalNew = cart[existingIdx].cantidad + cantidad;
          if (totalNew > maxStock) {
            BiblioUI.Toast.show(`No puedes sobrepasar el stock del lote (${maxStock}).`, "error");
            cart[existingIdx].cantidad = maxStock;
          } else {
            cart[existingIdx].cantidad = totalNew;
          }
        } else {
          cart.push({
            libroId,
            lote,
            nombre,
            precio,
            cantidad,
            maxStock
          });
        }

        // Clear subform inputs
        bookSelect.selectedIndex = 0;
        document.getElementById('pos-qty').value = "1";

        updateCartUI();
      });

      // Submit POS checkout
      document.getElementById('pos-billing-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (cart.length === 0) {
          BiblioUI.Toast.show("Agregue al menos un libro al carrito.", "warning");
          return;
        }

        const checkoutData = {
          clienteIdentificacion: document.getElementById('pos-cliente').value,
          comprobante: document.getElementById('pos-comprobante').value.trim().toUpperCase(),
          observaciones: document.getElementById('pos-observaciones').value.trim(),
          items: cart.map(c => ({
            libroId: c.libroId,
            lote: c.lote,
            cantidad: c.cantidad
          })),
          fecha: new Date().toISOString().split('T')[0]
        };

        try {
          const createdSale = BiblioDB.saveSale(checkoutData);
          BiblioUI.Toast.show("Venta procesada con éxito", "success");
          
          // Clear cart
          cart = [];
          updateCartUI();
          
          // Clear forms
          document.getElementById('pos-cliente').selectedIndex = 0;
          document.getElementById('pos-observaciones').value = "";
          
          // Refresh voucher increment
          const currentCount = BiblioDB.getSales().length + 1;
          document.getElementById('pos-comprobante').value = `VTA-${String(currentCount).padStart(4, '0')}`;
          
          // Reload page inputs for stocks
          Sales.render(container);
          
          // Render receipt modal directly
          showSaleInvoiceModal(createdSale.id);
        } catch (err) {
          BiblioUI.Toast.show(err.message, "error");
        }
      });

      // History filters
      const historyClientInput = document.getElementById('filter-sales-client');
      const historyDateInput = document.getElementById('filter-sales-date');

      const applyHistoryFilters = () => {
        renderSalesHistory(historyClientInput.value.trim(), "", historyDateInput.value);
      };

      historyClientInput.addEventListener('input', applyHistoryFilters);
      historyDateInput.addEventListener('change', applyHistoryFilters);
    }
  };

  // Helper Modal: Printable invoice visual sheet (RF6 - Comprobante detalle)
  function showSaleInvoiceModal(saleId) {
    const sale = BiblioDB.getSales().find(s => s.id === saleId);
    if (!sale) return;

    const client = BiblioDB.getClientDetail(sale.clienteIdentificacion);
    const books = BiblioDB.getBooks();

    const invoiceHtml = `
      <div class="invoice-sheet" id="printable-receipt">
        <div class="invoice-banner">
          <h3>BIBLIOCECAR - COMPROBANTE DE COMPRA</h3>
          <span class="voucher-number">${sale.comprobante}</span>
        </div>
        
        <div class="invoice-meta-grid">
          <div><strong>Fecha Emisión:</strong> <span>${sale.fecha}</span></div>
          <div><strong>Cliente:</strong> <span>${client ? client.nombres : 'Público General'}</span></div>
          <div><strong>Identificación:</strong> <span>${sale.clienteIdentificacion}</span></div>
          <div><strong>Correo:</strong> <span>${client ? client.correo : 'N/A'}</span></div>
        </div>

        <table class="table table-sm invoice-table">
          <thead>
            <tr>
              <th>Libro</th>
              <th>Lote</th>
              <th>Cant.</th>
              <th>PVP Unit</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items.map(item => {
              const bookObj = books.find(b => b.id === item.libroId);
              const sub = item.cantidad * item.precioUnitario;
              return `
                <tr>
                  <td>${bookObj ? bookObj.nombre : 'Libro Desconocido'}</td>
                  <td><code>${item.lote}</code></td>
                  <td>${item.cantidad}</td>
                  <td>$${item.precioUnitario.toLocaleString('es-CO')}</td>
                  <td><strong>$${sub.toLocaleString('es-CO')}</strong></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>

        <div class="invoice-summary-box">
          ${sale.observaciones ? `
            <div class="observations-print">
              <strong>Notas:</strong>
              <p>${sale.observaciones}</p>
            </div>
          ` : '<div></div>'}
          <div class="invoice-total">
            <span class="label">Total Facturado:</span>
            <span class="price-val">$${sale.total.toLocaleString('es-CO')}</span>
          </div>
        </div>
        
        <div class="invoice-footer">
          <p>¡Gracias por su visita y uso de la Biblioteca CECAR!</p>
          <small class="dim">Generado electrónicamente.</small>
        </div>
      </div>
    `;

    BiblioUI.Modal.open({
      title: "Recibo de Venta",
      content: invoiceHtml,
      footerButtons: [
        {
          text: "🖨️ Imprimir",
          type: "primary",
          action: () => {
            const printContent = document.getElementById('printable-receipt').innerHTML;
            const originalContent = document.body.innerHTML;
            
            // Minimal local page replacement for print
            document.body.innerHTML = `
              <style>
                body { background: white; color: black; font-family: sans-serif; padding: 20px; }
                .invoice-sheet { max-width: 600px; margin: 0 auto; border: 1px solid #ddd; padding: 20px; border-radius: 4px; }
                .invoice-banner { display:flex; justify-content:space-between; border-bottom: 2px solid #333; padding-bottom: 10px; }
                .invoice-meta-grid { display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin: 20px 0; font-size: 0.9em; }
                .invoice-table { width:100%; border-collapse: collapse; margin-top:20px; }
                .invoice-table th, .invoice-table td { border: 1px solid #ddd; padding:8px; text-align:left; }
                .invoice-summary-box { display:flex; justify-content:space-between; margin-top:20px; }
                .invoice-total { text-align:right; font-size:1.2em; font-weight:bold; }
                .invoice-footer { text-align:center; margin-top:30px; border-top:1px dashed #ccc; padding-top:15px; font-size:0.8em; }
              </style>
              <div>${printContent}</div>
            `;
            window.print();
            
            // Reload page on close to restore view state
            window.location.reload();
          }
        },
        {
          text: "Cerrar",
          type: "secondary",
          action: (e, modal) => modal.close()
        }
      ]
    });
  }

  // --- VIEW: LOTS (Lotes - RF8) ---
  const Lots = {
    render(container) {
      if (!checkPermission([1, 2, 3])) return;

      const canWrite = isAllowed([1, 2]);

      const renderLotsList = () => {
        const lots = BiblioDB.getLots();
        const tbody = document.getElementById('lots-table-body');
        if (!tbody) return;

        if (lots.length === 0) {
          tbody.innerHTML = `<tr><td colspan="2" class="text-center dim">No hay lotes registrados.</td></tr>`;
          return;
        }

        tbody.innerHTML = lots.map(l => `
          <tr>
            <td><code>${l}</code></td>
            <td><span class="badge success-dark">Disponible</span></td>
          </tr>
        `).join('');
      };

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Gestión de Lotes</h1>
            <p class="subtitle">Registra y visualiza los lotes codificados para inventario.</p>
          </div>
        </div>

        <div class="grid-form-list flex-col">
          ${canWrite ? `
            <div class="form-container glassmorphic animate-fade-in" style="max-width: 500px; margin-bottom: 20px;">
              <h2>Registrar Nuevo Lote</h2>
              <form id="lot-form" class="standard-form">
                <div class="form-group">
                  <label for="new-lot-name">Identificador del Lote</label>
                  <input type="text" id="new-lot-name" placeholder="Ej. LOTE-2026D" required>
                  <small class="dim">Ingrese un código único para catalogar ingresos.</small>
                </div>
                <button type="submit" class="btn btn-primary btn-block">🏷️ Guardar Lote</button>
              </form>
            </div>
          ` : ''}

          <div class="history-container glassmorphic animate-fade-in">
            <h2>Lotes en el Sistema</h2>
            <div class="table-responsive">
              <table class="table">
                <thead>
                  <tr>
                    <th>Código del Lote</th>
                    <th>Estado de Registro</th>
                  </tr>
                </thead>
                <tbody id="lots-table-body">
                  <!-- Dynamic content -->
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      renderLotsList();

      if (canWrite) {
        document.getElementById('lot-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const lotName = document.getElementById('new-lot-name').value.trim();
          try {
            BiblioDB.saveLot(lotName);
            BiblioUI.Toast.show(`Lote "${lotName.toUpperCase()}" registrado con éxito.`, "success");
            document.getElementById('new-lot-name').value = "";
            renderLotsList();
          } catch (err) {
            BiblioUI.Toast.show(err.message, "error");
          }
        });
      }
    }
  };

  // --- VIEW: USER PROFILE ---
  const Profile = {
    render(container) {
      if (!checkPermission([1, 2, 3])) return;

      const user = BiblioDB.getCurrentUser();

      container.innerHTML = `
        <div class="page-header animate-slide-down">
          <div>
            <h1>Mi Perfil de Usuario</h1>
            <p class="subtitle">Gestiona tu información de acceso y perfil institucional.</p>
          </div>
        </div>

        <div class="profile-layout animate-fade-in">
          <!-- Profile Card -->
          <div class="profile-card-visual glassmorphic">
            <div class="avatar-giant">${user.nombres.charAt(0).toUpperCase()}</div>
            <h2>${user.nombres}</h2>
            <span class="badge badge-role-${user.rol}">${BiblioUI.getRoleName(user.rol)}</span>
            <p class="email-desc">${user.correo}</p>
            <div class="footer-logout">
              <button class="btn btn-danger-outline btn-block" id="profile-logout-btn">🚪 Cerrar Sesión</button>
            </div>
          </div>

          <!-- Edit Profile Form -->
          <div class="profile-edit-panel glassmorphic">
            <h2>Editar Datos del Perfil</h2>
            <form id="profile-edit-form" class="standard-form">
              <div class="form-group">
                <label for="prof-ident">Identificación</label>
                <input type="text" id="prof-ident" value="${user.identification || ''}" placeholder="C.C. o pasaporte">
              </div>

              <div class="form-group">
                <label for="prof-nombres">Nombres Completos</label>
                <input type="text" id="prof-nombres" value="${user.nombres}" required>
              </div>

              <div class="form-group">
                <label for="prof-correo">Correo Electrónico</label>
                <input type="email" id="prof-correo" value="${user.correo}" required>
              </div>

              <button type="submit" class="btn btn-primary">💾 Guardar Cambios</button>
            </form>
          </div>
        </div>
      `;

      // Bind Save
      document.getElementById('profile-edit-form').addEventListener('submit', (e) => {
        e.preventDefault();

        const data = {
          id: user.id,
          identification: document.getElementById('prof-ident').value.trim(),
          nombres: document.getElementById('prof-nombres').value.trim(),
          correo: document.getElementById('prof-correo').value.trim(),
          rol: user.rol // preserve role
        };

        try {
          BiblioDB.saveUser(data);
          BiblioUI.Toast.show("Perfil actualizado correctamente.", "success");
          
          // Re-render navbar to update avatar details
          BiblioUI.Navbar.render('profile');
          Profile.render(container);
        } catch (err) {
          BiblioUI.Toast.show(err.message, "error");
        }
      });

      // Bind Logout
      document.getElementById('profile-logout-btn').addEventListener('click', () => {
        BiblioDB.logout();
        BiblioUI.Toast.show("Sesión finalizada.", "info");
        window.location.hash = "#login";
      });
    }
  };

  return {
    Login,
    Dashboard,
    Users,
    Books,
    Clients,
    Inventory,
    Ingresos,
    Sales,
    Lots,
    Profile
  };
})();

window.BiblioViews = BiblioViews;

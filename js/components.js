// Reusable UI components for BiblioCECAR
const BiblioUI = (() => {

  // Get Role Name string
  function getRoleName(rolCode) {
    switch (parseInt(rolCode)) {
      case 1: return "Administrador";
      case 2: return "Bibliotecario / Operador";
      case 3: return "Invitado de Consulta";
      default: return "Invitado";
    }
  }

  // 1. Toast Notification Component
  const Toast = {
    show(message, type = 'success') {
      let container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
      }

      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      
      let icon = '🔔';
      if (type === 'success') icon = '✅';
      else if (type === 'error') icon = '❌';
      else if (type === 'warning') icon = '⚠️';

      toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close">&times;</button>
      `;

      container.appendChild(toast);

      // Trigger animation frame
      setTimeout(() => toast.classList.add('visible'), 10);

      // Auto close after 4 seconds
      const autoClose = setTimeout(() => {
        this.close(toast);
      }, 4000);

      toast.querySelector('.toast-close').addEventListener('click', () => {
        clearTimeout(autoClose);
        this.close(toast);
      });
    },

    close(toast) {
      toast.classList.remove('visible');
      toast.classList.add('fade-out');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }
  };

  // 2. Modal Component
  const Modal = {
    open({ title, content, footerButtons = [] }) {
      // Close any existing modal
      this.close();

      const backdrop = document.createElement('div');
      backdrop.id = 'modal-backdrop';
      backdrop.className = 'modal-backdrop';

      const modal = document.createElement('div');
      modal.className = 'modal-container';
      modal.innerHTML = `
        <div class="modal-header">
          <h3 class="modal-title">${title}</h3>
          <button class="modal-close-btn" id="modal-close-btn">&times;</button>
        </div>
        <div class="modal-body">${content}</div>
        <div class="modal-footer" id="modal-footer"></div>
      `;

      backdrop.appendChild(modal);
      document.body.appendChild(backdrop);
      document.body.classList.add('modal-open');

      const footer = modal.querySelector('#modal-footer');
      if (footerButtons.length === 0) {
        footer.style.display = 'none';
      } else {
        footerButtons.forEach(btn => {
          const button = document.createElement('button');
          button.className = `btn btn-${btn.type || 'secondary'}`;
          button.innerText = btn.text;
          button.addEventListener('click', (e) => btn.action(e, this));
          footer.appendChild(button);
        });
      }

      // Close events
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) this.close();
      });
      modal.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    },

    close() {
      const backdrop = document.getElementById('modal-backdrop');
      if (backdrop) {
        backdrop.classList.add('fade-out');
        setTimeout(() => {
          if (backdrop.parentNode) {
            backdrop.parentNode.removeChild(backdrop);
          }
          document.body.classList.remove('modal-open');
        }, 200);
      }
    }
  };

  // 3. Navbar Component
  const Navbar = {
    render(activeTab) {
      const user = BiblioDB.getCurrentUser();
      const navContainer = document.getElementById('sidebar-nav');
      if (!navContainer) return;

      if (!user) {
        navContainer.innerHTML = '';
        navContainer.style.display = 'none';
        return;
      }

      navContainer.style.display = 'flex';

      // Define sections and role checking
      // Role codes: 1 = Admin, 2 = Operator/Librarian, 3 = Guest
      const menuItems = [
        { id: 'dashboard', label: 'Inicio', icon: '📊', roles: [1, 2, 3] },
        { id: 'users', label: 'Usuarios', icon: '👥', roles: [1] },
        { id: 'books', label: 'Libros', icon: '📚', roles: [1, 2, 3] },
        { id: 'clients', label: 'Clientes', icon: '👤', roles: [1, 2, 3] },
        { id: 'inventory', label: 'Inventario', icon: '📦', roles: [1, 2, 3] },
        { id: 'ingresos', label: 'Ingreso Lote', icon: '📥', roles: [1, 2] },
        { id: 'sales', label: 'Ventas', icon: '🛒', roles: [1, 2] },
        { id: 'lots', label: 'Lotes', icon: '🏷️', roles: [1, 2, 3] }
      ];

      const allowedItems = menuItems.filter(item => item.roles.includes(user.rol));
      const isDark = document.body.classList.contains('light-theme') ? false : true;

      let html = `
        <div class="nav-brand">
          <span class="brand-logo">📖</span>
          <span class="brand-text">BiblioCECAR</span>
        </div>

        <div class="user-pill-info">
          <div class="avatar">
            <span>${user.nombres.charAt(0).toUpperCase()}</span>
          </div>
          <div class="details">
            <div class="name">${user.nombres}</div>
            <div class="role">${getRoleName(user.rol)}</div>
          </div>
        </div>

        <ul class="nav-links">
      `;

      allowedItems.forEach(item => {
        const isActive = activeTab === item.id ? 'active' : '';
        html += `
          <li>
            <a href="#${item.id}" class="nav-link ${isActive}" data-view="${item.id}">
              <span class="link-icon">${item.icon}</span>
              <span class="link-label">${item.label}</span>
            </a>
          </li>
        `;
      });

      html += `
        </ul>

        <div class="nav-footer">
          <button class="theme-toggle-btn" id="theme-toggle">
            <span class="theme-icon">${isDark ? '☀️ Claro' : '🌙 Oscuro'}</span>
          </button>
          <a href="#profile" class="profile-settings-btn ${activeTab === 'profile' ? 'active' : ''}">Mi Perfil</a>
          <button class="logout-btn" id="nav-logout-btn">
            <span class="link-icon">🚪</span> Salir
          </button>
        </div>
      `;

      navContainer.innerHTML = html;

      // Event listener for theme toggle
      document.getElementById('theme-toggle').addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const themeBtn = document.getElementById('theme-toggle');
        const isNowLight = document.body.classList.contains('light-theme');
        themeBtn.innerHTML = `<span class="theme-icon">${isNowLight ? '🌙 Oscuro' : '☀️ Claro'}</span>`;
        localStorage.setItem('biblio_theme', isNowLight ? 'light' : 'dark');
      });

      // Event listener for logout
      document.getElementById('nav-logout-btn').addEventListener('click', () => {
        BiblioDB.logout();
        Toast.show("Sesión cerrada correctamente", "info");
        window.location.hash = "#login";
      });
    }
  };

  // Initialize theme from localStorage
  const savedTheme = localStorage.getItem('biblio_theme');
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
  }

  return {
    Toast,
    Modal,
    Navbar,
    getRoleName
  };
})();

window.BiblioUI = BiblioUI;

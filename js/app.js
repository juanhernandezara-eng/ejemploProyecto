// BiblioCECAR Application Router and SPA Bootstrapper
(() => {
  
  // Router Function
  function router() {
    const hash = window.location.hash.trim();
    const container = document.getElementById('main-container');
    const sidebar = document.getElementById('sidebar-nav');
    
    // Check if user is authenticated
    const currentUser = BiblioDB.getCurrentUser();
    
    // If not authenticated, redirect to login
    if (!currentUser) {
      // Allow user to view registration mode if set
      if (hash === '#register') {
        container.dataset.mode = 'register';
        BiblioViews.Login.render(container);
        BiblioUI.Navbar.render(''); // Hides navbar
        return;
      }
      
      // Default fallback is login screen
      window.location.hash = '#login';
      container.dataset.mode = 'login';
      BiblioViews.Login.render(container);
      BiblioUI.Navbar.render(''); // Hides navbar
      return;
    }

    // Authenticated path routing
    let route = hash ? hash.substring(1) : 'dashboard';

    // Redirect to dashboard if logged in user tries to see login page
    if (route === 'login' || route === 'register') {
      window.location.hash = '#dashboard';
      return;
    }

    // Dynamic views dictionary mapping route hash to view renderers
    const routes = {
      'dashboard': BiblioViews.Dashboard,
      'users': BiblioViews.Users,
      'books': BiblioViews.Books,
      'clients': BiblioViews.Clients,
      'inventory': BiblioViews.Inventory,
      'ingresos': BiblioViews.Ingresos,
      'sales': BiblioViews.Sales,
      'lots': BiblioViews.Lots,
      'profile': BiblioViews.Profile
    };

    const viewRenderer = routes[route];

    if (viewRenderer) {
      // Clear container and render the view page template
      container.innerHTML = '';
      try {
        viewRenderer.render(container);
        // Refresh sidebar navigation links state
        BiblioUI.Navbar.render(route);
      } catch (err) {
        console.error(`Error rendering view: ${route}`, err);
        container.innerHTML = `
          <div class="empty-state">
            <span style="font-size: 3rem;">⚠️</span>
            <h3>Error al cargar la página</h3>
            <p>${err.message}</p>
            <a href="#dashboard" class="btn btn-primary" style="margin-top: 15px;">Regresar al Inicio</a>
          </div>
        `;
      }
    } else {
      // Fallback for page not found (404)
      console.warn(`Route not found: ${route}. Redirecting to dashboard.`);
      window.location.hash = '#dashboard';
    }
  }

  // Bind Router Listeners
  window.addEventListener('hashchange', router);
  
  // App Bootstrapper
  window.addEventListener('DOMContentLoaded', () => {
    // Initial routing call
    router();
    
    // Add dynamic scroll tracking or other global bindings if needed
    console.log("BiblioCECAR Application initialized successfully.");
  });

})();

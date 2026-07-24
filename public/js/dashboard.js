document.addEventListener('DOMContentLoaded', () => {
  // Theme Toggle
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);

  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });

  // Extract Store ID from URL path: /dashboard/my-store-name
  const pathParts = window.location.pathname.split('/');
  const storeId = pathParts[pathParts.length - 1] || pathParts[pathParts.length - 2];

  // DOM Elements
  const navStoreName = document.getElementById('nav-store-name');
  const dashboardTitle = document.getElementById('dashboard-title');
  const viewStoreLink = document.getElementById('view-store-link');
  const storePublicUrl = document.getElementById('store-public-url');
  const copyUrlBtn = document.getElementById('copy-url-btn');

  // Stats Elements
  const statRevenue = document.getElementById('stat-revenue');
  const statOrders = document.getElementById('stat-orders');
  const statProducts = document.getElementById('stat-products');

  // Orders Table DOM
  const ordersTableBody = document.getElementById('orders-table-body');

  // Forms DOM
  const productForm = document.getElementById('dashboard-product-form');

  // Form validity syncing ARIA
  const syncAria = (el) => {
    if (!el || !el.setAttribute) return;
    el.setAttribute('aria-invalid', el.matches(':user-invalid') ? 'true' : 'false');
  };

  // Add validation event listeners to fields
  productForm.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', () => syncAria(input));
    input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid')) syncAria(input);
    });
  });

  // Setup URLs
  const publicStorePath = `/store/${storeId}`;
  const fullPublicStoreUrl = `${window.location.protocol}//${window.location.host}${publicStorePath}`;
  storePublicUrl.textContent = fullPublicStoreUrl;
  viewStoreLink.href = publicStorePath;

  // Copy to clipboard
  copyUrlBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(fullPublicStoreUrl).then(() => {
      copyUrlBtn.textContent = '¡Copiado!';
      setTimeout(() => {
        copyUrlBtn.textContent = 'Copiar';
      }, 2000);
    }).catch(err => {
      console.error('Error copying URL:', err);
    });
  });

  // Fetch and Render Dashboard Data
  const loadDashboardData = async () => {
    try {
      const response = await fetch(`/api/stores/${storeId}`);
      if (!response.ok) {
        throw new Error('Tienda no encontrada.');
      }
      const store = await response.json();

      // Set titles
      navStoreName.textContent = `Panel: ${store.name}`;
      dashboardTitle.textContent = store.name;

      // Stats calculations
      const orders = store.orders || [];
      const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);

      statRevenue.textContent = `$${totalRevenue.toFixed(2)}`;
      statOrders.textContent = orders.length;
      statProducts.textContent = store.products.length;

      // Render Orders
      renderOrders(orders);

    } catch (err) {
      console.error(err);
      dashboardTitle.textContent = 'Error';
      ordersTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--error);">${err.message}</td></tr>`;
    }
  };

  // Render Orders Table
  const renderOrders = (orders) => {
    if (orders.length === 0) {
      ordersTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-muted); padding: 40px;">
            Aún no has recibido ningún pedido.
          </td>
        </tr>
      `;
      return;
    }

    ordersTableBody.innerHTML = '';
    // Display recent orders first
    const sortedOrders = [...orders].reverse();
    
    sortedOrders.forEach(order => {
      const date = new Date(order.createdAt).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const itemsSummary = order.items.map(item => `${item.name} (${item.quantity})`).join(', ');

      const row = document.createElement('tr');
      row.innerHTML = `
        <td>
          <strong style="display: block;">${order.customerName}</strong>
          <span style="color: var(--text-muted); font-size: 12px;">${order.customerEmail}</span>
        </td>
        <td style="max-width: 250px; font-size: 14px; text-overflow: ellipsis; overflow: hidden; white-space: nowrap;" title="${itemsSummary}">
          ${itemsSummary}
        </td>
        <td style="font-weight: 700; color: var(--accent);">$${order.total.toFixed(2)}</td>
        <td style="font-size: 13px; color: var(--text-secondary);">${date}</td>
        <td>
          <span class="badge-status badge-success">Completado</span>
        </td>
      `;
      ordersTableBody.appendChild(row);
    });
  };

  // Add Product Form Submit
  productForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('prod-name');
    const priceInput = document.getElementById('prod-price');
    const descInput = document.getElementById('prod-desc');
    const imageInput = document.getElementById('prod-image');

    let isValid = true;
    if (!nameInput.checkValidity()) {
      nameInput.classList.add('user-invalid-fallback');
      syncAria(nameInput);
      isValid = false;
    } else {
      nameInput.classList.remove('user-invalid-fallback');
    }

    if (!priceInput.checkValidity()) {
      priceInput.classList.add('user-invalid-fallback');
      syncAria(priceInput);
      isValid = false;
    } else {
      priceInput.classList.remove('user-invalid-fallback');
    }

    if (!imageInput.checkValidity()) {
      imageInput.classList.add('user-invalid-fallback');
      syncAria(imageInput);
      isValid = false;
    } else {
      imageInput.classList.remove('user-invalid-fallback');
    }

    if (!isValid) return;

    const payload = {
      name: nameInput.value.trim(),
      price: parseFloat(priceInput.value),
      description: descInput.value.trim(),
      image: imageInput.value.trim()
    };

    try {
      const response = await fetch(`/api/stores/${storeId}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error('Error al añadir el producto. Intenta nuevamente.');
      }

      alert('¡Producto añadido con éxito al catálogo!');

      // Reset form
      nameInput.value = '';
      priceInput.value = '';
      descInput.value = '';
      imageInput.value = '';

      // Reload dashboard data
      loadDashboardData();

    } catch (err) {
      alert(err.message);
    }
  });

  loadDashboardData();
});

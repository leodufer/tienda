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

  // Extract Store ID from URL path: /store/my-store-name
  const pathParts = window.location.pathname.split('/');
  const storeId = pathParts[pathParts.length - 1] || pathParts[pathParts.length - 2];

  // Cart State
  let cart = [];

  // DOM Elements
  const navStoreName = document.getElementById('nav-store-name');
  const navDashboardLink = document.getElementById('nav-dashboard-link');
  const storeTitle = document.getElementById('store-title');
  const storeOwner = document.getElementById('store-owner');
  const storeDesc = document.getElementById('store-desc');
  const storeHeroLogo = document.getElementById('store-hero-logo');
  const productsGrid = document.getElementById('store-products-grid');

  // Cart DOM Elements
  const cartDrawer = document.getElementById('cart-drawer');
  const openCartBtn = document.getElementById('open-cart-btn');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartBadgeQty = document.getElementById('cart-badge-qty');
  const cartTotalPrice = document.getElementById('cart-total-price');
  const checkoutBtn = document.getElementById('checkout-btn');

  // Checkout Modal DOM Elements
  const checkoutModal = document.getElementById('checkout-modal');
  const closeCheckoutModal = document.getElementById('close-checkout-modal');
  const cancelCheckoutBtn = document.getElementById('cancel-checkout-btn');
  const checkoutForm = document.getElementById('checkout-form');
  const confirmOrderBtn = document.getElementById('confirm-order-btn');

  // Form validity syncing ARIA
  const syncAria = (el) => {
    if (!el || !el.setAttribute) return;
    el.setAttribute('aria-invalid', el.matches(':user-invalid') ? 'true' : 'false');
  };

  // Add validation event listeners to checkout fields
  checkoutForm.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', () => syncAria(input));
    input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid')) syncAria(input);
    });
  });

  // Fetch Store Details
  const loadStoreDetails = async () => {
    try {
      const response = await fetch(`/api/stores/${storeId}`);
      if (!response.ok) {
        throw new Error('Tienda no encontrada.');
      }
      const store = await response.json();
      
      // Update UI
      document.title = `${store.name} - Tienda Virtual`;
      navStoreName.textContent = store.name;
      navDashboardLink.href = `/dashboard/${store.id}`;
      storeTitle.textContent = store.name;
      storeOwner.textContent = `Por ${store.owner}`;
      storeDesc.textContent = store.description || 'Bienvenido a nuestra tienda virtual.';

      if (store.logoUrl) {
        storeHeroLogo.src = store.logoUrl;
        storeHeroLogo.style.display = 'inline-block';
      }

      // Render Products
      renderProducts(store.products);
    } catch (err) {
      console.error(err);
      storeTitle.textContent = 'Error';
      storeDesc.textContent = 'No pudimos cargar esta tienda virtual.';
      productsGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; color: var(--error);">${err.message}</p>`;
    }
  };

  // Render Catalog Products
  const renderProducts = (products) => {
    if (!products || products.length === 0) {
      productsGrid.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; color: var(--text-muted);">No hay productos disponibles en este momento.</p>';
      return;
    }

    productsGrid.innerHTML = '';
    products.forEach(prod => {
      const img = prod.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';
      const card = document.createElement('div');
      card.className = 'card product-card';
      card.innerHTML = `
        <img src="${img}" alt="${prod.name}" class="product-image" onerror="this.src='https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60'">
        <h3 style="margin-bottom: 8px;">${prod.name}</h3>
        <p class="product-price">$${prod.price.toFixed(2)}</p>
        <p class="product-description">${prod.description || 'Sin descripción'}</p>
        <button class="btn btn-primary add-to-cart-btn" data-id="${prod.id}" data-name="${prod.name}" data-price="${prod.price}" data-image="${img}" style="margin-top: 16px;">
          Añadir al Carrito
        </button>
      `;
      productsGrid.appendChild(card);
    });

    // Add To Cart Event Listeners
    productsGrid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const name = e.target.dataset.name;
        const price = parseFloat(e.target.dataset.price);
        const image = e.target.dataset.image;

        addToCart({ id, name, price, image });
      });
    });
  };

  // Cart Functions
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    
    // Open Cart drawer automatically
    cartDrawer.classList.add('active');
  };

  const updateCartUI = () => {
    // Total quantity
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadgeQty.textContent = totalQty;

    // Total price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalPrice.textContent = `$${total.toFixed(2)}`;

    // Render items
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p style="color: var(--text-muted); font-style: italic; text-align: center; margin-top: 40px;">El carrito está vacío.</p>';
      checkoutBtn.disabled = true;
      return;
    }

    checkoutBtn.disabled = false;
    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
      const cartItem = document.createElement('div');
      cartItem.className = 'cart-item';
      cartItem.innerHTML = `
        <img src="${item.image}" alt="${item.name}" class="cart-item-img">
        <div class="cart-item-details">
          <strong style="font-size: 14px;">${item.name}</strong>
          <div style="color: var(--accent); font-size: 14px; font-weight: 600; margin-top: 2px;">$${(item.price * item.quantity).toFixed(2)}</div>
          <div class="cart-item-qty">
            <button class="qty-btn dec-qty" data-id="${item.id}">-</button>
            <span style="font-size: 14px; font-weight: 600;">${item.quantity}</span>
            <button class="qty-btn inc-qty" data-id="${item.id}">+</button>
          </div>
        </div>
        <button class="remove-btn remove-cart-item" data-id="${item.id}" style="margin-left: auto;">&times;</button>
      `;
      cartItemsContainer.appendChild(cartItem);
    });

    // Attach quantity change listener
    cartItemsContainer.querySelectorAll('.dec-qty').forEach(btn => {
      btn.addEventListener('click', (e) => changeQty(e.target.dataset.id, -1));
    });
    cartItemsContainer.querySelectorAll('.inc-qty').forEach(btn => {
      btn.addEventListener('click', (e) => changeQty(e.target.dataset.id, 1));
    });
    cartItemsContainer.querySelectorAll('.remove-cart-item').forEach(btn => {
      btn.addEventListener('click', (e) => removeItem(e.target.dataset.id));
    });
  };

  const changeQty = (id, delta) => {
    const item = cart.find(item => item.id === id);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeItem(id);
    } else {
      updateCartUI();
    }
  };

  const removeItem = (id) => {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
  };

  // Open/Close Cart Drawer
  openCartBtn.addEventListener('click', () => cartDrawer.classList.add('active'));
  closeCartBtn.addEventListener('click', () => cartDrawer.classList.remove('active'));

  // Checkout Modal Events
  checkoutBtn.addEventListener('click', () => {
    checkoutModal.classList.add('active');
    cartDrawer.classList.remove('active');
  });

  const closeCheckout = () => {
    checkoutModal.classList.remove('active');
  };

  closeCheckoutModal.addEventListener('click', closeCheckout);
  cancelCheckoutBtn.addEventListener('click', closeCheckout);

  // Submit Order Form
  checkoutForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('customer-name');
    const emailInput = document.getElementById('customer-email');

    let isValid = true;
    if (!nameInput.checkValidity()) {
      nameInput.classList.add('user-invalid-fallback');
      syncAria(nameInput);
      isValid = false;
    } else {
      nameInput.classList.remove('user-invalid-fallback');
    }

    if (!emailInput.checkValidity()) {
      emailInput.classList.add('user-invalid-fallback');
      syncAria(emailInput);
      isValid = false;
    } else {
      emailInput.classList.remove('user-invalid-fallback');
    }

    if (!isValid) return;

    confirmOrderBtn.disabled = true;
    confirmOrderBtn.textContent = 'Enviando...';

    const customerName = nameInput.value.trim();
    const customerEmail = emailInput.value.trim();
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const orderPayload = {
      customerName,
      customerEmail,
      items: cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity
      })),
      total
    };

    try {
      const response = await fetch(`/api/stores/${storeId}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderPayload)
      });

      if (!response.ok) {
        throw new Error('Error al registrar el pedido. Intenta nuevamente.');
      }

      alert('¡Compra realizada con éxito! Tu pedido ha sido enviado al vendedor.');
      
      // Clear Cart
      cart = [];
      updateCartUI();
      closeCheckout();
      
      // Clear inputs
      nameInput.value = '';
      emailInput.value = '';

    } catch (err) {
      alert(err.message);
    } finally {
      confirmOrderBtn.disabled = false;
      confirmOrderBtn.textContent = 'Confirmar Compra';
    }
  });

  loadStoreDetails();
});

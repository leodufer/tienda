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

  // State Management for Wizard
  let currentStep = 1;
  const totalSteps = 3;
  const products = [];

  // DOM Elements
  const form = document.getElementById('create-store-form');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  
  const stepIndicators = {
    1: document.getElementById('step-ind-1'),
    2: document.getElementById('step-ind-2'),
    3: document.getElementById('step-ind-3')
  };

  const steps = {
    1: document.getElementById('step-1'),
    2: document.getElementById('step-2'),
    3: document.getElementById('step-3')
  };

  // Step 2 Product DOM Elements
  const addProductBtn = document.getElementById('add-product-btn');
  const prodNameInput = document.getElementById('new-product-name');
  const prodPriceInput = document.getElementById('new-product-price');
  const prodDescInput = document.getElementById('new-product-desc');
  const prodImgInput = document.getElementById('new-product-img');
  const addedProductsList = document.getElementById('added-products-list');
  const noProductsMsg = document.getElementById('no-products-msg');
  const productListError = document.getElementById('product-list-error');

  // Step 3 Summary Elements
  const summaryStoreName = document.getElementById('summary-store-name');
  const summaryOwnerName = document.getElementById('summary-owner-name');
  const summaryDesc = document.getElementById('summary-desc');
  const summaryProductsCount = document.getElementById('summary-products-count');

  // Form validity syncing ARIA
  const syncAria = (el) => {
    if (!el || !el.setAttribute) return;
    el.setAttribute('aria-invalid', el.matches(':user-invalid') ? 'true' : 'false');
  };

  // Add event listeners for inputs validation sync
  form.querySelectorAll('.form-input').forEach(input => {
    input.addEventListener('blur', () => syncAria(input));
    input.addEventListener('input', () => {
      if (input.hasAttribute('aria-invalid')) syncAria(input);
    });
  });

  // Wizard Navigation
  const updateWizardUI = () => {
    // Show/Hide steps
    Object.keys(steps).forEach(step => {
      if (parseInt(step) === currentStep) {
        steps[step].classList.add('active');
        stepIndicators[step].classList.add('active');
      } else {
        steps[step].classList.remove('active');
        stepIndicators[step].classList.remove('active');
      }

      if (parseInt(step) < currentStep) {
        stepIndicators[step].classList.add('completed');
      } else {
        stepIndicators[step].classList.remove('completed');
      }
    });

    // Control buttons visibility/text
    if (currentStep === 1) {
      prevBtn.style.visibility = 'hidden';
    } else {
      prevBtn.style.visibility = 'visible';
    }

    if (currentStep === totalSteps) {
      nextBtn.textContent = 'Crear Tienda';
      nextBtn.classList.remove('btn-primary');
      nextBtn.classList.add('btn-accent');
    } else {
      nextBtn.textContent = 'Siguiente';
      nextBtn.classList.remove('btn-accent');
      nextBtn.classList.add('btn-primary');
    }
  };

  // Add product logic (Step 2)
  addProductBtn.addEventListener('click', () => {
    const name = prodNameInput.value.trim();
    const price = parseFloat(prodPriceInput.value);
    const description = prodDescInput.value.trim();
    const image = prodImgInput.value.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60';

    if (!name) {
      alert('Por favor, ingresa el nombre del producto.');
      prodNameInput.focus();
      return;
    }
    if (isNaN(price) || price <= 0) {
      alert('Por favor, ingresa un precio válido mayor a 0.');
      prodPriceInput.focus();
      return;
    }

    // Add to list
    const product = { name, price, description, image };
    products.push(product);

    // Update UI list
    renderAddedProducts();

    // Clear inputs
    prodNameInput.value = '';
    prodPriceInput.value = '';
    prodDescInput.value = '';
    prodImgInput.value = '';
    productListError.style.display = 'none';
  });

  const renderAddedProducts = () => {
    if (products.length === 0) {
      noProductsMsg.style.display = 'block';
      addedProductsList.innerHTML = '';
      addedProductsList.appendChild(noProductsMsg);
      return;
    }

    noProductsMsg.style.display = 'none';
    addedProductsList.innerHTML = '';
    
    products.forEach((prod, index) => {
      const item = document.createElement('div');
      item.className = 'added-product-item';
      item.innerHTML = `
        <div>
          <strong>${prod.name}</strong> - $${prod.price.toFixed(2)}
          <br><small style="color: var(--text-secondary);">${prod.description || 'Sin descripción'}</small>
        </div>
        <button type="button" class="remove-btn" data-index="${index}">Eliminar</button>
      `;
      addedProductsList.appendChild(item);
    });

    // Attach remove listeners
    addedProductsList.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(e.target.dataset.index);
        products.splice(index, 1);
        renderAddedProducts();
      });
    });
  };

  const validateStep = (step) => {
    if (step === 1) {
      const storeName = document.getElementById('store-name');
      const ownerName = document.getElementById('owner-name');
      const logoUrl = document.getElementById('logo-url');

      // Trigger HTML5 validation check
      let isValid = true;
      if (!storeName.checkValidity()) {
        storeName.classList.add('user-invalid-fallback');
        syncAria(storeName);
        isValid = false;
      } else {
        storeName.classList.remove('user-invalid-fallback');
      }

      if (!ownerName.checkValidity()) {
        ownerName.classList.add('user-invalid-fallback');
        syncAria(ownerName);
        isValid = false;
      } else {
        ownerName.classList.remove('user-invalid-fallback');
      }

      if (!logoUrl.checkValidity()) {
        logoUrl.classList.add('user-invalid-fallback');
        syncAria(logoUrl);
        isValid = false;
      } else {
        logoUrl.classList.remove('user-invalid-fallback');
      }

      return isValid;
    }

    if (step === 2) {
      if (products.length === 0) {
        productListError.style.display = 'block';
        return false;
      }
      productListError.style.display = 'none';
      return true;
    }

    return true;
  };

  const loadSummary = () => {
    summaryStoreName.textContent = document.getElementById('store-name').value;
    summaryOwnerName.textContent = document.getElementById('owner-name').value;
    summaryDesc.textContent = document.getElementById('store-description').value || 'Sin descripción.';
    summaryProductsCount.textContent = products.length;
  };

  // Next / Action Button
  nextBtn.addEventListener('click', async () => {
    if (!validateStep(currentStep)) return;

    if (currentStep < totalSteps) {
      currentStep++;
      if (currentStep === 3) {
        loadSummary();
      }
      updateWizardUI();
    } else {
      // Create Store API Call
      const storeName = document.getElementById('store-name').value;
      const ownerName = document.getElementById('owner-name').value;
      const storeDescription = document.getElementById('store-description').value;
      const logoUrl = document.getElementById('logo-url').value;

      nextBtn.disabled = true;
      nextBtn.textContent = 'Creando...';

      try {
        const response = await fetch('/api/stores', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: storeName,
            description: storeDescription,
            owner: ownerName,
            logoUrl: logoUrl,
            products: products
          })
        });

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || 'Ocurrió un error al crear la tienda.');
        }

        // Redirect to dashboard
        window.location.href = `/dashboard/${data.id}`;
      } catch (err) {
        alert(err.message);
        nextBtn.disabled = false;
        nextBtn.textContent = 'Crear Tienda';
      }
    }
  });

  // Prev Button
  prevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      updateWizardUI();
    }
  });

  // Fetch and list created stores
  const loadExploreStores = async () => {
    const grid = document.getElementById('explore-stores-grid');
    try {
      const res = await fetch('/api/stores');
      const stores = await res.json();

      if (stores.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: var(--text-muted); grid-column: 1 / -1;">No hay tiendas creadas todavía. ¡Sé el primero!</p>';
        return;
      }

      grid.innerHTML = '';
      stores.forEach(store => {
        const logo = store.logoUrl || 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500&auto=format&fit=crop&q=60';
        const card = document.createElement('div');
        card.className = 'card product-card';
        card.innerHTML = `
          <img src="${logo}" alt="${store.name}" class="product-image" onerror="this.src='https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=500&auto=format&fit=crop&q=60'">
          <h3 style="margin-bottom: 8px;">${store.name}</h3>
          <p style="color: var(--text-muted); font-size: 13px; margin-bottom: 8px;">Por ${store.owner}</p>
          <p class="product-description">${store.description || 'Sin descripción'}</p>
          <div style="display: flex; gap: 12px; margin-top: 16px;">
            <a href="/store/${store.id}" class="btn btn-primary" style="flex: 1; padding: 10px;">Ver Tienda</a>
            <a href="/dashboard/${store.id}" class="btn btn-secondary" style="padding: 10px;" title="Panel de control">⚙️</a>
          </div>
        `;
        grid.appendChild(card);
      });
    } catch (err) {
      grid.innerHTML = '<p style="text-align: center; color: var(--error); grid-column: 1 / -1;">Error al cargar las tiendas de la comunidad.</p>';
    }
  };

  loadExploreStores();
});

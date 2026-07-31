describe('Registrar Tienda', () => {
  it('Debe permitir crear una tienda usando el asistente', () => {
    cy.visit('/');

    // Verificar que estamos en la página correcta
    cy.contains('h1', 'Tu tienda virtual');

    const uniqueId = Date.now();
    const storeName = `Mi Tienda Cypress ${uniqueId}`;
    const storeUrlId = `mi-tienda-cypress-${uniqueId}`;

    // Paso 1: Información de la tienda
    cy.get('#store-name').type(storeName);
    cy.get('#owner-name').type('Cypress User');
    cy.get('#store-description').type('Una tienda de prueba automatizada');
    
    // Ir al siguiente paso
    cy.get('#next-btn').click();

    // Paso 2: Productos
    cy.get('#new-product-name').type('Producto Cypress');
    cy.get('#new-product-price').type('25.50');
    cy.get('#new-product-desc').type('Un producto excelente.');
    
    cy.get('#add-product-btn').click();

    // Verificar que el producto se añadió a la lista
    cy.get('.added-products-list').should('contain', 'Producto Cypress');
    cy.get('.added-products-list').should('contain', '$25.50');

    // Ir al siguiente paso
    cy.get('#next-btn').click();

    // Paso 3: Resumen y Confirmación
    cy.get('#summary-store-name').should('contain', storeName);
    cy.get('#summary-owner-name').should('contain', 'Cypress User');
    cy.get('#summary-products-count').should('contain', '1');

    // Clic en "Crear Tienda"
    cy.get('#next-btn').should('contain', 'Crear Tienda').click();

    // Debería redirigir al dashboard de la tienda
    cy.url().should('include', `/dashboard/${storeUrlId}`);
    cy.get('#dashboard-title').should('contain', storeName);
  });
});

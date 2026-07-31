describe('Realizar Pedido', () => {
  const storeId = 'tienda-pedido-test';

  before(() => {
    // Crear una tienda vía API con al menos 1 producto para poder probar la compra
    cy.request({
      method: 'POST',
      url: '/api/stores',
      body: {
        name: 'Tienda Pedido Test',
        owner: 'Test Owner',
        description: 'Tienda para probar pedidos',
        products: [
          {
            name: 'Producto a Comprar',
            price: 15.00,
            description: 'Un buen producto'
          }
        ]
      },
      failOnStatusCode: false
    });
  });

  it('Debe permitir añadir un producto al carrito y completar un pedido', () => {
    cy.visit(`/store/${storeId}`);

    // Esperar a que la tienda cargue y no muestre "Cargando Tienda..."
    cy.get('#store-title').should('not.contain', 'Cargando');
    cy.get('#store-title').should('contain', 'Tienda Pedido Test');

    // Añadir producto al carrito
    cy.get('.add-to-cart-btn').first().click();

    // Verificar que el badge del carrito se actualizó
    cy.get('#cart-badge-qty').should('contain', '1');

    // El carrito debería abrirse automáticamente
    cy.get('#cart-drawer').should('have.class', 'active');
    cy.get('#cart-items-container').should('contain', 'Producto a Comprar');

    // Proceder al pago
    cy.get('#checkout-btn').should('not.be.disabled').click();

    // Llenar formulario de checkout
    cy.get('#checkout-modal').should('have.class', 'active');
    cy.get('#customer-name').type('Cliente de Prueba');
    cy.get('#customer-email').type('cliente@prueba.com');

    // Interceptar la alerta de éxito
    cy.on('window:alert', (text) => {
      expect(text).to.contains('Compra realizada con éxito');
    });

    // Confirmar orden
    cy.get('#checkout-form').submit();

    // Verificar que el carrito se vació después de la compra exitosa
    cy.get('#cart-badge-qty').should('contain', '0');
    cy.get('#checkout-modal').should('not.have.class', 'active');
  });
});

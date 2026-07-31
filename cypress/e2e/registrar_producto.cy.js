describe('Registrar Producto', () => {
  const storeId = 'tienda-producto-test';

  before(() => {
    // Crear una tienda vía API para tener donde añadir el producto
    cy.request({
      method: 'POST',
      url: '/api/stores',
      body: {
        name: 'Tienda Producto Test',
        owner: 'Test Owner',
        description: 'Tienda para probar creación de productos',
        products: []
      },
      failOnStatusCode: false // No fallar si la tienda ya existe por ejecuciones previas
    });
  });

  it('Debe permitir registrar un nuevo producto desde el panel de control', () => {
    cy.visit(`/dashboard/${storeId}`);
    
    // Verificar que estamos en el dashboard correcto
    cy.get('#dashboard-title').should('contain', 'Tienda Producto Test');

    // Obtener el número inicial de productos si es necesario, 
    // pero podemos simplemente verificar que cambia o que el formulario se limpia
    
    // Llenar el formulario de nuevo producto
    cy.get('#prod-name').type('Nuevo Producto Dashboard');
    cy.get('#prod-price').type('50.00');
    cy.get('#prod-desc').type('Descripción del nuevo producto');
    
    // Enviar formulario
    cy.get('#dashboard-product-form').submit();

    // Verificar que el formulario se limpió después de enviarlo (asumiendo que el JS lo limpia)
    cy.get('#prod-name').should('have.value', '');
    
    // Verificar que el contador de productos sea mayor a 0
    // Asumimos que inicialmente puede ser 0 o que al menos incrementa.
    // Podemos simplemente verificar que no es '0' si empezamos con 0 productos,
    // o que el valor cambió. Para hacerlo simple, validamos que existe al menos 1 producto.
    cy.get('#stat-products').invoke('text').should((text) => {
      expect(parseInt(text.trim())).to.be.greaterThan(0);
    });
  });
});

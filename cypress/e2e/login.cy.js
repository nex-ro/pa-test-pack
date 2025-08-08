describe('Login Page Tests', () => {
  
  it('should redirect from root URL to login page', () => {
    cy.visit('http://localhost:3000/');
    cy.url().should('include', '/login');
  });

  beforeEach(() => {
    cy.visit('http://localhost:3000/login');
  });

  it('Check Element Login', () => {
    cy.contains('Sentiment').should('be.visible');
    cy.contains('Umpan Balik').should('be.visible');    
    cy.contains('Analisis sentimen data feedback pelanggan').should('be.visible');    
    cy.contains('Login Admin').should('be.visible');

    cy.get('input[name="username"]').should('be.visible');
    cy.get('input[name="password"]').should('be.visible');
    cy.get('button').contains('Login').should('be.visible');
    
    cy.get('[data-cy="bar-chart-icon"]').should('exist');
    cy.get('[data-cy="trending-up-icon"]').should('exist');
    cy.get('[data-cy="message-square-icon"]').should('exist');
  });

  it('validation ketika kosong inputanya', () => {
    cy.get('button').contains('Login').click();
    
    cy.contains('Username dan password harus diisi').should('be.visible');
  });

  it('Validation username kosong', () => {
    cy.get('input[name="password"]').type('testpassword');
    cy.get('button').contains('Login').click();
    
    cy.contains('Username dan password harus diisi').should('be.visible');
  });

  it('Validation Password kosong', () => {
    cy.get('input[name="username"]').type('testuser');
    cy.get('button').contains('Login').click();

    cy.contains('Username dan password harus diisi').should('be.visible');
  });

  it('Toggle password bekerja', () => {
    cy.get('input[name="password"]').type('mypassword');
    cy.get('input[name="password"]').should('have.attr', 'type', 'password');
    
    cy.get('[data-cy="toggle-password"]').click();
    cy.get('input[name="password"]').should('have.attr', 'type', 'text');
    
    cy.get('[data-cy="toggle-password"]').click();
    cy.get('input[name="password"]').should('have.attr', 'type', 'password');
  });

  it('success login', () => {
    cy.intercept('POST', '**/login', {
      statusCode: 200,
      body: { success: true, token: 'fake-jwt-token' }
    }).as('successfulLogin');
    cy.window().then((win) => {
      cy.stub(win, 'localStorage').as('localStorage');
    });
    cy.get('input[name="username"]').type('admin');
    cy.get('input[name="password"]').type('admin123');
    cy.get('button').contains('Login').click();
  
    cy.wait('@successfulLogin');
    cy.url().should('include', '/dashboard');
  });

  it('handle login gagal', () => {
    cy.intercept('POST', '**/login', {
      statusCode: 401,
      body: { error: 'Username atau password salah' }
    }).as('failedLogin');
    
    cy.get('input[name="username"]').type('admin');
    cy.get('input[name="password"]').type('wrongpass');
    cy.get('button').contains('Login').click();
    
    cy.wait('@failedLogin');
   cy.contains('Username atau password salah').should('be.visible');
    cy.get('.bg-red-100').should('exist');
  });

  it('should redirect to dashboard if already logged in', () => {
  cy.visit('http://localhost:3000/login', {
    onBeforeLoad(win) {
      win.localStorage.setItem('token', 'fake-token'); // ✅ Gunakan 'token', bukan 'authToken'
    }
  });

  cy.url().should('include', '/dashboard');
});


});
describe('Navigation test', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  it('Login Using Super Admin', () => {
    // login
    cy.visit('http://localhost:3000/login');
    cy.url().should('include', '/login');
    cy.get('[data-cy="username-input"]').type('admin');
    cy.get('[data-cy="password-input"]').type('admin123');
    cy.get('[data-cy="login-button"]').click();

    // check masuk ke dashboard
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="main-layout"]').should('exist');
    cy.get('[data-cy="user-button"]').should('contain', 'admin');
    cy.contains('Dashboard Analisis Sentimen').should('exist');
    cy.get('[data-cy="nav-dashboard"]').should('not.have.class', 'bg-opacity-20');

    // to Sentiment page
    cy.get('[data-cy="nav-sentiment"]').click();
    cy.url().should('include', '/sentiment');
    cy.get('[data-cy="nav-sentiment"]').should('not.have.class', 'bg-opacity-20');
    cy.get('[data-cy="nav-dashboard"]').should('have.class', 'bg-opacity-20');
    cy.get('[data-cy="nav-upload"]').should('have.class', 'bg-opacity-20');
    cy.get('[data-cy="main-layout"]').should('exist');
    cy.get('[data-cy="user-button"]').should('exist');
    cy.get('[data-cy="footer"]').should('exist');
    cy.contains('Sentiment').should('exist');
    cy.contains('Umpan Balik').should('exist');

    //  to Upload page
    cy.get('[data-cy="nav-upload"]').click();
    cy.url().should('include', '/upload');
    cy.get('[data-cy="nav-upload"]').should('not.have.class', 'bg-opacity-20');
    cy.get('[data-cy="nav-sentiment"]').should('have.class', 'bg-opacity-20');
    cy.get('[data-cy="nav-dashboard"]').should('have.class', 'bg-opacity-20');

    cy.get('[data-cy="main-layout"]').should('exist');
    cy.get('[data-cy="user-button"]').should('exist');
    cy.get('[data-cy="footer"]').should('exist');
    cy.contains('Sentiment').should('exist');
    cy.contains('Umpan Balik').should('exist');

    //  to Dashboard
    cy.get('[data-cy="nav-dashboard"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="nav-dashboard"]').should('not.have.class', 'bg-opacity-20');
    cy.get('[data-cy="nav-upload"]').should('have.class', 'bg-opacity-20');
    cy.get('[data-cy="nav-sentiment"]').should('have.class', 'bg-opacity-20');

    cy.contains('Dashboard Analisis Sentimen').should('exist');

    // dropdown
    cy.get('[data-cy="user-button"]').click();
    cy.get('[data-cy="user-dropdown"]').should('be.visible');

    // to admin
    cy.get('[data-cy="admin-button"]').should('exist');
    cy.get('[data-cy="admin-button"]').click();
    cy.url().should('include', '/admin');

    //  back to dashboard 
    cy.get('[data-cy="nav-dashboard"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="user-button"]').click();
    cy.get('[data-cy="user-dropdown"]').should('be.visible');
    cy.get('body').click(0, 0); // Click outside
    cy.get('[data-cy="user-dropdown"]').should('not.exist');

    // test one more time
    const navigationTests = [
      { 
        selector: '[data-cy="nav-sentiment"]', 
        url: '/sentiment',
        text: 'Sentiment'
      },
      { 
        selector: '[data-cy="nav-upload"]', 
        url: '/upload',
        text: 'Upload File'
      },
      { 
        selector: '[data-cy="nav-dashboard"]', 
        url: '/dashboard',
        text: 'Dashboard'
      }
    ];
    // design
    navigationTests.forEach((nav) => {
      cy.get(nav.selector).click();
      cy.url().should('include', nav.url);
      cy.get(nav.selector).should('not.have.class', 'bg-opacity-20');
      cy.get(nav.selector).should('contain', nav.text);
      cy.get('[data-cy="main-layout"]').should('exist');
      cy.get('[data-cy="user-button"]').should('exist');
      cy.get('[data-cy="footer"]').should('exist');
      cy.get('[data-cy="footer"]').within(() => {
        cy.contains('2025©').should('exist');
        cy.contains('Politeknik Caltex Riau').should('exist');
        cy.contains('SPMI').should('exist');
        cy.contains('BP3M').should('exist');
        cy.contains('Tracer Study').should('exist');
      });
    });

    // logout
    cy.get('[data-cy="user-button"]').click();
    cy.get('[data-cy="user-dropdown"]').should('be.visible');
    cy.get('[data-cy="logout-button"]').click();
    cy.url().should('not.include', '/dashboard'); 
    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.be.null;
    });
    cy.visit('http://localhost:3000/dashboard');
    cy.url().should('include', '/login');
  });

  it('Login using Admin', () => {
    // Login
    cy.visit('http://localhost:3000/login');
    cy.url().should('include', '/login');
    cy.get('[data-cy="username-input"]').type('admin2');
    cy.get('[data-cy="password-input"]').type('admin1234');
    cy.get('[data-cy="login-button"]').click();

    // Navigate
    cy.url().should('include', '/dashboard');
    cy.get('[data-cy="main-layout"]').should('exist');
    cy.get('[data-cy="user-button"]').should('contain', 'admin2');
    cy.contains('Dashboard Analisis Sentimen').should('exist');
    cy.get('[data-cy="nav-sentiment"]').click();
    cy.url().should('include', '/sentiment');
    cy.get('[data-cy="nav-upload"]').click();
    cy.url().should('include', '/upload');
    cy.get('[data-cy="nav-dashboard"]').click();
    cy.url().should('include', '/dashboard');

    // dropdown
    cy.get('[data-cy="user-button"]').click();
    cy.get('[data-cy="user-dropdown"]').should('be.visible');

    // dropdown admin check 
    cy.get('body').then(($body) => {
      if ($body.find('[data-cy="admin-button"]').length > 0) {
        cy.get('[data-cy="admin-button"]').click();
        cy.url().should('include', '/dashboard');
        cy.url().should('not.include', '/admin');
      } else {
        cy.log('Admin button not available for regular admin user');
      }
    });

    // coba langsung pakek /
    cy.visit('http://localhost:3000/admin');
    cy.url().should('include', '/dashboard');
    cy.url().should('not.include', '/admin');

    cy.contains('Dashboard Analisis Sentimen').should('exist');
    cy.get('[data-cy="main-layout"]').should('exist');
    cy.get('[data-cy="user-button"]').should('contain', 'admin2');

    // logout
    cy.get('[data-cy="user-button"]').click();
    cy.get('[data-cy="user-dropdown"]').should('be.visible');
    cy.get('[data-cy="logout-button"]').click();
    cy.url().should('not.include', '/dashboard');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.be.null;
    });

    cy.visit('http://localhost:3000/dashboard');
    cy.url().should('include', '/login');
    cy.visit('http://localhost:3000/admin');
    cy.url().should('include', '/login');
  });
});

Cypress.Commands.add('quickLogin', (username = 'admin', password = 'admin123') => {
  cy.visit('http://localhost:3000/login');
  cy.get('[data-cy="username-input"]').type(username);
  cy.get('[data-cy="password-input"]').type(password);
  cy.get('[data-cy="login-button"]').click();
  cy.url().should('include', '/dashboard');
});

Cypress.Commands.add('quickLoginRegularAdmin', () => {
  cy.visit('http://localhost:3000/login');
  cy.get('[data-cy="username-input"]').type('admin2');
  cy.get('[data-cy="password-input"]').type('admin1234');
  cy.get('[data-cy="login-button"]').click();
  cy.url().should('include', '/dashboard');
});
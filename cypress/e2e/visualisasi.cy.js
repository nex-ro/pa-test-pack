describe('Dashboard Data VIsualisasi', () => {
  it('Dashboard Data VIsualisasi', () => {
    // Login 
    cy.visit('http://localhost:3000/login');
    cy.url().should('include', '/login');
    cy.get('[data-cy="username-input"]').type('admin');
    cy.get('[data-cy="password-input"]').type('admin123');
    cy.get('[data-cy="login-button"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    // Test Elements
    cy.contains('Dashboard Analisis Sentimen').should('be.visible');
    cy.contains('Terakhir diperbarui:').should('be.visible');
    
    // Power BI
    cy.get('iframe[title="pa"]')
      .should('be.visible')
      .and('have.attr', 'src')
      .and('include', 'app.powerbi.com');
    
    // Test Filter Controls
    cy.contains('Filter Data').should('be.visible');
    cy.get('select').should('have.length', 3);
    cy.contains('Mata Kuliah').should('be.visible');
    cy.contains('Jurusan').should('be.visible');  
    cy.contains('Periode').should('be.visible');
    
    // filter values
    cy.get('select').eq(0).should('have.value', 'all'); // Mata Kuliah
    cy.get('select').eq(1).should('have.value', 'all'); // Jurusan
    cy.get('select').eq(2).should('have.value', 'all'); // Periode
    
    cy.get('table tbody tr').should('exist');
    cy.get('select').eq(0).find('option').should('have.length.greaterThan', 1);
    cy.get('select').eq(1).find('option').should('have.length.greaterThan', 1);
    cy.get('select').eq(2).find('option').should('have.length.greaterThan', 1);
    
    // Table
    const expectedHeaders = ['Mata Kuliah', 'Jurusan', 'Periode', 'Sentimen', 'Saran'];
    expectedHeaders.forEach(header => {
      cy.get('table thead').should('contain.text', header);
    });

    cy.get('table tbody tr').should('have.length.at.most', 5);
    cy.contains('Data Terbaru (5 data pertama)').should('be.visible');
    
    cy.get('table tbody tr').each($row => {
      cy.wrap($row).find('td').eq(3).find('span').should('exist')
        .and('have.class', 'px-3')
        .and('have.class', 'py-1')  
        .and('have.class', 'rounded-full');
    });
    
    const validSentiments = ['Positif', 'Negatif', 'Netral', 'Saran'];
    cy.get('table tbody tr td:nth-child(4) span').each($badge => {
      const text = $badge.text().trim();
      expect(validSentiments).to.include(text);
    });
    cy.get('table tbody tr').each($row => {
      cy.wrap($row).find('td').eq(0).should('not.be.empty'); 
      cy.wrap($row).find('td').eq(1).should('not.be.empty');  
      cy.wrap($row).find('td').eq(2).should('not.be.empty'); 
      cy.wrap($row).find('td').eq(3).should('not.be.empty'); 
      cy.wrap($row).find('td').eq(4).should('exist'); 
    });
    
    // filtering 
    cy.get('select').eq(0).find('option').eq(1).then($option => {
      const selectedValue = $option.val();
      cy.get('select').eq(0).select(selectedValue);
      cy.wait(1000);
      cy.get('table tbody tr').should('exist');
      cy.get('table tbody tr td:first-child').each($cell => {
        cy.wrap($cell).should('contain.text', selectedValue);
      });
    });
    
    // Reset filter and test periode filter
    cy.get('select').eq(0).select('all');
    cy.wait(1000);
    cy.get('select').eq(2).find('option').eq(1).then($option => {
      const selectedPeriode = $option.val();
      cy.get('select').eq(2).select(selectedPeriode);
      cy.wait(1000);
      cy.get('table tbody tr td:nth-child(3)').each($cell => {
        cy.wrap($cell).should('contain.text', selectedPeriode);
      });
    });
    cy.get('table tbody tr').should('exist').then($rows => {
      expect($rows).to.have.length.greaterThan(0);
      cy.wrap($rows).each($row => {
        cy.wrap($row).find('td').eq(0).should('not.contain.text', 'undefined');
        cy.wrap($row).find('td').eq(0).should('not.contain.text', 'null');
        cy.wrap($row).find('td').eq(2).invoke('text').then(text => {
          const periode = parseInt(text.trim());
          expect(periode).to.be.a('number');
          expect(periode).to.be.greaterThan(2000);
        });
      });
    });
    // Test API integration
    cy.intercept('GET', 'http://localhost:5000/sentiment-stats').as('getStats');
    cy.intercept('GET', 'http://localhost:5000/all-sentiment-data').as('getData');
    cy.reload();
    cy.wait('@getStats').its('response.statusCode').should('eq', 200);
    cy.wait('@getData').its('response.statusCode').should('eq', 200);
  });
});
describe('Sentiment Page Tests', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/login');
    cy.url().should('include', '/login');
    cy.get('[data-cy="username-input"]').type('admin');
    cy.get('[data-cy="password-input"]').type('admin123');
    cy.get('[data-cy="login-button"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="nav-sentiment"]').click();
    cy.url().should('include', '/sentiment');
    
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
  });

  it('card tampil', () => {
    cy.get('[data-cy="matkul-card"]').should('have.length.greaterThan', 0);
    cy.get('[data-cy="matkul-card"]').first().within(() => {
      cy.get('.font-semibold').should('be.visible');
      cy.contains('Homebase:').should('be.visible');
      cy.contains('Jurusan:').should('be.visible');
      cy.contains('Periode:').should('be.visible');
      cy.contains('Total Responden:').should('be.visible');
      
      cy.contains('Positif').should('be.visible');
      cy.contains('Negatif').should('be.visible');
      cy.contains('Netral').should('be.visible');
      cy.contains('Saran').should('be.visible');
      
      cy.contains('Lihat Detail').should('be.visible');
    });
  });

  it('card bisa ditekan', () => {
    cy.get('[data-cy="matkul-card"]').first().click();
    cy.url().should('include', '/mapel/');
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
  });

  it('cek search ', () => {
    cy.get('[data-cy="matkul-card"]').then($cards => {
      const initialCount = $cards.length;
      cy.get('input[placeholder="Cari mata kuliah..."]').type('test');
      cy.wait(600);
      cy.get('body').should('be.visible'); 
    });
  });

  it('filter by homebase/prodi', () => {
    cy.get('select').first().should('contain', 'Semua Homebase/Prodi');
    cy.get('select').first().then($select => {
      const options = $select.find('option');
      if (options.length > 1) {
        cy.wrap($select).select(1);
        cy.get('body').should('be.visible');
      }
    });
  });

  it(' filter by jurusan', () => {
    cy.get('select').eq(1).should('contain', 'Semua Jurusan');
    cy.get('select').eq(1).then($select => {
      const options = $select.find('option');
      if (options.length > 1) {
        cy.wrap($select).select(1);
        
        // Verify filter is applied
        cy.get('body').should('be.visible');
      }
    });
  });

  it('Clear Filters', () => {
    cy.get('input[placeholder="Cari mata kuliah..."]').type('test');
    cy.contains('Clear Filters').click();
    
    cy.get('input[placeholder="Cari mata kuliah..."]').should('have.value', '');
    cy.get('select').first().should('have.value', '');
    cy.get('select').eq(1).should('have.value', '');
  });


});

describe('Mata Kuliah Detail Page Tests', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/login');
    cy.url().should('include', '/login');
    cy.get('[data-cy="username-input"]').type('admin');
    cy.get('[data-cy="password-input"]').type('admin123');
    cy.get('[data-cy="login-button"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="nav-sentiment"]').click();
    cy.url().should('include', '/sentiment');
    
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
  });
  it('Masuk ke mata kuliah', () => {
    cy.get('[data-cy="matkul-card"]').first().click();
    cy.url().should('include', '/mapel/');
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="back-button"]').should('be.visible');
    cy.get('[data-cy="matkul-title"]').should('be.visible');
    cy.get('[data-cy="analytics-cards"]').should('be.visible');
  });

  it('check visualisasi', () => {
    cy.get('[data-cy="matkul-card"]').first().click();
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="trend-chart-section"]').should('be.visible');
    cy.get('.recharts-wrapper').should('be.visible');
  });


  it('cek filter', () => {
    cy.get('[data-cy="matkul-card"]').first().click();
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="data-count"]').invoke('text').then((initialCount) => {
      cy.get('[data-cy="sentiment-tab-positive"]').click();
      
      cy.get('[data-cy="data-count"]').should('be.visible');
      
      cy.get('[data-cy="sentiment-tab-negative"]').click();
      cy.get('[data-cy="data-count"]').should('be.visible');
      
      cy.get('[data-cy="sentiment-tab-netral"]').click();
      cy.get('[data-cy="data-count"]').should('be.visible');
      
      cy.get('[data-cy="sentiment-tab-saran"]').click();
      cy.get('[data-cy="data-count"]').should('be.visible');
      
      cy.get('[data-cy="sentiment-tab-semua"]').click();
    });
  });

  it('Filter and search', () => {
    cy.get('[data-cy="matkul-card"]').first().click();
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="sentiment-tab-positive"]').click();
    cy.get('[data-cy="search-input"]').type('test');
    cy.get('[data-cy="prodi-filter"]').select(1);
    
    cy.get('[data-cy="active-filters"]').should('be.visible');
    cy.get('[data-cy="active-filter-sentiment"]').should('contain.text', 'Positif');
    cy.get('[data-cy="active-filter-search"]').should('contain.text', 'test');
    
    // Remove individual filters
    cy.get('[data-cy="remove-sentiment-filter"]').click();
    cy.get('[data-cy="active-filter-sentiment"]').should('not.exist');
    
    cy.get('[data-cy="remove-search-filter"]').click();
    cy.get('[data-cy="active-filter-search"]').should('not.exist');
  });

});
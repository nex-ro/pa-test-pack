describe('Upload File Tests', () => {
  beforeEach(() => {
    cy.visit('http://localhost:3000/login');
    cy.url().should('include', '/login');
    cy.get('[data-cy="username-input"]').type('admin');
    cy.get('[data-cy="password-input"]').type('admin123');
    cy.get('[data-cy="login-button"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
    
    cy.get('[data-cy="nav-upload"]').click();
    cy.url().should('include', '/upload');
    
    cy.get('.animate-spin', { timeout: 10000 }).should('not.exist');
  });

  it('download template file', () => {
    cy.window().then((win) => {
      cy.stub(win, 'open').as('windowOpen');
    });

    cy.contains('Download Template CSV').click();

    cy.window().its('document').then((doc) => {
      cy.readFile('cypress/downloads/template.xlsx', { timeout: 10000 }).should('exist');
    });
  });

  it('Reject selain csv dan excel', () => {
    const invalidFile = new File(['test content'], 'test.txt', { type: 'text/plain' });
    
    cy.get('input[type="file"]').then((input) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(invalidFile);
      input[0].files = dataTransfer.files;
      input[0].dispatchEvent(new Event('change', { bubbles: true }));
    });

    cy.contains('Mulai Analisis').click();
    cy.contains('Hanya file CSV atau Excel yang diperbolehkan', { timeout: 10000 }).should('be.visible');
  });


  it('uploud file Excel atau csv ', () => {
    const excelFileName = 'testing data.xlsx';
    
    // Upload Excel file using fixture
    cy.fixture(excelFileName, 'binary')
      .then(Cypress.Blob.binaryStringToBlob)
      .then((fileContent) => {
        const testFile = new File([fileContent], excelFileName, {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

        cy.get('input[type="file"]').then((input) => {
          const dataTransfer = new DataTransfer();
          dataTransfer.items.add(testFile);
          input[0].files = dataTransfer.files;
          input[0].dispatchEvent(new Event('change', { bubbles: true }));
        });
      });

    // Verify file is selected
    cy.contains(excelFileName).should('be.visible');

    // Mock successful upload response
    cy.intercept('POST', 'http://localhost:5000/uploadfile', {
      statusCode: 200,
      body: {
        status: 'success',
        message: `File ${excelFileName} berhasil diupload`,
        row_count: 5,
        sentimen_counts: { 'positif': 3, 'negatif': 2 },
        elapsed_time: 3.2
      }
    }).as('uploadExcelFile');

    // Click upload button
    cy.contains('Mulai Analisis').click();

    // Wait for upload to complete
    cy.wait('@uploadExcelFile');

    // Verify success
    cy.contains('Upload Berhasil!', { timeout: 10000 }).should('be.visible');
    cy.contains('5').should('be.visible'); // row count
  });

  it('handle errors', () => {
    const csvContent = `Homebase/Prodi Responden,Matakuliah,Saran
D4 Teknik Informatika,Pemrograman Web,Test saran`;

    const validCsvFile = new File([csvContent], 'error-test.csv', { type: 'text/csv' });

    // Upload file
    cy.get('input[type="file"]').then((input) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(validCsvFile);
      input[0].files = dataTransfer.files;
      input[0].dispatchEvent(new Event('change', { bubbles: true }));
    });
    cy.intercept('POST', 'http://localhost:5000/uploadfile', {
      statusCode: 400,
      body: {
        error: 'Format file tidak sesuai. Kolom yang hilang: Saran'
      }
    }).as('uploadError');

    cy.contains('Mulai Analisis').click();
    cy.wait('@uploadError');

    // Verify error handling
    cy.contains('Upload Gagal', { timeout: 10000 }).should('be.visible');
    cy.contains('Terjadi kesalahan saat mengupload file').should('be.visible');
    cy.contains('Format file tidak sesuai').should('be.visible');
    cy.contains('Coba Lagi').should('be.visible');
  });

  it('handle csv yang tidak sesuai templete', () => {
    // CSV with missing required columns
    const invalidCsvContent = `Name,Age,Comment
John,25,Good
Jane,30,Bad`;

    const invalidFile = new File([invalidCsvContent], 'invalid-columns.csv', { type: 'text/csv' });

    cy.get('input[type="file"]').then((input) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(invalidFile);
      input[0].files = dataTransfer.files;
      input[0].dispatchEvent(new Event('change', { bubbles: true }));
    });

    // Mock error for missing columns
    cy.intercept('POST', 'http://localhost:5000/uploadfile', {
      statusCode: 400,
      body: {
        error: 'Format file tidak sesuai. Kolom yang hilang: Homebase/Prodi Responden, Matakuliah, Saran'
      }
    }).as('missingColumnsError');

    cy.contains('Mulai Analisis').click();
    cy.wait('@missingColumnsError');

    cy.contains('Upload Gagal').should('be.visible');
    cy.contains('Format file tidak sesuai. Kolom yang hilang').should('be.visible');
  });

  it('file size limit', () => {
    // Create a large file content (simulate file > 10MB)
    const largeContent = 'x'.repeat(11 * 1024 * 1024); // 11MB of 'x' characters
    const largeFile = new File([largeContent], 'large-file.csv', { type: 'text/csv' });

    cy.get('input[type="file"]').then((input) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(largeFile);
      input[0].files = dataTransfer.files;
      input[0].dispatchEvent(new Event('change', { bubbles: true }));
    });

    cy.contains('large-file.csv').should('be.visible');
    cy.contains('11.00 MB').should('be.visible');

    cy.intercept('POST', 'http://localhost:5000/uploadfile', {
      statusCode: 413,
      body: {
        error: 'File terlalu besar. Maksimal 10MB'
      }
    }).as('fileTooLarge');

    cy.contains('Mulai Analisis').click();
    cy.wait('@fileTooLarge');

    cy.contains('Upload Gagal').should('be.visible');
    cy.contains('File terlalu besar').should('be.visible');
  });
});
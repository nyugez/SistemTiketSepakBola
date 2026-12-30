// Custom Cypress commands untuk autentikasi prasyarat Role Admin
// Catatan: Login hanya digunakan sebagai prasyarat session, bukan test case yang dinilai.

Cypress.Commands.add('loginAsAdmin', () => {
  cy.env(['ADMIN_EMAIL', 'ADMIN_PASSWORD']).then(({ ADMIN_EMAIL, ADMIN_PASSWORD }) => {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error(
        'Kredensial admin belum diatur. Isi ADMIN_EMAIL dan ADMIN_PASSWORD pada cypress.env.json atau environment variable CYPRESS_ADMIN_EMAIL & CYPRESS_ADMIN_PASSWORD.'
      );
    }

    cy.session(
      ['admin-session', ADMIN_EMAIL],
      () => {
        cy.visit('/login');
        cy.get('input[name="email"]').should('be.visible').clear().type(ADMIN_EMAIL);
        cy.get('input[name="password"]').should('be.visible').clear().type(ADMIN_PASSWORD, { log: false });
        cy.get('button[type="submit"]').click();

        // Verifikasi autentikasi berhasil dan diarahkan keluar dari halaman login
        cy.url().should('not.include', '/login');
        cy.visit('/admin');
        cy.url().should('include', '/admin');
        cy.contains('h2', 'Dashboard Admin').should('be.visible');
      },
      {
        validate() {
          cy.request({
            url: '/admin',
            followRedirect: false,
            failOnStatusCode: false,
          }).then((resp) => {
            expect(resp.status).to.eq(200);
          });
        },
      }
    );
  });
});

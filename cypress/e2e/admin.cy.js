/// <reference types="cypress" />

/**
 * ============================================================================
 * Automated E2E Test Suite — Role Admin
 * System Under Test (SUT): Sistem Tiket Sepak Bola (RVP Ticket Ball - Laravel)
 * Scope: Fitur Administrasi (Dashboard, Stadion, Pertandingan, Kategori Tiket,
 *        Pesanan, serta Sanksi & Blacklist Suporter).
 * Catatan: Login hanya digunakan sebagai prasyarat autentikasi melalui
 *          cy.loginAsAdmin() (berbasis cy.session), bukan sebagai test case.
 * ============================================================================
 */

const buildUniqueSuffix = () => `${Date.now().toString().slice(-6)}`;

const getFutureDateTimeLocal = (daysAhead = 30) => {
  const target = new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const yyyy = target.getFullYear();
  const mm = pad(target.getMonth() + 1);
  const dd = pad(target.getDate());
  return `${yyyy}-${mm}-${dd}T19:30`;
};

describe('Admin Panel — Sistem Tiket Sepak Bola', () => {
  beforeEach(() => {
    cy.viewport(1440, 900);
    cy.loginAsAdmin();
  });

  /**
   * TC-ADM-001 — Dashboard Admin
   * Tujuan: Memastikan halaman Dashboard Admin dapat dimuat dengan benar dan
   *         menampilkan ringkasan statistik sistem serta daftar pesanan dan
   *         pertandingan mendatang sesuai implementasi aktual.
   */
  it('TC-ADM-001: Dashboard Admin memuat ringkasan sistem dengan lengkap', () => {
    cy.visit('/admin');

    cy.url().should('include', '/admin');
    cy.get('header h2').should('contain.text', 'Dashboard Admin');

    // Verifikasi navigasi menu utama sidebar admin tersedia
    cy.get('aside nav').within(() => {
      cy.contains('a', 'Dashboard').should('be.visible');
      cy.contains('a', 'Pertandingan').should('be.visible');
      cy.contains('a', 'Stadion').should('be.visible');
      cy.contains('a', 'Kategori Tiket').should('be.visible');
      cy.contains('a', 'Pesanan').should('be.visible');
      cy.contains('a', 'Sanksi & Blacklist').should('be.visible');
    });

    // Verifikasi 5 kartu ringkasan statistik pada dashboard admin
    cy.contains('Total Pengguna').should('be.visible');
    cy.contains('Total Pertandingan').should('be.visible');
    cy.contains('Total Pesanan').should('be.visible');
    cy.contains('Total Pendapatan').should('be.visible');
    cy.contains('Blacklist Suporter').should('be.visible');

    // Verifikasi bagian ringkasan tabel/daftar terkini
    cy.contains('h3', 'Pesanan Terbaru').should('be.visible');
    cy.contains('h3', 'Pertandingan Mendatang').should('be.visible');

    cy.screenshot('TC-ADM-001-dashboard-admin', { capture: 'viewport' });
  });

  /**
   * TC-ADM-002 — Manajemen Stadion
   * Tujuan: Memastikan Admin dapat membuka halaman manajemen stadion, menambahkan
   *         data stadion baru dengan input valid & unik, dan memastikan data
   *         tersimpan serta tampil di daftar stadion.
   */
  it('TC-ADM-002: Manajemen Stadion berhasil menambahkan stadion baru', () => {
    const uid = buildUniqueSuffix();
    const stadiumName = `Stadion Uji Cypress ${uid}`;
    const stadiumCity = 'Malang';
    const stadiumAddress = `Jl. Raya Tlogomas No. ${uid}, Lowokwaru`;
    const stadiumCapacity = '35000';

    cy.visit('/admin/stadiums');
    cy.contains('h3', 'Daftar Stadion').should('be.visible');

    cy.get('a[href$="/admin/stadiums/create"]').click();
    cy.url().should('include', '/admin/stadiums/create');
    cy.contains('h3', 'Tambah Stadion Baru').should('be.visible');

    cy.get('input[name="name"]').should('be.visible').clear().type(stadiumName);
    cy.get('input[name="city"]').should('be.visible').clear().type(stadiumCity);
    cy.get('textarea[name="address"]').should('be.visible').clear().type(stadiumAddress);
    cy.get('input[name="capacity"]').should('be.visible').clear().type(stadiumCapacity);

    cy.contains('button[type="submit"]', 'Simpan Stadion').click();

    cy.url().should('match', /\/admin\/stadiums$/);
    cy.contains('Stadion berhasil ditambahkan.').should('be.visible');
    cy.get('table tbody').should('contain.text', stadiumName);
    cy.get('table tbody').should('contain.text', stadiumCity);
    cy.get('table tbody').should('contain.text', '35,000 kursi');

    cy.screenshot('TC-ADM-002-manajemen-stadion', { capture: 'viewport' });
  });

  /**
   * TC-ADM-003 — Manajemen Pertandingan
   * Tujuan: Memastikan Admin dapat membuka halaman manajemen pertandingan,
   *         menambahkan jadwal pertandingan baru (tanggal > waktu saat ini),
   *         dan memastikan data pertandingan tampil pada daftar.
   */
  it('TC-ADM-003: Manajemen Pertandingan berhasil menambahkan pertandingan baru', () => {
    const uid = buildUniqueSuffix();
    const homeTeam = `Arema Uji ${uid}`;
    const awayTeam = `Persebaya Uji ${uid}`;
    const matchDate = getFutureDateTimeLocal(30);

    cy.visit('/admin/matches');
    cy.contains('h3', 'Daftar Pertandingan').should('be.visible');

    cy.get('a[href$="/admin/matches/create"]').click();
    cy.url().should('include', '/admin/matches/create');
    cy.contains('h3', 'Form Pertandingan').should('be.visible');

    cy.get('input[name="home_team"]').should('be.visible').clear().type(homeTeam);
    cy.get('input[name="away_team"]').should('be.visible').clear().type(awayTeam);

    // Pilih stadion pertama yang valid (lewati option placeholder index 0)
    cy.get('select[name="stadium_id"] option').should('have.length.greaterThan', 1);
    cy.get('select[name="stadium_id"] option')
      .eq(1)
      .then(($option) => {
        cy.get('select[name="stadium_id"]').select($option.val());
      });

    cy.get('input[name="match_date"]').should('be.visible').clear().type(matchDate);
    cy.get('select[name="status"]').select('scheduled');

    cy.contains('button[type="submit"]', 'Simpan').click();

    cy.url().should('match', /\/admin\/matches$/);
    cy.contains('Pertandingan berhasil ditambahkan.').should('be.visible');
    cy.get('table tbody').should('contain.text', `${homeTeam} vs ${awayTeam}`);
    cy.get('table tbody').should('contain.text', 'Dijadwalkan');

    cy.screenshot('TC-ADM-003-manajemen-pertandingan', { capture: 'viewport' });
  });

  /**
   * TC-ADM-004 — Manajemen Kategori Tiket
   * Tujuan: Memastikan Admin dapat membuka halaman kategori tiket, menambahkan
   *         kategori tiket baru dengan harga dan kuota valid pada pertandingan
   *         terjadwal, dan memverifikasi kategori tersimpan pada daftar.
   */
  it('TC-ADM-004: Manajemen Kategori Tiket berhasil menambahkan kategori valid', () => {
    const uid = buildUniqueSuffix();
    const categoryName = `VIP Cypress ${uid}`;
    const price = '250000';
    const quota = '150';

    cy.visit('/admin/ticket-categories');
    cy.contains('h3', 'Daftar Kategori Tiket').should('be.visible');

    cy.get('a[href$="/admin/ticket-categories/create"]').click();
    cy.url().should('include', '/admin/ticket-categories/create');
    cy.contains('h3', 'Tambah Kategori Tiket').should('be.visible');

    // Pilih pertandingan terjadwal pertama yang valid
    cy.get('select[name="football_match_id"] option').should('have.length.greaterThan', 1);
    cy.get('select[name="football_match_id"] option')
      .eq(1)
      .then(($option) => {
        cy.get('select[name="football_match_id"]').select($option.val());
      });

    cy.get('input[name="name"]').should('be.visible').clear().type(categoryName);
    cy.get('input[name="price"]').should('be.visible').clear().type(price);
    cy.get('input[name="quota"]').should('be.visible').clear().type(quota);

    cy.contains('button[type="submit"]', 'Simpan Kategori').click();

    cy.url().should('match', /\/admin\/ticket-categories$/);
    cy.contains('Kategori tiket berhasil ditambahkan.').should('be.visible');
    cy.get('table tbody').should('contain.text', categoryName);
    cy.get('table tbody').should('contain.text', 'Rp 250.000');
    cy.get('table tbody').should('contain.text', `${quota} / ${quota} tersisa`);

    cy.screenshot('TC-ADM-004-kategori-tiket', { capture: 'viewport' });
  });

  /**
   * TC-ADM-005 — Manajemen Pesanan
   * Tujuan: Memastikan Admin dapat membuka halaman daftar pesanan, memfilter
   *         pesanan berdasarkan status pembayaran (Lunas / paid), dan
   *         memastikan seluruh baris yang tampil sesuai kriteria filter.
   */
  it('TC-ADM-005: Manajemen Pesanan memfilter pesanan berdasarkan status pembayaran', () => {
    cy.visit('/admin/orders');
    cy.get('header h2').should('contain.text', 'Kelola Pesanan');
    cy.get('table tbody tr').should('have.length.greaterThan', 0);

    cy.get('select[name="status"]').select('paid');
    cy.contains('button[type="submit"]', 'Filter').click();

    cy.url().should('include', 'status=paid');
    cy.get('select[name="status"]').should('have.value', 'paid');

    cy.get('table tbody tr').should('have.length.greaterThan', 0);
    cy.get('table tbody tr').each(($row) => {
      cy.wrap($row).should('contain.text', 'Lunas');
      cy.wrap($row).should('not.contain.text', 'Menunggu Pembayaran');
      cy.wrap($row).should('not.contain.text', 'Kadaluarsa');
    });

    cy.screenshot('TC-ADM-005-manajemen-pesanan', { capture: 'viewport' });
  });

  /**
   * TC-ADM-006 — Manajemen Sanksi dan Blacklist Suporter
   * Tujuan: Memastikan Admin dapat membuka halaman manajemen sanksi & blacklist,
   *         melakukan pencarian data suporter berdasarkan nama, dan memverifikasi
   *         hasil pencarian tampil sesuai kriteria.
   */
  it('TC-ADM-006: Manajemen Sanksi berhasil mencari data suporter', () => {
    cy.env(['SUPPORTER_SEARCH_NAME']).then(({ SUPPORTER_SEARCH_NAME }) => {
      const supporterKeyword = SUPPORTER_SEARCH_NAME || 'Budi Santoso';

      cy.visit('/admin/sanctions');
      cy.contains('h3', 'Sistem Manajemen Sanksi & Blacklist Suporter').should('be.visible');

      // Verifikasi kartu statistik sanksi ditampilkan
      cy.contains('Total Suporter').should('be.visible');
      cy.contains('Aktif Blacklist').should('be.visible');
      cy.contains('Bebas Sanksi').should('be.visible');
      cy.contains('Histori Kasus').should('be.visible');

      cy.get('input[name="search"]').should('be.visible').clear().type(supporterKeyword);
      cy.contains('button[type="submit"]', 'Filter').click();

      cy.url().should('include', 'search=');
      cy.get('input[name="search"]').should('have.value', supporterKeyword);

      cy.get('table tbody tr').should('have.length.greaterThan', 0);
      cy.get('table tbody tr').each(($row) => {
        cy.wrap($row).should('contain.text', supporterKeyword);
      });

      cy.screenshot('TC-ADM-006-manajemen-sanksi', { capture: 'viewport' });
    });
  });
});

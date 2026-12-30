<?php

use App\Models\{User, Stadium, FootballMatch, TicketCategory, Order, Ticket};

beforeEach(function () {
    $this->withoutVite();
    $this->admin = User::factory()->create();
    $this->admin->forceFill(['role' => 'admin'])->save();
    $this->stadium = Stadium::create(['name' => 'Kanjuruhan', 'city' => 'Malang', 'address' => 'Jl. Trunojoyo', 'capacity' => 1000]);
});

function buatPertandingan(int $stadiumId): FootballMatch
{
    return FootballMatch::create(['home_team' => 'Arema', 'away_team' => 'Persebaya', 'stadium_id' => $stadiumId, 'match_date' => now()->addWeek(), 'status' => 'scheduled']);
}

function buatKategori(int $stadiumId): TicketCategory
{
    return TicketCategory::create(['football_match_id' => buatPertandingan($stadiumId)->id, 'name' => 'VIP', 'price' => 100000, 'quota' => 10]);
}

function buatPesanan(string $nama, string $status): Order
{
    $user = User::factory()->create(['name' => $nama]);
    return Order::create(['user_id' => $user->id, 'total_price' => 100000, 'payment_status' => $status]);
}

test('WB-STD-01 stadion dipakai pertandingan tidak dihapus', function () {
    buatPertandingan($this->stadium->id);
    $this->actingAs($this->admin)->delete("/admin/stadiums/{$this->stadium->id}")
        ->assertRedirect('/admin/stadiums')->assertSessionHas('error');
    $this->assertDatabaseHas('stadiums', ['id' => $this->stadium->id]);
});

test('WB-STD-02 stadion tanpa pertandingan dihapus', function () {
    $this->actingAs($this->admin)->delete("/admin/stadiums/{$this->stadium->id}")
        ->assertRedirect('/admin/stadiums')->assertSessionHas('success');
    $this->assertDatabaseMissing('stadiums', ['id' => $this->stadium->id]);
});

test('WB-TKT-01 kategori dengan tiket tidak dihapus', function () {
    $kategori = buatKategori($this->stadium->id);
    Ticket::create(['order_id' => buatPesanan('Budi', 'paid')->id, 'ticket_category_id' => $kategori->id, 'seat_number' => 'A1']);
    $this->actingAs($this->admin)->delete("/admin/ticket-categories/{$kategori->id}")
        ->assertRedirect('/admin/ticket-categories')->assertSessionHas('error');
    $this->assertDatabaseHas('ticket_categories', ['id' => $kategori->id]);
});

test('WB-TKT-02 kategori tanpa tiket dihapus', function () {
    $kategori = buatKategori($this->stadium->id);
    $this->actingAs($this->admin)->delete("/admin/ticket-categories/{$kategori->id}")
        ->assertRedirect('/admin/ticket-categories')->assertSessionHas('success');
    $this->assertDatabaseMissing('ticket_categories', ['id' => $kategori->id]);
});

test('WB-ORD-01 filter status dan pencarian nama', function () {
    $cocok = buatPesanan('Budi', 'paid');
    buatPesanan('Budi', 'pending');
    buatPesanan('Sari', 'paid');
    $r = $this->actingAs($this->admin)->get('/admin/orders?status=paid&search=Budi')->assertOk();
    expect($r->viewData('orders')->pluck('id')->all())->toBe([$cocok->id]);
});

test('WB-ORD-02 tanpa parameter menampilkan semua pesanan', function () {
    buatPesanan('Budi', 'paid');
    buatPesanan('Sari', 'pending');
    $r = $this->actingAs($this->admin)->get('/admin/orders')->assertOk();
    expect($r->viewData('orders')->total())->toBe(2);
});

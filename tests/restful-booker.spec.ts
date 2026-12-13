import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';


test.describe('Restful-Booker API Lifecycle', () => {
  let authToken: string;
  let bookingId: number;

  test.beforeAll(async ({ request }) => {
    const authResponse = await request.post('/auth', {
      data: { username: 'admin', password: 'password123' },
    });
    expect(authResponse.ok()).toBeTruthy();
    const authBody = await authResponse.json();
    authToken = authBody.token;
  });

  test('Health check (GET /ping)', async ({ request }) => {
    const response = await request.get('/ping');
    expect(response.status()).toBe(201); //
  }); 

   test('CRUD flow: Create, Read, Patch, and Delete booking @smoke', async ({ request }) => {
    // Create Booking
    const createRes = await request.post('/booking', {
      data: {
        firstname: 'Jim',
        lastname: 'Brown',
        totalprice: 111,
        depositpaid: true,
        bookingdates: { checkin: '2026-05-01', checkout: '2026-05-05' },
        additionalneeds: 'Breakfast',
      },
    });
    expect(createRes.status()).toBe(200);
    const createBody = await createRes.json();
    bookingId = createBody.bookingid;
    expect(bookingId).toBeTruthy();

    // Read Booking
    const getRes = await request.get(`/booking/${bookingId}`);
    expect(getRes.status()).toBe(200);
    expect((await getRes.json()).lastname).toBe('Brown');

    // Partial Update
    const patchRes = await request.patch(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${authToken}` },
      data: { firstname: 'James', additionalneeds: 'Late Checkout' },
    });
    expect(patchRes.status()).toBe(200);

    // Delete Booking
    const deleteRes = await request.delete(`/booking/${bookingId}`, {
      headers: { Cookie: `token=${authToken}` },
    });
    expect(deleteRes.status()).toBe(201); //

    // Verify Deletion
    const verifyGet = await request.get(`/booking/${bookingId}`);
    expect(verifyGet.status()).toBe(404);
  }); 

  test('create booking using JSON file', async ({ request }) => {
  const payload = JSON.parse(fs.readFileSync('./tests/test-data/booking.json', 'utf-8'));
  const response = await request.post('/booking', { data: payload });
  expect(response.ok()).toBeTruthy(); 
  });
});

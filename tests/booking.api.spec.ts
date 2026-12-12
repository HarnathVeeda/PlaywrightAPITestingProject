import { test, expect } from '@playwright/test';

test('ping the heartbeat endpoint', async ({ request }) => {
  const res = await request.get('/ping');
  expect(res.status()).toBe(201);
//  expect(res.headers()['content-type']).toContain('application/json');
    //const responseBody = await res.json();
    //expect(responseBody).toEqual({ "status": "Created" });
    const statusCode = res.status();
    console.log(`Status code: ${statusCode}`);
    //console.log(`Response body: ${JSON.stringify(responseBody)}`);
    const contentType = res.headers()['content-type'];
    console.log(`Content-Type: ${contentType}`);    

});

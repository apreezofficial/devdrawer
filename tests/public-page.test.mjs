import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicAddress, readPublicPage } from '../src/lib/public-page.ts';

test('website checks reject local and private network addresses', () => {
  for (const address of ['127.0.0.1','10.0.0.1','172.16.0.1','192.168.1.1','169.254.169.254','100.64.0.1','0.0.0.0','::1','fc00::1','fe80::1','::ffff:127.0.0.1']) assert.equal(isPublicAddress(address),false,address);
  for (const address of ['8.8.8.8','1.1.1.1','2606:4700:4700::1111']) assert.equal(isPublicAddress(address),true,address);
});
test('website checks reject non-HTTPS, credentials and custom ports', async () => {
  for (const url of ['http://example.com','https://user:password@example.com','https://example.com:8080']) await assert.rejects(readPublicPage(url),/public HTTPS/);
  await assert.rejects(readPublicPage('https://127.0.0.1'),/public website/);
});

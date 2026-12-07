/**
 * Capture the screenshots in docs/screenshots/ from a WordPress prepared by
 * seed.php.
 *
 * Usage:
 *   node .github/scripts/screenshots/capture.mjs <base-url> [out-dir]
 *
 * The admin account is read from ESG_SHOT_USER / ESG_SHOT_PASS (default
 * admin / admin, which is what a throwaway install uses). ESG_SHOT_RESOLVE
 * maps the base URL's host to a local address (`127.0.0.1:8891`), so the
 * site runs under a fictitious domain and the addresses in the shots stay
 * neutral.
 *
 * Every detail typed into the form is invented. Each shot is the element it
 * shows, not the whole window, so no browser or admin chrome is in it.
 */

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [ base, outDir = 'docs/screenshots' ] = process.argv.slice( 2 );
if ( ! base ) {
	console.error( 'Usage: node capture.mjs <base-url> [out-dir]' );
	process.exit( 1 );
}
const user = process.env.ESG_SHOT_USER || 'admin';
const pass = process.env.ESG_SHOT_PASS || 'admin';
mkdirSync( outDir, { recursive: true } );

// The details typed into the form: fictitious, as the README says.
const PERSON = {
	name: 'Maria da Silva',
	role: 'Teacher',
	email: 'maria.silva',
	phone: '55 11 3397-1234',
	school: 'EMEF Example School',
	address: 'Rua Exemplo, 100',
	postal: '05500-000',
};

async function open( page, url ) {
	await page.goto( url );
	await page.waitForLoadState( 'networkidle' );
}

async function shot( locator, name ) {
	await locator.page().mouse.move( 0, 0 );
	await locator.page().waitForTimeout( 400 );
	await locator.screenshot( { path: join( outDir, `${ name }.png` ) } );
	console.log( name );
}

const resolve = process.env.ESG_SHOT_RESOLVE;
const browser = await chromium.launch(
	resolve ? { args: [ `--host-resolver-rules=MAP ${ new URL( base ).hostname } ${ resolve }` ] } : {}
);

// The form, filled and generated, then its preview in dark mode.
const visitor = await ( await browser.newContext( { viewport: { width: 640, height: 900 }, deviceScaleFactor: 2 } ) ).newPage();
await open( visitor, `${ base }/email-signature/` );
await visitor.selectOption( 'select.esg-model', 'staff_school' );
for ( const [ key, value ] of Object.entries( PERSON ) ) {
	await visitor.fill( `.esg-form [name="${ key }"]`, value );
}
await visitor.click( '.esg-form button[type="submit"]' );
await visitor.locator( '.esg-preview' ).waitFor();
await shot( visitor.locator( '.esg-generator' ), '1-form' );
await visitor.check( '.esg-dark-toggle' );
await shot( visitor.locator( '.esg-preview' ), '2-preview-dark' );

// The settings, one tab at a time.
const admin = await ( await browser.newContext( { viewport: { width: 1260, height: 900 } } ) ).newPage();
await admin.goto( `${ base }/wp-login.php` );
await admin.fill( '#user_login', user );
await admin.fill( '#user_pass', pass );
await Promise.all( [ admin.waitForNavigation(), admin.click( '#wp-submit' ) ] );
for ( const [ name, tab ] of [
	[ '3-general', 'general' ],
	[ '4-layout', 'layout' ],
	[ '5-download', 'download' ],
	[ '6-units', 'regions' ],
	[ '7-fields', 'fields' ],
	[ '8-documentation', 'documentation' ],
] ) {
	await open( admin, `${ base }/wp-admin/options-general.php?page=email-signature-generator&tab=${ tab }` );
	await shot( admin.locator( '.wrap' ).first(), name );
}

await browser.close();

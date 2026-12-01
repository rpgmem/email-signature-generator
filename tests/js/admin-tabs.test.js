import { beforeEach, describe, expect, it } from 'vitest';
import { runScript } from './helpers.js';

function tab( id, active ) {
	return `<li><a class="esg-tabs__tab${ active ? ' is-active' : '' }" href="?page=x&tab=${ id }" data-esg-tab="${ id }" aria-selected="${ active }">${ id }</a></li>`;
}

function panel( id, active, inner = '' ) {
	return `<div class="esg-tabs__panel${ active ? ' is-active' : '' }" id="esg-panel-${ id }">${ inner }</div>`;
}

beforeEach( () => {
	window.esgAdmin = {};
	window.history.replaceState( null, '', '/wp-admin/options-general.php?page=x' );
	document.body.innerHTML = `<form>
		<input type="hidden" name="_wp_http_referer" value="/wp-admin/options-general.php?page=x&amp;settings-updated=true">
		<div class="esg-tabs"><ul>${ tab( 'general', true ) }${ tab( 'logo', false ) }</ul>
		<div>${ panel( 'general', true ) }${ panel( 'logo', false, '<input id="w" type="number" required>' ) }</div></div>
	</form>`;
	runScript( 'assets/js/admin-settings.js' );
} );

describe( 'settings tabs', () => {
	it( 'marks the tabs ready, so the hidden panels hide only with JavaScript', () => {
		expect( document.querySelector( '.esg-tabs' ).classList.contains( 'is-ready' ) ).toBe( true );
	} );

	it( 'switches panel, address and the page a save returns to', () => {
		document.querySelector( '[data-esg-tab="logo"]' ).click();

		expect( document.getElementById( 'esg-panel-logo' ).classList.contains( 'is-active' ) ).toBe( true );
		expect( document.getElementById( 'esg-panel-general' ).classList.contains( 'is-active' ) ).toBe( false );
		expect( document.querySelector( '[data-esg-tab="logo"]' ).getAttribute( 'aria-selected' ) ).toBe( 'true' );
		expect( document.querySelector( '[data-esg-tab="general"]' ).getAttribute( 'aria-selected' ) ).toBe( 'false' );
		expect( window.location.search ).toBe( '?page=x&tab=logo' );
		expect( document.querySelector( 'input[name="_wp_http_referer"]' ).value ).toBe( '/wp-admin/options-general.php?page=x&tab=logo' );
	} );

	it( 'opens the panel of a field the browser refuses', () => {
		document.getElementById( 'w' ).dispatchEvent( new Event( 'invalid', { cancelable: true } ) );
		expect( document.getElementById( 'esg-panel-logo' ).classList.contains( 'is-active' ) ).toBe( true );
	} );

	it( 'ignores a tab with no panel', () => {
		document.querySelector( '[data-esg-tab="general"]' ).setAttribute( 'data-esg-tab', 'nope' );
		document.querySelector( '[data-esg-tab="nope"]' ).click();
		expect( document.getElementById( 'esg-panel-general' ).classList.contains( 'is-active' ) ).toBe( true );
	} );

	it( 'shows the documentation navigation in the side column on that tab only, in place of Save', () => {
		document.querySelector( '.esg-tabs ul' ).insertAdjacentHTML( 'beforeend', tab( 'documentation', false ) );
		document.querySelector( '.esg-tabs > div' ).insertAdjacentHTML( 'beforeend', panel( 'documentation', false ) );
		document.querySelector( 'form' ).insertAdjacentHTML( 'beforeend', '<div class="esg-settings"><div class="esg-submit"></div><nav class="esg-doc-contents" hidden></nav></div>' );
		runScript( 'assets/js/admin-settings.js' );
		const docs = document.querySelectorAll( '[data-esg-tab="documentation"]' );
		docs[ docs.length - 1 ].click();
		expect( document.querySelector( '.esg-doc-contents' ).hidden ).toBe( false );
		expect( document.querySelector( '.esg-submit' ).hidden ).toBe( true );
		document.querySelector( '[data-esg-tab="general"]' ).click();
		expect( document.querySelector( '.esg-doc-contents' ).hidden ).toBe( true );
		expect( document.querySelector( '.esg-submit' ).hidden ).toBe( false );
	} );
} );

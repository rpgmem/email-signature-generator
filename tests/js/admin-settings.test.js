import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runScript } from './helpers.js';

// The failure paths and the smaller parts of admin-settings.js (#182);
// the happy paths are in admin-autosave.test.js and admin-tabs.test.js.

function toggle( key, checked = true ) {
	return `<label class="esg-toggle"><input type="checkbox" value="1"${ checked ? ' checked' : '' } data-esg-autosave="${ key }"><span class="esg-toggle-track"></span></label>`;
}

function flush() {
	return new Promise( ( resolve ) => setTimeout( resolve, 0 ) );
}

function change( element ) {
	element.dispatchEvent( new Event( 'change' ) );
}

beforeEach( () => {
	window.esgAdmin = { ajaxUrl: '/ajax', action: 'esg_autosave', nonce: 'n', saving: 'Saving', saved: 'Saved', failed: 'Not saved' };
	delete window.wp;
} );

afterEach( () => {
	vi.useRealTimers();
	document.body.innerHTML = '';
} );

describe( 'an autosave that fails', () => {
	it( 'puts a toggle back, with its rows, when the network fails', async () => {
		document.body.innerHTML = `<p>${ toggle( 'restrict_email_domain', false ) }</p><p data-esg-shown-by="restrict_email_domain">domains</p>`;
		window.fetch = vi.fn( () => Promise.reject( new TypeError( 'Failed to fetch' ) ) );
		runScript( 'assets/js/admin-settings.js' );
		const box = document.querySelector( 'input' );
		const row = document.querySelector( '[data-esg-shown-by]' );

		box.checked = true;
		change( box );
		expect( row.hidden ).toBe( false );
		await flush();

		expect( box.checked ).toBe( false );
		expect( row.hidden ).toBe( true );
		const badge = document.querySelector( '.esg-autosave-badge' );
		expect( badge.className ).toContain( '--error' );
		expect( badge.textContent ).toBe( 'Failed to fetch' );
	} );

	it( 'says the generic message when a failure carries none', async () => {
		document.body.innerHTML = `<p>${ toggle( 'offer_download' ) }</p>`;
		window.fetch = vi.fn( () => Promise.reject( null ) );
		runScript( 'assets/js/admin-settings.js' );
		const box = document.querySelector( 'input' );
		box.checked = false;
		change( box );
		await flush();

		expect( box.checked ).toBe( true );
		expect( document.querySelector( '.esg-autosave-badge' ).textContent ).toBe( 'Not saved' );
	} );

	it( 'puts a select back to the value it last saved', async () => {
		document.body.innerHTML = '<select data-esg-autosave="dark_mode"><option value="auto" selected>Auto</option><option value="on">On</option></select>';
		window.fetch = vi.fn()
			.mockResolvedValueOnce( { json: () => Promise.resolve( { success: true, data: { value: 'on' } } ) } )
			.mockResolvedValueOnce( { json: () => Promise.resolve( { success: false } ) } );
		runScript( 'assets/js/admin-settings.js' );
		const select = document.querySelector( 'select' );

		select.value = 'on';
		change( select );
		expect( window.fetch.mock.calls[ 0 ][ 1 ].body.get( 'value' ) ).toBe( 'on' );
		await flush();
		expect( select.value ).toBe( 'on' );

		select.value = 'auto';
		change( select );
		await flush();
		expect( select.value ).toBe( 'on' );
		expect( document.querySelector( '.esg-autosave-badge' ).textContent ).toBe( 'Not saved' );
	} );

	it( 'keeps one badge per toggle, and hides it a moment after a save', async () => {
		vi.useFakeTimers( { toFake: [ 'setTimeout', 'clearTimeout' ] } );
		document.body.innerHTML = `<p>${ toggle( 'offer_download' ) }</p>`;
		window.fetch = vi.fn( () => Promise.resolve( { json: () => Promise.resolve( { success: true, data: { value: true } } ) } ) );
		runScript( 'assets/js/admin-settings.js' );
		const box = document.querySelector( 'input' );
		change( box );
		await vi.advanceTimersByTimeAsync( 0 );
		change( box );
		await vi.advanceTimersByTimeAsync( 0 );

		expect( document.querySelectorAll( '.esg-autosave-badge' ) ).toHaveLength( 1 );
		const badge = document.querySelector( '.esg-autosave-badge' );
		expect( badge.hidden ).toBe( false );
		await vi.advanceTimersByTimeAsync( 1800 );
		expect( badge.hidden ).toBe( true );
	} );

	it( 'keeps the badge of a save still running when an earlier one would have hidden it', async () => {
		vi.useFakeTimers( { toFake: [ 'setTimeout', 'clearTimeout' ] } );
		document.body.innerHTML = `<p>${ toggle( 'offer_download' ) }</p>`;
		let answer;
		window.fetch = vi.fn()
			.mockImplementationOnce( () => Promise.resolve( { json: () => Promise.resolve( { success: true, data: { value: true } } ) } ) )
			.mockImplementationOnce( () => new Promise( ( resolve ) => {
				answer = resolve;
			} ) );
		runScript( 'assets/js/admin-settings.js' );
		const box = document.querySelector( 'input' );
		change( box );
		await vi.advanceTimersByTimeAsync( 1000 );
		change( box );
		await vi.advanceTimersByTimeAsync( 1000 );

		const badge = document.querySelector( '.esg-autosave-badge' );
		expect( badge.hidden ).toBe( false );
		expect( badge.textContent ).toBe( 'Saving' );
		answer( { json: () => Promise.resolve( { success: true, data: { value: false } } ) } );
		await vi.advanceTimersByTimeAsync( 0 );
		expect( badge.textContent ).toBe( 'Saved' );
	} );

	it( 'tells the other scripts what was saved', async () => {
		document.body.innerHTML = `<p>${ toggle( 'offer_download' ) }</p>`;
		window.fetch = vi.fn( () => Promise.resolve( { json: () => Promise.resolve( { success: true, data: { value: true } } ) } ) );
		const heard = vi.fn();
		document.addEventListener( 'esg:setting-saved', heard );
		runScript( 'assets/js/admin-settings.js' );
		change( document.querySelector( 'input' ) );
		await flush();
		document.removeEventListener( 'esg:setting-saved', heard );

		expect( heard.mock.calls[ 0 ][ 0 ].detail ).toEqual( { key: 'offer_download', value: true } );
	} );

	it( 'saves nothing where the browser has no fetch', () => {
		document.body.innerHTML = `<p>${ toggle( 'offer_download' ) }</p><p data-esg-hidden-by="offer_download">off</p>`;
		const fetch = window.fetch;
		delete window.fetch;
		try {
			runScript( 'assets/js/admin-settings.js' );
			const box = document.querySelector( 'input' );
			box.checked = false;
			change( box );
			// The rows still follow the toggle.
			expect( document.querySelector( '[data-esg-hidden-by]' ).hidden ).toBe( false );
			expect( document.querySelector( '.esg-autosave-badge' ) ).toBeNull();
		} finally {
			window.fetch = fetch;
		}
	} );
} );

describe( 'the models group', () => {
	it( 'posts every model still ticked', () => {
		document.body.innerHTML = `<p><input type="checkbox" value="a" checked data-esg-autosave="models"></p><p><input type="checkbox" value="b" checked data-esg-autosave="models"></p>`;
		window.fetch = vi.fn( () => new Promise( () => {} ) );
		runScript( 'assets/js/admin-settings.js' );
		const [ a ] = document.querySelectorAll( 'input' );
		a.checked = false;
		change( a );
		expect( window.fetch.mock.calls[ 0 ][ 1 ].body.getAll( 'value[]' ) ).toEqual( [ 'b' ] );
	} );
} );

describe( 'the rows a toggle governs', () => {
	it( 'reads a toggle that is missing as off', () => {
		document.body.innerHTML = '<p data-esg-shown-by="gone">a</p><p data-esg-hidden-by="gone">b</p>';
		runScript( 'assets/js/admin-settings.js' );
		expect( document.querySelector( '[data-esg-shown-by]' ).hidden ).toBe( true );
		expect( document.querySelector( '[data-esg-hidden-by]' ).hidden ).toBe( false );
	} );

	it( 'puts the design fields back to their defaults when the design is switched off', () => {
		window.esgAdmin = {};
		document.body.innerHTML = `<p>${ toggle( 'custom_style' ) }</p>
			<div data-esg-shown-by="custom_style">
				<input type="text" value="#123456" data-esg-default="#000000">
				<input type="radio" name="r" value="left" data-esg-default="center">
				<input type="radio" name="r" value="center" checked data-esg-default="center">
			</div>`;
		runScript( 'assets/js/admin-settings.js' );
		const design = document.querySelector( '[data-esg-autosave]' );
		const [ text, left, center ] = document.querySelectorAll( '[data-esg-default]' );
		left.checked = true;

		// Switching it on changes nothing.
		change( design );
		expect( text.value ).toBe( '#123456' );

		design.checked = false;
		change( design );
		expect( text.value ).toBe( '#000000' );
		expect( left.checked ).toBe( false );
		expect( center.checked ).toBe( true );
		expect( text.closest( '[data-esg-shown-by]' ).hidden ).toBe( true );
	} );
} );

describe( 'the copy buttons', () => {
	function button() {
		return document.querySelector( 'button' );
	}

	beforeEach( () => {
		window.esgAdmin.copied = 'Copied';
		document.body.innerHTML = '<input id="sc" value="[email_signature]" readonly><button type="button" data-esg-copy="sc">Copy</button>';
	} );

	afterEach( () => {
		Object.defineProperty( window.navigator, 'clipboard', { value: undefined, configurable: true } );
		delete document.execCommand;
	} );

	it( 'does nothing when the field is gone', () => {
		runScript( 'assets/js/admin-settings.js' );
		document.getElementById( 'sc' ).remove();
		button().click();
		expect( button().textContent ).toBe( 'Copy' );
	} );

	it( 'leaves the text selected when the clipboard refuses', async () => {
		Object.defineProperty( window.navigator, 'clipboard', { value: { writeText: () => Promise.reject( new Error( 'denied' ) ) }, configurable: true } );
		runScript( 'assets/js/admin-settings.js' );
		button().click();
		await flush();
		expect( button().textContent ).toBe( 'Copy' );
	} );

	it( 'falls back to the copy command, then puts the label back', async () => {
		vi.useFakeTimers( { toFake: [ 'setTimeout', 'clearTimeout' ] } );
		Object.defineProperty( window.navigator, 'clipboard', { value: undefined, configurable: true } );
		document.execCommand = vi.fn( () => true );
		runScript( 'assets/js/admin-settings.js' );
		button().click();
		expect( document.execCommand ).toHaveBeenCalledWith( 'copy' );
		expect( button().textContent ).toBe( 'Copied' );
		await vi.advanceTimersByTimeAsync( 1800 );
		expect( button().textContent ).toBe( 'Copy' );
	} );

	it( 'says nothing when the copy command fails', () => {
		Object.defineProperty( window.navigator, 'clipboard', { value: undefined, configurable: true } );
		document.execCommand = vi.fn( () => false );
		runScript( 'assets/js/admin-settings.js' );
		button().click();
		expect( button().textContent ).toBe( 'Copy' );
	} );

	it( 'keeps its own label when no word for copied is given', () => {
		delete window.esgAdmin.copied;
		Object.defineProperty( window.navigator, 'clipboard', { value: undefined, configurable: true } );
		document.execCommand = vi.fn( () => true );
		runScript( 'assets/js/admin-settings.js' );
		button().click();
		expect( button().textContent ).toBe( 'Copy' );
	} );
} );

describe( 'a link to another tab', () => {
	it( 'opens that tab', () => {
		window.esgAdmin = {};
		document.body.innerHTML = `<div class="esg-tabs">
			<a data-esg-tab="general" class="is-active">General</a><a data-esg-tab="logo">Logo</a>
			<div class="esg-tabs__panel is-active" id="esg-panel-general"><a href="#" data-esg-goto="logo">Logo settings</a></div>
			<div class="esg-tabs__panel" id="esg-panel-logo"></div>
		</div>`;
		runScript( 'assets/js/admin-settings.js' );
		document.querySelector( '[data-esg-goto]' ).click();
		expect( document.getElementById( 'esg-panel-logo' ).classList.contains( 'is-active' ) ).toBe( true );
	} );
} );

describe( 'the logo picker', () => {
	let frame;

	function markup() {
		document.body.innerHTML = `<img class="esg-logo-preview" src="bundled.png">
			<input class="esg-logo-id" value="0">
			<button class="esg-logo-choose">Choose</button>
			<button class="esg-logo-reset">Reset</button>`;
	}

	function media( image ) {
		const handlers = {};
		frame = {
			on: ( name, handler ) => {
				handlers[ name ] = handler;
			},
			open: vi.fn( () => handlers.select() ),
			state: () => ( { get: () => ( { first: () => ( { toJSON: () => image } ) } ) } ),
		};
		window.wp = { media: vi.fn( () => frame ) };
	}

	beforeEach( () => {
		window.esgAdmin = { choose: 'Choose a logo', use: 'Use this logo', bundledLogo: 'bundled.png' };
		markup();
	} );

	it( 'puts the chosen image in, at its medium size, and opens one frame', () => {
		media( { id: 42, url: 'full.png', sizes: { medium: { url: 'medium.png' } } } );
		runScript( 'assets/js/admin-settings.js' );
		document.querySelector( '.esg-logo-choose' ).click();
		document.querySelector( '.esg-logo-choose' ).click();

		expect( window.wp.media ).toHaveBeenCalledTimes( 1 );
		expect( window.wp.media.mock.calls[ 0 ][ 0 ] ).toMatchObject( { title: 'Choose a logo', button: { text: 'Use this logo' }, multiple: false } );
		expect( frame.open ).toHaveBeenCalledTimes( 2 );
		expect( document.querySelector( '.esg-logo-id' ).value ).toBe( '42' );
		expect( document.querySelector( '.esg-logo-preview' ).src ).toContain( 'medium.png' );
	} );

	it( 'takes the full image when it has no medium size, and resets to the bundled logo', () => {
		media( { id: 7, url: 'small.png' } );
		runScript( 'assets/js/admin-settings.js' );
		document.querySelector( '.esg-logo-choose' ).click();
		expect( document.querySelector( '.esg-logo-preview' ).src ).toContain( 'small.png' );

		document.querySelector( '.esg-logo-reset' ).click();
		expect( document.querySelector( '.esg-logo-id' ).value ).toBe( '0' );
		expect( document.querySelector( '.esg-logo-preview' ).src ).toContain( 'bundled.png' );
	} );

	it( 'binds nothing without the media library', () => {
		runScript( 'assets/js/admin-settings.js' );
		document.querySelector( '.esg-logo-reset' ).click();
		expect( document.querySelector( '.esg-logo-id' ).value ).toBe( '0' );
		document.querySelector( '.esg-logo-id' ).value = '9';
		document.querySelector( '.esg-logo-reset' ).click();
		expect( document.querySelector( '.esg-logo-id' ).value ).toBe( '9' );
	} );
} );

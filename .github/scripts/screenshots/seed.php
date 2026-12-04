<?php
/**
 * Prepares a throwaway WordPress for the screenshots in docs/screenshots/:
 * activates the plugin, publishes a page with the form at /email-signature/,
 * turns on "Remember what was typed", so the form shows its notice, and
 * limits the e-mail field to the department's two domains, as the default
 * install instructions do.
 *
 * Usage: php seed.php /path/to/wp-load.php
 *
 * The plugin stores no personal data, so there is nothing else to seed: what
 * the form shows is typed by capture.mjs, and it is invented.
 *
 * @package EmailSignatureGenerator
 */

// phpcs:ignoreFile -- Developer tooling that never ships (.distignore drops .github/); it writes to a throwaway site from the command line.

if ( 'cli' !== PHP_SAPI ) {
	exit( 1 );
}
if ( empty( $argv[1] ) || ! is_file( $argv[1] ) ) {
	fwrite( STDERR, "Usage: php seed.php /path/to/wp-load.php\n" );
	exit( 1 );
}

require $argv[1];
require_once ABSPATH . 'wp-admin/includes/plugin.php';

use EmailSignatureGenerator\Settings;

activate_plugin( 'email-signature-generator/email-signature-generator.php' );

$page = get_page_by_path( 'email-signature' );
if ( ! $page ) {
	wp_insert_post(
		array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => 'Email signature',
			'post_name'    => 'email-signature',
			'post_content' => '<!-- wp:shortcode -->[email_signature]<!-- /wp:shortcode -->',
		)
	);
}

$settings                          = Settings::get();
$settings['remember_values']       = true;
$settings['restrict_email_domain'] = true;
$settings['email_domains']         = array( 'sme.prefeitura.sp.gov.br', 'edu.sme.prefeitura.sp.gov.br' );
update_option( Settings::OPTION, $settings );

echo home_url( '/email-signature/' ), "\n";

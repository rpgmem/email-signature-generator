<?php
/**
 * Ratchet on CSS written outside a stylesheet.
 *
 * @package EmailSignatureGenerator
 */

declare(strict_types=1);

namespace ESG\Tests\Unit;

use ESG\Tests\Support\InlineStyles;
use PHPUnit\Framework\TestCase;

/**
 * Free Form Certificate's `InlineStyleTest`, under this plugin's prefix.
 *
 * CSS lives in `assets/css` (CLAUDE.md "Code"). What stays inline is frozen
 * here, per file, with the reason, and the register holds both ways: a new
 * occurrence fails (move it to the screen's sheet, or argue it in here), and
 * one that vanished fails too, so the win is locked in.
 *
 * It sees presence, never truth: a wrong reason passes.
 *
 * @coversNothing
 */
final class InlineStyleTest extends TestCase {

	private const SIGNATURE = 'the signature itself: mail clients drop stylesheets and keep only inline styles';

	/**
	 * File => why it writes CSS inline, and every occurrence it is allowed.
	 *
	 * @var array<string, array{reason: string, found: array<string, int>}>
	 */
	private const ALLOWED = array(
		'assets/js/screenshots.js'         => array(
			'reason' => 'the screenshot viewer\'s zoom and pan, a value computed at run time',
			'found'  => array(
				".style.x =: .style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + sca" => 1,
			),
		),
		'assets/js/signature-generator.js' => array(
			'reason' => self::SIGNATURE . '; the stage html2canvas draws the PNG from, sized to the signature it holds; and the preview\'s dark simulation, inside a shadow root no page sheet reaches',
			'found'  => array(
				".style.x =: .style.width = SIGNATURE_WIDTH + 'px'" => 1,
				'<style>: <style' => 1,
				'style=: style="' => 1,
				'style=: style="background: #ffffff; width: 100%; max-width:' => 1,
				'style=: style="display: block; border: 0;' => 1,
				'style=: style="font-size: inherit; font-weight: bold;' => 1,
				'style=: style="height:' => 1,
				'style=: style="margin: 0; padding: 0; font-size: 16px; line-height: 1.2;' => 1,
				'style=: style="margin: 0; padding: 0; font-size: 7px; line-height: 1.2;' => 1,
				'style=: style="margin: 0; padding: 0; font-size: 7px; line-height: 1.2; color: #fffff' => 1,
				'style=: style="padding-left:' => 1,
				'style=: style="padding: 0 10px 0 0; border-right: 3px solid #000000; vertical-align:' => 1,
				'style=: style="padding: 10px 0 10px 10px; width:' => 1,
				'style=: style="text-decoration: none; color: inherit;' => 3,
			),
		),
		'bin/build-standalone.php'         => array(
			'reason' => 'the standalone HTML is one self-contained file, so its stylesheets are inlined into it',
			'found'  => array(
				'<style>: <style' => 1,
			),
		),
		'src/shortcode.php'                => array(
			'reason' => 'the form\'s configured width, inline because a block theme\'s constrained layout sets max-width on every child of the content at the same specificity and loads later; and the Design tab\'s colours as custom properties, generated from the settings and attached to the form\'s sheet',
			'found'  => array(
				'style=: style="%3$s' => 1,
				'wp_add_inline_style: wp_add_inline_style( self::STYLE_HANDLE' => 1,
			),
		),
	);

	public function test_no_new_inline_style(): void {
		$extra = array();
		foreach ( InlineStyles::found() as $file => $occurrences ) {
			foreach ( $occurrences as $key => $count ) {
				$allowed = self::ALLOWED[ $file ]['found'][ $key ] ?? 0;
				if ( $count > $allowed ) {
					$extra[] = "{$file}: {$key} ({$count}, allowed {$allowed})";
				}
			}
		}

		self::assertSame( array(), $extra, 'Move the CSS to the screen\'s stylesheet, or add it to ALLOWED with its reason.' );
	}

	public function test_the_register_only_shrinks(): void {
		$found = InlineStyles::found();
		$gone  = array();
		foreach ( self::ALLOWED as $file => $entry ) {
			foreach ( $entry['found'] as $key => $count ) {
				if ( ( $found[ $file ][ $key ] ?? 0 ) < $count ) {
					$gone[] = "{$file}: {$key}";
				}
			}
		}

		self::assertSame( array(), $gone, 'An allowed occurrence left: lower its count, or drop it from ALLOWED.' );
	}

	public function test_every_reason_says_something(): void {
		foreach ( self::ALLOWED as $file => $entry ) {
			self::assertGreaterThan( 20, strlen( $entry['reason'] ), "{$file} needs a reason." );
		}
	}

	public function test_the_patterns_on_synthetic_source(): void {
		$php = InlineStyles::phpCode( "<?php\n// style=\"a: b\" in a comment\n/** <style> in a docblock */\nconst STYLE = 'x';\necho '<p style=\"margin: 0\">';\nwp_add_inline_style( 'h', \$rule );\necho '<i data-esg-style=\"x\">';\n" );
		self::assertSame(
			array(
				'style=: style="margin: 0' => 1,
				'wp_add_inline_style: wp_add_inline_style( \'h\'' => 1,
			),
			InlineStyles::inCode( $php, true )
		);

		$js = InlineStyles::jsCode( "// el.style.color = 'red';\n/* <style> */\nel.style.display = 'none';\nel.style.color = c;\nel.style.setProperty( '--x', v );\nvar s = '<b style=\"x: y\">// not a comment</b>';\n" );
		self::assertSame(
			array(
				'.style.setProperty: .style.setProperty( \'--x\', v' => 1,
				'.style.x =: .style.color = c' => 1,
				'style=: style="x: y' => 1,
			),
			InlineStyles::inCode( $js, false )
		);
	}

	/**
	 * The scan's self-check: the files it reads are recounted by another
	 * route, and it finds the occurrences the register expects somewhere, so
	 * a scan that reads nothing fails rather than reports a clean tree.
	 */
	public function test_the_scan_cannot_collapse_in_silence(): void {
		$php = (int) shell_exec( 'find ' . escapeshellarg( InlineStyles::root() ) . '/src ' . escapeshellarg( InlineStyles::root() ) . '/bin -name "*.php" | wc -l' ) + 1;
		$js  = count( array_filter( (array) glob( InlineStyles::root() . '/assets/js/*.js' ), static fn( $path ): bool => ! str_ends_with( (string) $path, '.min.js' ) ) );

		self::assertCount( $php, InlineStyles::phpFiles(), 'The PHP walk lost files.' );
		self::assertCount( $js, InlineStyles::jsFiles(), 'The script listing lost files.' );
		self::assertGreaterThan( 0, $js );
		self::assertNotEmpty( InlineStyles::found(), 'The scan found nothing at all.' );
	}
}

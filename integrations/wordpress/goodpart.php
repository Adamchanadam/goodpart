<?php
/**
 * Plugin Name:       GoodPart
 * Plugin URI:        https://adamchanadam.github.io/goodpart/
 * Description:       An AI watches the whole film and sets out its best moments. Add the film to a post with one block.
 * Version:           1.4.2
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Adam Chan
 * Author URI:        https://github.com/Adamchanadam
 * License:           MIT
 * License URI:       https://opensource.org/license/mit
 * Text Domain:       goodpart
 * Update URI:        https://github.com/Adamchanadam/goodpart
 */

namespace GoodPart;

defined( 'ABSPATH' ) || exit;

const VERSION = '1.4.2';
const SLUG    = '[a-z0-9][a-z0-9-]{0,60}';                         // A staging folder starts with "_", so it can never be taken for a film.
const FILE    = '/^[a-z0-9][a-z0-9_-]{0,60}\.(json|mp4|webp)$/i';  // The only kinds of file in a film folder. Nothing a server could run.

/** Folder and address of a film, both in wp-content/uploads/goodpart/. */
function place( $name = '' ) {
	$up = wp_upload_dir( null, false );
	return array( $up['basedir'] . '/goodpart' . ( $name ? "/$name" : '' ), set_url_scheme( $up['baseurl'] . '/goodpart' . ( $name ? "/$name" : '' ) ) );
}

function read( $dir ) {
	$film = is_file( "$dir/film.json" ) ? json_decode( file_get_contents( "$dir/film.json" ), true ) : null;
	return isset( $film['title'], $film['video'], $film['panels'][0]['still'] ) && is_string( $film['title'] ) ? $film : null;
}

/** What the editor needs to know about a film, or null if there is no such film. */
function about( $slug ) {
	list( $dir, $url ) = place( $slug );
	$film = read( $dir );
	return $film ? array(
		'slug'     => $slug,
		'title'    => $film['title'],
		'panels'   => count( $film['panels'] ),
		'pictures' => array_map( function ( $p ) use ( $url ) { return $url . '/' . rawurlencode( $p['still'] ); }, array_slice( $film['panels'], 0, 6 ) ),
	) : null;
}

function clear( $dir ) {
	foreach ( is_dir( $dir ) ? scandir( $dir ) : array() as $f ) {
		is_file( "$dir/$f" ) && wp_delete_file( "$dir/$f" );
	}
	return ! is_dir( $dir ) || rmdir( $dir );
}

// ── On the page ──

function render( $atts ) {
	$slug = isset( $atts['film'] ) ? (string) $atts['film'] : '';
	if ( ! preg_match( '/^' . SLUG . '$/', $slug ) ) { return ''; }
	list( $dir, $url ) = place( $slug );
	$film = read( $dir );
	if ( ! $film ) { return ''; }
	$link = sprintf( '<a href="%s">%s</a>', esc_url( "$url/full.mp4" ), esc_html( $film['title'] ) );
	if ( is_feed() ) { return "<p>$link</p>"; }
	wp_enqueue_script_module( 'goodpart', plugins_url( 'good-part.js', __FILE__ ), array(), VERSION );
	$look = (int) ( $atts['panels'] ?? 0 ) > 0 ? sprintf( ' panels="%d"', $atts['panels'] ) : '';
	$look .= in_array( $atts['theme'] ?? '', array( 'gallery', 'cinema', 'soft' ), true ) ? sprintf( ' theme="%s"', $atts['theme'] ) : '';
	return sprintf( '<good-part src="%s"%s>%s</good-part>', esc_url( "$url/film.json" ), $look, $link );
}

add_action( 'init', function () {
	wp_register_script( 'goodpart-editor', plugins_url( 'editor.js', __FILE__ ), array( 'wp-api-fetch', 'wp-block-editor', 'wp-blocks', 'wp-components', 'wp-element', 'wp-i18n' ), VERSION, true );
	wp_set_script_translations( 'goodpart-editor', 'goodpart', __DIR__ . '/languages' );
	register_block_type( __DIR__, array( 'render_callback' => function ( $atts ) {
		$html = render( $atts );
		return $html && ! is_feed() ? '<div ' . get_block_wrapper_attributes() . ">$html</div>" : $html;
	} ) );
	add_shortcode( 'goodpart', function ( $atts ) { return render( (array) $atts ); } );
} );

// ── New versions ── They appear on WordPress's own Updates page, and WordPress installs them only when the owner says so.
// The newest version is read from the release itself, so an update is never offered before its ZIP can be downloaded.
// Before the plugin enters the wordpress.org directory, a version without "Update URI" and this part must go out here first.

add_filter( 'update_plugins_github.com', function ( $update, $data, $file ) {
	if ( 'goodpart/goodpart.php' !== $file || plugin_basename( __FILE__ ) !== $file || get_site_transient( 'goodpart_no_answer' ) ) { return $update; }   // Every plugin that lives on GitHub comes through here.
	$answer = wp_remote_head( 'https://github.com/Adamchanadam/goodpart/releases/latest', array( 'redirection' => 0, 'timeout' => 4, 'user-agent' => 'GoodPart' ) );   // The usual user agent would send this site's address.
	if ( ! preg_match( '#/Adamchanadam/goodpart/releases/tag/v(\d+\.\d+\.\d+)$#D', (string) wp_remote_retrieve_header( $answer, 'location' ), $found ) ) {
		set_site_transient( 'goodpart_no_answer', 1, HOUR_IN_SECONDS );
		return $update;
	}
	return array(
		'slug'    => 'goodpart',
		'version' => $found[1],
		'tested'  => '7.2',
		'url'     => 'https://github.com/Adamchanadam/goodpart/releases/tag/v' . $found[1],
		'package' => 'https://github.com/Adamchanadam/goodpart/releases/download/v' . $found[1] . '/goodpart-wordpress.zip',
	);
}, 10, 3 );

add_filter( 'plugins_api', function ( $result, $action, $args ) {   // "View details": our own release notes, not a plugin of the same name in the wordpress.org directory.
	return 'plugin_information' !== $action || 'goodpart' !== ( $args->slug ?? '' ) ? $result : (object) array(
		'name'     => 'GoodPart',
		'slug'     => 'goodpart',
		'version'  => '',
		'homepage' => 'https://github.com/Adamchanadam/goodpart',
		'sections' => array( 'changelog' => '<p><a href="https://github.com/Adamchanadam/goodpart/releases" target="_blank" rel="noopener">github.com/Adamchanadam/goodpart/releases</a></p>' ),
	);
}, 10, 3 );

// ── Adding a film: the editor sends each file in small parts, then asks for the film to be put in place ──

function problem( $code, $status = 400, $detail = '' ) {
	return new \WP_Error( "goodpart_$code", $detail ? $detail : $code, array( 'status' => $status ) );
}

/** Someone who may upload may add a film. Replacing or deleting one can change other people's posts. */
function may( $req ) {
	return current_user_can( 'upload_files' ) && ( ! is_dir( place( $req['film'] )[0] ) || current_user_can( 'edit_others_posts' ) );
}

function staging( $slug ) { return place( "_$slug-" . get_current_user_id() )[0]; }

function add_part( $req ) {
	$part = $req->get_file_params()['part'] ?? null;
	$name = (string) $req['name'];
	$at   = (int) $req['at'];
	if ( ! preg_match( FILE, $name ) || $at < 0 ) { return problem( 'file' ); }
	if ( ! $part || UPLOAD_ERR_OK !== $part['error'] || ! is_uploaded_file( $part['tmp_name'] ) ) { return problem( 'part' ); }
	$dir = staging( $req['film'] );
	if ( ! wp_mkdir_p( $dir ) ) { return problem( 'write', 500 ); }
	$f = fopen( "$dir/$name", 'c+b' );
	if ( ! $f ) { return problem( 'write', 500 ); }
	$ok = fstat( $f )['size'] >= $at && ftruncate( $f, $at ) && 0 === fseek( $f, $at ) && fwrite( $f, file_get_contents( $part['tmp_name'] ) ) === (int) $part['size'];   // Sending a part again after a lost answer does no harm.
	fclose( $f );
	return $ok ? array( 'size' => $at + (int) $part['size'] ) : problem( 'write', 500 );
}

/** Every file is what its name says, every file the film names is here, and no address in it can run a script. */
function wrong_with( $dir ) {
	$film = read( $dir );
	if ( ! $film ) { return array( 'film', '' ); }
	foreach ( array_diff( scandir( $dir ), array( '.', '..', 'film.json' ) ) as $f ) {
		$head = (string) file_get_contents( "$dir/$f", false, null, 0, 12 );
		if ( ! ( preg_match( '/\.mp4$/i', $f ) ? 'ftyp' === substr( $head, 4, 4 ) : preg_match( '/\.webp$/i', $f ) && 'RIFF' === substr( $head, 0, 4 ) && 'WEBP' === substr( $head, 8, 4 ) ) ) { return array( 'file', $f ); }
	}
	$bad = is_file( "$dir/full.mp4" ) ? null : array( 'missing', 'full.mp4' );
	array_walk_recursive( $film, function ( $v ) use ( $dir, &$bad ) {
		if ( ! is_string( $v ) || $bad ) { return; }
		if ( preg_match( FILE, $v ) && ! is_file( "$dir/$v" ) ) { $bad = array( 'missing', $v ); }
		if ( preg_match( '/^[\x00-\x20]*(javascript|vbscript|data)\s*:/i', $v ) ) { $bad = array( 'film', '' ); }
	} );
	return $bad;
}

function finish( $req ) {
	$slug = $req['film'];
	$new  = staging( $slug );
	$bad  = wrong_with( $new );
	if ( $bad ) { clear( $new ); return problem( $bad[0], 400, $bad[1] ); }
	$dir = place( $slug )[0];
	$old = place( "_old-$slug" )[0];
	clear( $old );
	if ( is_dir( $dir ) && ! rename( $dir, $old ) ) { return problem( 'write', 500 ); }
	if ( ! rename( $new, $dir ) ) { is_dir( $old ) && rename( $old, $dir ); return problem( 'write', 500 ); }
	clear( $old );
	foreach ( glob( place()[0] . '/_*', GLOB_ONLYDIR ) ?: array() as $left ) {                      // Uploads that were never finished.
		filemtime( $left ) < time() - DAY_IN_SECONDS && clear( $left );
	}
	return about( $slug );
}

add_action( 'rest_api_init', function () {
	$film = array( 'film' => array( 'validate_callback' => function ( $v ) { return (bool) preg_match( '/^' . SLUG . '$/D', $v ); } ) );   // WordPress ignores case when it matches a route.
	register_rest_route( 'goodpart/v1', '/films', array(
		'methods'             => 'GET',
		'permission_callback' => function () { return current_user_can( 'edit_posts' ); },
		'callback'            => function () {
			$all = array_map( 'basename', glob( place()[0] . '/*', GLOB_ONLYDIR ) ?: array() );
			return array_values( array_filter( array_map( __NAMESPACE__ . '\about', preg_grep( '/^' . SLUG . '$/', $all ) ) ) );
		},
	) );
	register_rest_route( 'goodpart/v1', '/films/(?P<film>' . SLUG . ')', array(
		'args' => $film,
		array( 'methods' => 'POST', 'permission_callback' => __NAMESPACE__ . '\may', 'callback' => __NAMESPACE__ . '\finish' ),
		array(
			'methods'             => 'DELETE',
			'permission_callback' => function () { return current_user_can( 'upload_files' ) && current_user_can( 'edit_others_posts' ); },
			'callback'            => function ( $req ) { return clear( place( $req['film'] )[0] ) ? array( 'deleted' => true ) : problem( 'write', 500 ); },
		),
	) );
	register_rest_route( 'goodpart/v1', '/films/(?P<film>' . SLUG . ')/part', array( 'args' => $film, 'methods' => 'POST', 'permission_callback' => __NAMESPACE__ . '\may', 'callback' => __NAMESPACE__ . '\add_part' ) );
} );

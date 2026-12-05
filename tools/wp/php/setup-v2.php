<?php
// Homepage v2 setup on the LOCAL site: activate the header/motion plugin, add the
// v2 global colours and fonts to the active kit (existing globals untouched),
// fetch the white Lugenix logo (read-only GET of the live site) and register the
// v2 concept screenshots from the repo so Elementor's importer reuses them
// (matched by sha1(url) in _elementor_source_image_hash) instead of downloading.
// Args: { media: [ { key, file, data(base64), url, alt } ] }
use Elementor\Plugin;

if ( ! preg_match( '#^http://(127\.0\.0\.1|localhost)(:\d+)?$#', get_option( 'siteurl' ) ) ) {
	return array( 'error' => 'Refusing: not the local site' );
}
require_once ABSPATH . 'wp-admin/includes/plugin.php';
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';
$out = array();

// 1. Plugin.
$plugin = 'lgx-homepage-v2/lgx-homepage-v2.php';
if ( ! file_exists( WP_PLUGIN_DIR . '/' . $plugin ) ) {
	return array( 'error' => 'Plugin not mounted: ' . WP_PLUGIN_DIR . '/' . $plugin . ' (restart with tools/wp/start.sh)' );
}
$r = activate_plugin( $plugin );
$out['plugin'] = is_wp_error( $r ) ? $r->get_error_message() : 'active';

// 2. White logo on black (used on the dark header).
$found = get_posts( array( 'post_type' => 'attachment', 'meta_key' => '_lgx_key', 'meta_value' => 'logo-white', 'fields' => 'ids', 'numberposts' => 1 ) );
if ( $found ) {
	$logo = (int) $found[0];
} else {
	$logo = media_sideload_image( 'https://lugenixdigitalservices.com/wp-content/uploads/2025/09/BUILDER-BOOST-DIGITAL-e1765799177265.png', 0, 'Lugenix Digital Services logo', 'id' );
	if ( ! is_wp_error( $logo ) ) {
		update_post_meta( $logo, '_lgx_key', 'logo-white' );
		update_post_meta( $logo, '_wp_attachment_image_alt', 'Lugenix Digital Services logo' );
	}
}
if ( is_wp_error( $logo ) ) {
	$out['logo_on_dark'] = 'failed: ' . $logo->get_error_message();
} else {
	update_option( 'lgx2_logo_on_dark', $logo );
	$out['logo_on_dark'] = $logo;
}

// 3. Kit globals (append or replace by _id; never removes existing ones).
$px  = fn( $s ) => array( 'unit' => 'px', 'size' => $s, 'sizes' => array() );
$em  = fn( $s ) => array( 'unit' => 'em', 'size' => $s, 'sizes' => array() );
$typo = function ( $id, $title, $d, $t, $m, $weight, $lh, $ls = null, $tt = '' ) use ( $px, $em ) {
	$r = array(
		'_id' => $id, 'title' => $title, 'typography_typography' => 'custom',
		'typography_font_family' => 'Instrument Sans', 'typography_font_weight' => (string) $weight,
		'typography_font_size' => $px( $d ), 'typography_font_size_tablet' => $px( $t ), 'typography_font_size_mobile' => $px( $m ),
		'typography_line_height' => $em( $lh ),
	);
	if ( null !== $ls ) { $r['typography_letter_spacing'] = $px( $ls ); }
	if ( $tt ) { $r['typography_text_transform'] = $tt; }
	return $r;
};
// Desktop H1 sizes scale between the tablet breakpoint (1025px) and 1440px.
$fluid = function ( $t, $clamp ) {
	$t['typography_font_size'] = array( 'unit' => 'custom', 'size' => $clamp, 'sizes' => array() );
	return $t;
};
$colors = array(
	array( '_id' => 'lgx2charcoal', 'title' => 'v2 Charcoal (verified #2C2B2B, live services band)', 'color' => '#2C2B2B' ),
	array( '_id' => 'lgx2mutedd', 'title' => 'v2 Muted on Dark (PROPOSED)', 'color' => '#BDBDB6' ),
);
$fonts = array(
	$fluid( $typo( 'lgx2h1a', 'v2 A · H1 (PROPOSED)', 80, 60, 42, 600, 1.02, -1.5 ), 'clamp(52px, 5.6vw, 80px)' ),
	$fluid( $typo( 'lgx2h1b', 'v2 B · H1 compact (PROPOSED)', 64, 50, 38, 600, 1.05, -1 ), 'clamp(46px, 4.5vw, 64px)' ),
	$fluid( $typo( 'lgx2h1c', 'v2 C · H1 editorial (PROPOSED)', 96, 66, 44, 500, 1.0, -2 ), 'clamp(60px, 6.7vw, 96px)' ),
	$typo( 'lgx2h2', 'v2 · H2 (PROPOSED)', 64, 46, 34, 600, 1.05, -1 ),
	$typo( 'lgx2h2c', 'v2 C · H2 editorial (PROPOSED)', 72, 52, 36, 500, 1.02, -1.5 ),
	$typo( 'lgx2h3', 'v2 · H3 (PROPOSED)', 28, 24, 22, 600, 1.2, -0.25 ),
	$typo( 'lgx2lead', 'v2 · Lead (PROPOSED)', 21, 19, 18, 400, 1.5 ),
	$typo( 'lgx2body', 'v2 · Body (PROPOSED)', 18, 17, 16, 400, 1.65 ),
	$typo( 'lgx2label', 'v2 · Label (PROPOSED)', 14, 14, 13, 600, 1.3, 1.2, 'uppercase' ),
	$typo( 'lgx2small', 'v2 · Small (PROPOSED)', 15, 15, 14, 400, 1.5 ),
);
$kit_id = (int) get_option( 'elementor_active_kit' );
$kit    = Plugin::$instance->documents->get( $kit_id, false );
$s      = $kit->get_settings();
$merge  = function ( $list, $add ) {
	$list = is_array( $list ) ? $list : array();
	foreach ( $add as $a ) {
		$hit = false;
		foreach ( $list as $i => $x ) { if ( ( $x['_id'] ?? '' ) === $a['_id'] ) { $list[ $i ] = $a; $hit = true; } }
		if ( ! $hit ) { $list[] = $a; }
	}
	return array_values( $list );
};
$s['custom_colors']     = $merge( $s['custom_colors'] ?? array(), $colors );
$s['custom_typography'] = $merge( $s['custom_typography'] ?? array(), $fonts );
$kit->save( array( 'settings' => $s ) );
$out['kit'] = array( 'colors' => count( $s['custom_colors'] ), 'typography' => count( $s['custom_typography'] ) );

// 4. Concept screenshots from the repo.
$out['media'] = array();
global $wpdb;
foreach ( (array) ( $args['media'] ?? array() ) as $m ) {
	$hash  = sha1( $m['url'] );
	$bytes = base64_decode( $m['data'] );
	$md5   = md5( $bytes );
	$att   = (int) $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM $wpdb->postmeta WHERE meta_key = '_elementor_source_image_hash' AND meta_value = %s LIMIT 1", $hash ) );
	if ( ! $att || ! get_post( $att ) || get_post_meta( $att, '_lgx_v2_md5', true ) !== $md5 ) {
		$up = wp_upload_bits( $m['file'], null, $bytes );
		if ( $up['error'] ) { $out['media'][ $m['key'] ] = 'failed: ' . $up['error']; continue; }
		if ( $att && get_post( $att ) ) {
			update_attached_file( $att, $up['file'] ); // the repo file changed: same attachment, new file
		} else {
			$att = wp_insert_attachment( array( 'post_title' => $m['alt'], 'post_mime_type' => 'image/jpeg', 'post_status' => 'inherit' ), $up['file'] );
			update_post_meta( $att, '_elementor_source_image_hash', $hash );
		}
		wp_update_attachment_metadata( $att, wp_generate_attachment_metadata( $att, $up['file'] ) );
		update_post_meta( $att, '_lgx_v2_md5', $md5 );
	}
	update_post_meta( $att, '_lgx_key', $m['key'] );
	update_post_meta( $att, '_wp_attachment_image_alt', $m['alt'] );
	$out['media'][ $m['key'] ] = $att;
}
Plugin::$instance->files_manager->clear_cache();
return $out;

<?php
// Apply Lugenix global styles to the active Elementor kit (Site Settings),
// configure Hello Elementor's theme header/footer, logo and site icon.
// Verified values: see docs/brand-audit.md. "PROPOSED" values are labelled.
use Elementor\Plugin;

require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$lgx_media = function ( $key, $url, $alt ) {
	$found = get_posts( array( 'post_type' => 'attachment', 'meta_key' => '_lgx_key', 'meta_value' => $key, 'fields' => 'ids', 'numberposts' => 1 ) );
	if ( $found ) { return (int) $found[0]; }
	$id = media_sideload_image( $url, 0, $alt, 'id' );
	if ( is_wp_error( $id ) ) { return $id; }
	update_post_meta( $id, '_lgx_key', $key );
	update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	return (int) $id;
};

$up       = 'https://lugenixdigitalservices.com/wp-content/uploads/';
$logo_id  = $lgx_media( 'logo-dark', $up . '2025/08/BUILDER-BOOST-DIGITAL-1-e1765797471392.png', 'Lugenix Digital Services logo' );
$icon_id  = $lgx_media( 'icon-mark', $up . '2025/10/cropped-favicon-1.png', '' );
if ( ! is_wp_error( $logo_id ) ) { set_theme_mod( 'custom_logo', $logo_id ); }
if ( ! is_wp_error( $icon_id ) ) { update_option( 'site_icon', $icon_id ); }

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

$settings = array(
	// --- Global colours (Site Settings > Global Colors) ---
	'system_colors' => array(
		array( '_id' => 'primary', 'title' => 'Lugenix Green (verified #00BF63)', 'color' => '#00BF63' ),
		array( '_id' => 'secondary', 'title' => 'Ink (verified #000000)', 'color' => '#000000' ),
		array( '_id' => 'text', 'title' => 'Body Text (verified #1D1D1D, blog)', 'color' => '#1D1D1D' ),
		array( '_id' => 'accent', 'title' => 'Lugenix Red (verified #FF0000)', 'color' => '#FF0000' ),
	),
	'custom_colors' => array(
		array( '_id' => 'lgxcream', 'title' => 'Cream (verified #F8F7F0)', 'color' => '#F8F7F0' ),
		array( '_id' => 'lgxwhite', 'title' => 'White', 'color' => '#FFFFFF' ),
		array( '_id' => 'lgxgreendk', 'title' => 'Dark Green (PROPOSED, AA with white)', 'color' => '#007A42' ),
		array( '_id' => 'lgxmuted', 'title' => 'Muted Text (PROPOSED)', 'color' => '#4A4A4A' ),
		array( '_id' => 'lgxline', 'title' => 'Hairline (PROPOSED)', 'color' => '#DEDBD0' ),
		array( '_id' => 'lgxmint', 'title' => 'Green Tint (PROPOSED)', 'color' => '#E6F8EF' ),
	),
	// --- Global fonts (Site Settings > Global Fonts) ---
	'system_typography' => array(
		$typo( 'primary', 'Headings – Instrument Sans 600', 40, 32, 28, 600, 1.15 ),
		$typo( 'secondary', 'Lead – Instrument Sans 400', 20, 19, 18, 400, 1.55 ),
		$typo( 'text', 'Body – Instrument Sans 400', 18, 17, 16, 400, 1.65 ),
		$typo( 'accent', 'Button – Instrument Sans 600', 16, 16, 16, 600, 1.2 ),
	),
	'custom_typography' => array(
		$typo( 'lgxah1', 'A · H1', 56, 42, 34, 600, 1.1, -0.5 ),
		$typo( 'lgxah2', 'A · H2', 40, 32, 28, 600, 1.15, -0.25 ),
		$typo( 'lgxah3', 'A · H3', 24, 22, 20, 600, 1.25 ),
		$typo( 'lgxbh1', 'B · H1', 52, 40, 32, 700, 1.08, -0.5 ),
		$typo( 'lgxbh2', 'B · H2', 38, 30, 26, 700, 1.15 ),
		$typo( 'lgxbh3', 'B · H3', 22, 20, 19, 700, 1.25 ),
		$typo( 'lgxch1', 'C · H1', 64, 48, 36, 500, 1.04, -1 ),
		$typo( 'lgxch2', 'C · H2', 44, 34, 28, 500, 1.1, -0.5 ),
		$typo( 'lgxch3', 'C · H3', 22, 20, 19, 600, 1.25 ),
		$typo( 'lgxeyebrow', 'Eyebrow (all)', 14, 13, 13, 700, 1.3, 1.5, 'uppercase' ),
		$typo( 'lgxsmall', 'Small (all)', 15, 15, 14, 400, 1.5 ),
		$typo( 'lgxstat', 'Large label (all)', 28, 24, 22, 600, 1.2 ),
	),
	// --- Theme Style (free) ---
	'body_color' => '#1D1D1D',
	'body_typography_typography' => 'custom',
	'body_typography_font_family' => 'Instrument Sans',
	'body_typography_font_size' => $px( 18 ),
	'body_typography_font_size_mobile' => $px( 16 ),
	'body_typography_line_height' => $em( 1.65 ),
	'link_normal_color' => '#007A42',
	'link_hover_color' => '#000000',
	'h1_typography_typography' => 'custom',
	'h1_typography_font_family' => 'Instrument Sans',
	'h1_typography_font_weight' => '600',
	'h1_typography_font_size' => $px( 52 ),
	'h1_typography_font_size_tablet' => $px( 40 ),
	'h1_typography_font_size_mobile' => $px( 32 ),
	'h1_typography_line_height' => $em( 1.1 ),
	'h1_color' => '#000000',
	'h2_typography_typography' => 'custom',
	'h2_typography_font_family' => 'Instrument Sans',
	'h2_typography_font_weight' => '600',
	'h3_typography_typography' => 'custom',
	'h3_typography_font_family' => 'Instrument Sans',
	'h3_typography_font_weight' => '600',
	'button_typography_typography' => 'custom',
	'button_typography_font_family' => 'Instrument Sans',
	'button_typography_font_weight' => '600',
	'button_text_color' => '#000000',
	'button_background_color' => '#00BF63',
	'button_hover_text_color' => '#FFFFFF',
	'button_hover_background_color' => '#000000',
	'button_border_radius' => array( 'unit' => 'px', 'top' => '30', 'right' => '30', 'bottom' => '30', 'left' => '30', 'isLinked' => true ),
	// --- Layout ---
	'container_width' => $px( 1140 ),
	'space_between_widgets' => array( 'column' => '20', 'row' => '20', 'isLinked' => true, 'unit' => 'px' ),
	'page_title_selector' => 'h1.entry-title',
	'site_name' => 'Lugenix Mockups (LOCAL)',
	// --- Hello Elementor theme header (Site Settings > Hello Theme Header) ---
	'hello_header_logo_display' => 'yes',
	'hello_header_logo_type' => 'logo',
	'hello_header_logo_width' => $px( 230 ),
	'hello_header_logo_width_mobile' => $px( 180 ),
	'hello_header_tagline_display' => '',
	'hello_header_menu_display' => 'yes',
	'hello_header_menu_dropdown' => 'tablet',
	'hello_header_menu_layout' => 'horizontal',
	'hello_header_layout' => 'default',
	'hello_header_width' => 'boxed',
	'hello_header_menu_color' => '#000000',
	'hello_header_menu_toggle_color' => '#000000',
	'hello_header_background_background' => 'classic',
	'hello_header_background_color' => '#FFFFFF',
	// --- Hello Elementor theme footer ---
	'hello_footer_logo_display' => 'yes',
	'hello_footer_logo_type' => 'logo',
	'hello_footer_logo_width' => $px( 180 ),
	'hello_footer_tagline_display' => 'yes',
	'hello_footer_menu_display' => 'yes',
	'hello_footer_copyright_display' => 'yes',
	'hello_footer_copyright_text' => '© 2026 Lugenix Digital Services · Local design mockup, not for production',
	'hello_footer_background_background' => 'classic',
	'hello_footer_background_color' => '#F8F7F0',
	'hello_footer_copyright_color' => '#4A4A4A',
	'hello_footer_tagline_color' => '#4A4A4A',
	'hello_footer_menu_color' => '#000000',
);

// LOCAL ENVIRONMENT: Elementor > Settings > Performance > CSS Print Method = Internal Embedding.
// WordPress Playground on Windows fails to re-create deleted CSS files in the mounted
// uploads folder (PHP sees a zero-byte stale file; the host has none), so CSS is inlined.
update_option( 'elementor_css_print_method', 'internal' );
update_option( 'blogdescription', 'Web design, WordPress development, SEO and lead automation.' );
$kit = Plugin::$instance->kits_manager->get_active_kit();
$kit->update_settings( $settings );
Plugin::$instance->files_manager->clear_cache();

$saved = get_post_meta( $kit->get_main_id(), "_elementor_page_settings", true );
return array(
	'kit_id'       => $kit->get_main_id(),
	'logo_id'      => is_wp_error( $logo_id ) ? $logo_id->get_error_message() : $logo_id,
	'icon_id'      => is_wp_error( $icon_id ) ? $icon_id->get_error_message() : $icon_id,
	'primary'      => $saved['system_colors'][0]['color'] ?? null,
	'custom_typos' => count( $saved['custom_typography'] ?? array() ),
	'hello_header' => $saved['hello_header_menu_dropdown'] ?? null,
);

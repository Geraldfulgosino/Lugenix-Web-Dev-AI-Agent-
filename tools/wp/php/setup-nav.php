<?php
// Mockup navigation (theme header menu-1 / footer menu-2) and an index page.
// args: { pages: [{option, page, url, title}] }
$opts = array( 'a' => 'Option A · Case Studies First', 'b' => 'Option B · Website Review First', 'c' => 'Option C · Industry First' );
$labels = array( 'homepage' => 'Homepage', 'service' => 'Web Design & WordPress', 'industry' => 'Construction', 'blog' => 'IDX blog post' );
$by = array();
foreach ( $args['pages'] as $p ) { $by[ $p['option'] ][ $p['page'] ] = $p; }

// Index page (plain blocks: a utility page, not one of the 12 layouts).
$html = '<!-- wp:paragraph --><p>Local design mockups for Lugenix Digital Services. Not for production. All pages are noindex.</p><!-- /wp:paragraph -->';
foreach ( $opts as $o => $name ) {
	$html .= '<!-- wp:heading --><h2 class="wp-block-heading">' . esc_html( $name ) . '</h2><!-- /wp:heading --><!-- wp:list --><ul class="wp-block-list">';
	foreach ( $labels as $k => $label ) {
		if ( isset( $by[ $o ][ $k ] ) ) { $html .= '<!-- wp:list-item --><li><a href="' . esc_url( home_url( $by[ $o ][ $k ]['path'] ) ) . '">' . esc_html( $label ) . '</a></li><!-- /wp:list-item -->'; }
	}
	$html .= '</ul><!-- /wp:list -->';
}
$index = get_page_by_path( 'mockups' );
$index_id = wp_insert_post( array( 'ID' => $index ? $index->ID : 0, 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Lugenix mockups – index', 'post_name' => 'mockups', 'post_content' => $html ) );
update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $index_id );

$make_menu = function ( $name ) {
	$menu = wp_get_nav_menu_object( $name );
	if ( $menu ) { foreach ( wp_get_nav_menu_items( $menu->term_id ) ?: array() as $item ) { wp_delete_post( $item->ID, true ); } return $menu->term_id; }
	return wp_create_nav_menu( $name );
};
$header = $make_menu( 'LGX Mockup Header' );
foreach ( $opts as $o => $name ) {
	if ( empty( $by[ $o ]['homepage'] ) ) { continue; }
	$parent = wp_update_nav_menu_item( $header, 0, array( 'menu-item-title' => 'Option ' . strtoupper( $o ), 'menu-item-url' => home_url( $by[ $o ]['homepage']['path'] ), 'menu-item-status' => 'publish' ) );
	foreach ( $labels as $k => $label ) {
		if ( isset( $by[ $o ][ $k ] ) ) { wp_update_nav_menu_item( $header, 0, array( 'menu-item-title' => $label, 'menu-item-url' => home_url( $by[ $o ][ $k ]['path'] ), 'menu-item-parent-id' => $parent, 'menu-item-status' => 'publish' ) ); }
	}
}
wp_update_nav_menu_item( $header, 0, array( 'menu-item-title' => 'All concepts', 'menu-item-url' => home_url( '/' ), 'menu-item-status' => 'publish' ) );
$footer = $make_menu( 'LGX Mockup Footer' );
wp_update_nav_menu_item( $footer, 0, array( 'menu-item-title' => 'All concepts', 'menu-item-url' => home_url( '/' ), 'menu-item-status' => 'publish' ) );
wp_update_nav_menu_item( $footer, 0, array( 'menu-item-title' => 'Live site (reference)', 'menu-item-url' => 'https://lugenixdigitalservices.com/', 'menu-item-status' => 'publish' ) );
set_theme_mod( 'nav_menu_locations', array( 'menu-1' => $header, 'menu-2' => $footer ) );
return array( 'index' => get_permalink( $index_id ), 'header_menu' => $header, 'footer_menu' => $footer );

<?php
// Insert a saved template into a clean page/post, the way the editor's
// Library > Insert does: Source_Local::get_data() (re-generates element IDs,
// runs on_import) and then the document save path.
use Elementor\Plugin;
$tid    = (int) $args['template_id'];
$type   = $args['post_type'] ?? 'page';
$slug   = sanitize_title( $args['slug'] );
$source = Plugin::$instance->templates_manager->get_source( 'local' );
$data   = $source->get_data( array( 'template_id' => $tid ) );
if ( is_wp_error( $data ) ) { return array( 'error' => $data->get_error_message() ); }
$parent_id = 0;
if ( ! empty( $args['parent'] ) ) {
	$parent = get_page_by_path( $args['parent'], OBJECT, 'page' );
	if ( ! $parent ) { return array( 'error' => 'Parent not found: ' . $args['parent'] ); }
	$parent_id = $parent->ID;
}
$existing = get_page_by_path( $parent_id ? $args['parent'] . '/' . $slug : $slug, OBJECT, $type );
$postarr  = array(
	'post_title'   => $args['title'],
	'post_name'    => $slug,
	'post_type'    => $type,
	'post_status'  => $args['status'] ?? 'publish',
	'post_excerpt' => $args['excerpt'] ?? '',
	'post_date'    => $args['date'] ?? current_time( 'mysql' ),
	'post_content' => '',
	'post_parent'  => $parent_id,
);
if ( $existing ) { $postarr['ID'] = $existing->ID; }
$post_id = wp_insert_post( $postarr, true );
if ( is_wp_error( $post_id ) ) { return array( 'error' => $post_id->get_error_message() ); }
update_post_meta( $post_id, '_wp_page_template', $args['page_template'] ?? ( 'page' === $type ? 'elementor_header_footer' : 'default' ) );
if ( ! empty( $args['thumbnail_url'] ) ) {
	// The attachment Elementor's importer created for this URL (it stores sha1(url)).
	global $wpdb;
	$att = $wpdb->get_var( $wpdb->prepare( "SELECT post_id FROM $wpdb->postmeta WHERE meta_key = '_elementor_source_image_hash' AND meta_value = %s LIMIT 1", sha1( $args['thumbnail_url'] ) ) );
	if ( $att ) { set_post_thumbnail( $post_id, (int) $att ); }
}
if ( ! empty( $args['category'] ) ) {
	$term = term_exists( $args['category'], 'category' ) ?: wp_insert_term( $args['category'], 'category' );
	if ( ! is_wp_error( $term ) ) { wp_set_post_categories( $post_id, array( (int) $term['term_id'] ) ); }
}
if ( ! empty( $args['meta'] ) ) { foreach ( $args['meta'] as $k => $v ) { update_post_meta( $post_id, $k, $v ); } }
$doc = Plugin::$instance->documents->get( $post_id, false );
$doc->set_is_built_with_elementor( true );
$doc->save( array( 'elements' => $data['content'], 'settings' => array() ) );
Plugin::$instance->files_manager->clear_cache();
return array( 'post_id' => $post_id, 'url' => get_permalink( $post_id ), 'edit' => admin_url( "post.php?post=$post_id&action=elementor" ), 'elements' => count( $data['content'] ) );

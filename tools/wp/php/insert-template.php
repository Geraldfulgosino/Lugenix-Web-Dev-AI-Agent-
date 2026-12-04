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
$existing = get_page_by_path( $slug, OBJECT, $type );
$postarr  = array(
	'post_title'   => $args['title'],
	'post_name'    => $slug,
	'post_type'    => $type,
	'post_status'  => $args['status'] ?? 'publish',
	'post_excerpt' => $args['excerpt'] ?? '',
	'post_date'    => $args['date'] ?? current_time( 'mysql' ),
	'post_content' => '',
);
if ( $existing ) { $postarr['ID'] = $existing->ID; }
$post_id = wp_insert_post( $postarr, true );
if ( is_wp_error( $post_id ) ) { return array( 'error' => $post_id->get_error_message() ); }
update_post_meta( $post_id, '_wp_page_template', $args['page_template'] ?? ( 'page' === $type ? 'elementor_header_footer' : 'default' ) );
if ( ! empty( $args['thumbnail_id'] ) ) { set_post_thumbnail( $post_id, (int) $args['thumbnail_id'] ); }
if ( ! empty( $args['meta'] ) ) { foreach ( $args['meta'] as $k => $v ) { update_post_meta( $post_id, $k, $v ); } }
$doc = Plugin::$instance->documents->get( $post_id, false );
$doc->set_is_built_with_elementor( true );
$doc->save( array( 'elements' => $data['content'], 'settings' => array() ) );
Plugin::$instance->files_manager->clear_cache();
return array( 'post_id' => $post_id, 'url' => get_permalink( $post_id ), 'edit' => admin_url( "post.php?post=$post_id&action=elementor" ), 'elements' => count( $data['content'] ) );

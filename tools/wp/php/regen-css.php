<?php
// Regenerate Elementor CSS files for the kit and the given posts, and report
// whether each file exists afterwards (Playground file-system check).
use Elementor\Core\Files\CSS\Post as Post_CSS;
$ids = array_merge( array( (int) get_option( 'elementor_active_kit' ) ), array_map( 'intval', (array) ( $args['ids'] ?? array() ) ) );
$out = array();
foreach ( $ids as $id ) {
	delete_post_meta( $id, '_elementor_css' );
	$css = Post_CSS::create( $id );
	$css->update();
	$path = $css->get_path();
	clearstatcache();
	$out[ $id ] = array( 'path' => str_replace( ABSPATH, '/', $path ), 'exists' => file_exists( $path ), 'bytes' => file_exists( $path ) ? filesize( $path ) : 0, 'status' => ( get_post_meta( $id, '_elementor_css', true )['status'] ?? null ) );
}
return $out;

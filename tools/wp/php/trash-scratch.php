<?php
// Move stale round-trip scratch items to the Trash (recoverable). Refuses anything that is
// not a lgx-rt-* page/post or an elementor_library copy, and anything listed in 'keep'.
$keep = array_map( 'intval', (array) $args['keep'] );
$out  = array();
foreach ( (array) $args['ids'] as $id ) {
	$p = get_post( (int) $id );
	if ( ! $p ) { $out[ $id ] = 'missing'; continue; }
	$scratch = in_array( $p->post_type, array( 'page', 'post' ), true ) && 0 === strpos( $p->post_name, 'lgx-rt-' );
	if ( in_array( $p->ID, $keep, true ) || ! ( $scratch || 'elementor_library' === $p->post_type ) ) { $out[ $id ] = 'refused'; continue; }
	$out[ $id ] = wp_trash_post( $p->ID ) ? 'trashed: ' . $p->post_type . ' ' . $p->post_title : 'failed';
}
return $out;

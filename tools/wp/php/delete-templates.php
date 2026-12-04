<?php
// Remove previously imported saved templates with the given titles (local re-runs).
$deleted = array();
foreach ( (array) $args['titles'] as $title ) {
	foreach ( get_posts( array( 'post_type' => 'elementor_library', 'title' => $title, 'numberposts' => -1, 'post_status' => 'any', 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
		$deleted[] = $id;
	}
}
return array( 'deleted' => $deleted );

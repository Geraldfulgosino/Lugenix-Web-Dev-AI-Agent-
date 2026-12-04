<?php
// Read-only: type/status/title/slug for the given post ids.
$out = array();
foreach ( (array) $args['ids'] as $id ) {
	$p = get_post( (int) $id );
	$out[ $id ] = $p ? array( $p->post_type, $p->post_status, $p->post_name, $p->post_title, get_post_meta( $p->ID, '_wp_page_template', true ) ) : null;
}
return $out;

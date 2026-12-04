<?php
$out = array();
foreach ( get_posts( array( 'post_type' => 'attachment', 'numberposts' => -1, 'post_status' => 'any' ) ) as $a ) {
	$out[] = array( 'id' => $a->ID, 'title' => $a->post_title, 'url' => wp_get_attachment_url( $a->ID ), 'hash' => get_post_meta( $a->ID, '_elementor_source_image_hash', true ) ? 'y' : '' );
}
return $out;

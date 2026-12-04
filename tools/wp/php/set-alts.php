<?php
// Apply manifest alt text to attachments created by Elementor's importer
// (the importer stores sha1(source url) but does not carry alt text).
global $wpdb;
$done = array();
foreach ( (array) $args['media'] as $m ) {
	$ids = $wpdb->get_col( $wpdb->prepare( "SELECT post_id FROM $wpdb->postmeta WHERE meta_key = '_elementor_source_image_hash' AND meta_value = %s", sha1( $m['url'] ) ) );
	foreach ( $ids as $id ) {
		update_post_meta( (int) $id, '_wp_attachment_image_alt', $m['alt'] );
		update_post_meta( (int) $id, '_lgx_key', $m['key'] );
		$done[] = $m['key'] . ':' . $id;
	}
}
return array( 'updated' => $done );

<?php
// Read-only: round-trip scratch content (slug lgx-rt-*) and saved-template counts by title.
global $wpdb;
return array(
	'scratch' => $wpdb->get_results( "SELECT ID, post_type, post_status, post_name FROM $wpdb->posts WHERE post_name LIKE 'lgx-rt-%' AND post_type IN ('page','post') ORDER BY ID", ARRAY_A ),
	'library_by_title' => $wpdb->get_results( "SELECT post_title, COUNT(*) n, GROUP_CONCAT(ID) ids FROM $wpdb->posts WHERE post_type = 'elementor_library' AND post_status = 'publish' GROUP BY post_title HAVING n > 1", ARRAY_A ),
);

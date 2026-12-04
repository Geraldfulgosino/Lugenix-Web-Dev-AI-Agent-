<?php
// Local Fluent Forms test entries for the isolated review form + its outbound config.
global $wpdb;
$fid = (int) get_option( 'lgx_review_form_id' );
$rows = $wpdb->get_results( $wpdb->prepare( "SELECT id, status, created_at, response FROM {$wpdb->prefix}fluentform_submissions WHERE form_id = %d ORDER BY id DESC LIMIT 3", $fid ), ARRAY_A );
$meta = $wpdb->get_col( $wpdb->prepare( "SELECT meta_key FROM {$wpdb->prefix}fluentform_form_meta WHERE form_id = %d", $fid ) );
return array( 'form_id' => $fid, 'count' => (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM {$wpdb->prefix}fluentform_submissions WHERE form_id = %d", $fid ) ), 'latest' => $rows, 'form_meta_keys' => $meta );

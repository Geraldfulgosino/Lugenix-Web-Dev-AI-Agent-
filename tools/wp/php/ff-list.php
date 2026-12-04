<?php
global $wpdb;
$t = $wpdb->prefix . 'fluentform_forms';
$rows = $wpdb->get_results( "SELECT id, title, status, type FROM $t", ARRAY_A );
$one = $wpdb->get_row( "SELECT form_fields FROM $t ORDER BY id ASC LIMIT 1", ARRAY_A );
$metas = $wpdb->get_results( "SELECT form_id, meta_key, LEFT(value, 400) v FROM {$wpdb->prefix}fluentform_form_meta ORDER BY id LIMIT 30", ARRAY_A );
return array( 'forms' => $rows, 'first_fields' => $one ? json_decode( $one['form_fields'], true ) : null, 'metas' => $metas );

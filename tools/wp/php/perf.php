<?php
// Local performance diagnostics: DB size, autoload size, post/revision counts, cron backlog.
global $wpdb;
$t = microtime( true );
$wpdb->get_var( "SELECT COUNT(*) FROM $wpdb->posts" );
return array(
	'query_ms' => round( ( microtime( true ) - $t ) * 1000, 1 ),
	'posts_by_type' => $wpdb->get_results( "SELECT post_type, post_status, COUNT(*) n FROM $wpdb->posts GROUP BY post_type, post_status", ARRAY_A ),
	'postmeta_rows' => (int) $wpdb->get_var( "SELECT COUNT(*) FROM $wpdb->postmeta" ),
	'autoload_kb' => round( (int) $wpdb->get_var( "SELECT SUM(LENGTH(option_value)) FROM $wpdb->options WHERE autoload IN ('yes','on','auto-on','auto')" ) / 1024 ),
	'cron_events' => count( (array) _get_cron_array() ),
	'doing_cron' => get_transient( 'doing_cron' ),
	'timer_since_request_start_ms' => round( ( microtime( true ) - $_SERVER['REQUEST_TIME_FLOAT'] ) * 1000 ),
);

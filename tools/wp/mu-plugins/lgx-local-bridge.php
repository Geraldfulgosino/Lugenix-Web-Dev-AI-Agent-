<?php
/**
 * Plugin Name: LGX Local Bridge (LOCAL MOCKUP ENVIRONMENT ONLY)
 * Description: Token-protected REST bridge so repo scripts can drive the local
 *              WordPress Playground instance (no WP-CLI available), plus
 *              isolation guards: no outbound mail, outbound HTTP allow-list,
 *              noindex. Refuses to run unless siteurl is a loopback address.
 *
 * NEVER install this on a staging or production site.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function lgx_is_local_site() {
	$host = wp_parse_url( get_option( 'siteurl' ), PHP_URL_HOST );
	return in_array( $host, array( '127.0.0.1', 'localhost' ), true );
}

/* ---------- Isolation guards (always on in this environment) ---------- */

// 1. No email ever leaves this environment.
add_filter(
	'pre_wp_mail',
	function ( $null, $atts ) {
		error_log( '[lgx] mail suppressed: ' . ( is_array( $atts['to'] ) ? implode( ',', $atts['to'] ) : $atts['to'] ) );
		return true; // pretend success, send nothing.
	},
	10,
	2
);

// 2. Outbound HTTP allow-list: WordPress.org (core/plugin updates) and a
//    read-only GET of the live Lugenix site for media import. Everything else
//    (webhooks, n8n, CRMs, analytics) is blocked.
add_filter(
	'pre_http_request',
	function ( $pre, $args, $url ) {
		$host    = (string) wp_parse_url( $url, PHP_URL_HOST );
		$method  = strtoupper( isset( $args['method'] ) ? $args['method'] : 'GET' );
		$allowed = (bool) preg_match( '/(^|\.)wordpress\.org$|(^|\.)wp\.org$|^127\.0\.0\.1$|^localhost$/', $host );
		if ( 'lugenixdigitalservices.com' === $host && 'GET' === $method ) {
			$allowed = true;
		}
		if ( ! $allowed ) {
			error_log( "[lgx] outbound HTTP blocked: $method $url" );
			return new WP_Error( 'lgx_blocked', 'Outbound request blocked in local mockup environment.' );
		}
		return $pre;
	},
	1,
	3
);

// 3. Never indexable.
add_filter( 'pre_option_blog_public', function () { return '0'; } );
add_filter(
	'wp_robots',
	function ( $robots ) {
		$robots['noindex']  = true;
		$robots['nofollow'] = true;
		return $robots;
	}
);

/* ---------- Script bridge ---------- */

add_action(
	'rest_api_init',
	function () {
		register_rest_route(
			'lgx/v1',
			'/run',
			array(
				'methods'             => 'POST',
				'permission_callback' => 'lgx_bridge_permission',
				'callback'            => 'lgx_bridge_run',
			)
		);
	}
);

function lgx_bridge_token() {
	$file = WP_CONTENT_DIR . '/lgx-token.txt'; // created by tools/wp/start.*, untracked.
	return is_readable( $file ) ? trim( (string) file_get_contents( $file ) ) : '';
}

function lgx_bridge_permission( WP_REST_Request $req ) {
	if ( ! lgx_is_local_site() ) {
		return new WP_Error( 'lgx_not_local', 'Bridge disabled: siteurl is not loopback.', array( 'status' => 403 ) );
	}
	$token = lgx_bridge_token();
	if ( strlen( $token ) < 24 || ! hash_equals( $token, (string) $req->get_header( 'x-lgx-token' ) ) ) {
		return new WP_Error( 'lgx_forbidden', 'Bad token.', array( 'status' => 403 ) );
	}
	return true;
}

function lgx_bridge_run( WP_REST_Request $req ) {
	$script = (string) $req->get_param( 'script' );
	if ( ! preg_match( '/^[a-z0-9-]+$/', $script ) ) {
		return new WP_Error( 'lgx_bad_script', 'Bad script name.', array( 'status' => 400 ) );
	}
	$path = WP_CONTENT_DIR . '/lgx-tools/' . $script . '.php';
	if ( ! is_readable( $path ) ) {
		return new WP_Error( 'lgx_missing', "No such script: $script", array( 'status' => 404 ) );
	}
	$admins = get_users( array( 'role' => 'administrator', 'number' => 1, 'orderby' => 'ID' ) );
	if ( $admins ) {
		wp_set_current_user( $admins[0]->ID );
	}
	$args = (array) $req->get_param( 'args' );
	$lgx_run = function () use ( $path, $args ) {
		return include $path; // script returns a JSON-serialisable value.
	};
	ob_start();
	$result = $lgx_run();
	$output = ob_get_clean();
	return rest_ensure_response( array( 'result' => $result, 'output' => $output ) );
}

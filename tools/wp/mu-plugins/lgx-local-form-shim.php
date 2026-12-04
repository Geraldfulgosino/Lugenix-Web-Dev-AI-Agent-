<?php
/**
 * Plugin Name: LGX Local Form Shim (LOCAL MOCKUP ENVIRONMENT ONLY)
 * Description: Registers [lugenix_contact_form] locally and points it at the
 *              isolated Fluent Forms test form (option lgx_review_form_id).
 *              On the live site this shortcode is defined separately and
 *              reportedly maps to Fluent Form ID 7; that mapping is NOT
 *              verified from this environment. Never deploy this file.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
add_action( 'init', function () {
	if ( shortcode_exists( 'lugenix_contact_form' ) ) { return; } // a real definition wins.
	add_shortcode( 'lugenix_contact_form', function () {
		$id = (int) get_option( 'lgx_review_form_id' );
		if ( ! $id || ! shortcode_exists( 'fluentform' ) ) {
			return '<p><em>Form unavailable: run <code>node tools/wp/run.mjs ff-create</code>.</em></p>';
		}
		return do_shortcode( '[fluentform id="' . $id . '"]' );
	} );
}, 20 );

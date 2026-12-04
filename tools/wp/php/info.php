<?php
// Environment fingerprint: confirms we are writing to the intended local site.
global $wp_version;
$theme = wp_get_theme();
return array(
	'siteurl'        => get_option( 'siteurl' ),
	'blogname'       => get_option( 'blogname' ),
	'blog_public'    => get_option( 'blog_public' ),
	'wp'             => $wp_version,
	'php'            => PHP_VERSION,
	'theme'          => $theme->get( 'Name' ) . ' ' . $theme->get( 'Version' ),
	'elementor'      => defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : null,
	'elementor_pro'  => defined( 'ELEMENTOR_PRO_VERSION' ) ? ELEMENTOR_PRO_VERSION : 'not installed',
	'fluentform'     => defined( 'FLUENTFORM_VERSION' ) ? FLUENTFORM_VERSION : null,
	'cpt_support'    => get_option( 'elementor_cpt_support' ),
	'active_plugins' => get_option( 'active_plugins' ),
	'active_kit'     => get_option( 'elementor_active_kit' ),
	'shortcode_lugenix_contact_form' => shortcode_exists( 'lugenix_contact_form' ),
	'shortcode_fluentform'           => shortcode_exists( 'fluentform' ),
);

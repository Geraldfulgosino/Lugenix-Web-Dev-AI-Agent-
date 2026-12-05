<?php
/**
 * Plugin Name: Lugenix Homepage v2 – Header and Motion (preview component)
 * Description: Shared header with a Services panel, a mobile menu and small scroll
 *              reveals for the three homepage-v2 concepts. Activates only on pages
 *              whose Elementor content contains the CSS class "lgx-v2-page"; every
 *              other page keeps the theme header unchanged. No tracking, no
 *              external requests, no settings stored besides an optional logo ID.
 * Version:     1.0.0
 * Requires at least: 6.4
 * Requires PHP: 7.4
 * Author:      Lugenix Digital Services (concept)
 * License:     GPL-2.0-or-later
 *
 * Content (service and industry names and URLs) was verified on the live
 * site's navigation on 2026-12-05. See docs/homepage-v2-design.md.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const LGX2_VERSION = '1.0.0';
const LGX2_LIVE    = 'https://lugenixdigitalservices.com';

/**
 * Whether the current request is a homepage-v2 page, and which variant (a|b|c).
 * Detection uses the page's Elementor data, so an imported template "carries"
 * the header with it: no page IDs or slugs are hard-coded.
 */
function lgx2_variant() {
	static $variant = null;
	if ( null !== $variant ) {
		return $variant;
	}
	$variant = '';
	if ( is_admin() || ! is_singular() ) {
		return $variant;
	}
	$data = (string) get_post_meta( get_queried_object_id(), '_elementor_data', true );
	if ( false !== strpos( $data, 'lgx-v2-page' ) ) {
		$variant = preg_match( '/lgx-v2-([abc])\b/', $data, $m ) ? $m[1] : 'a';
	}
	return $variant;
}

/** Elementor editor / preview iframe: leave the theme alone. */
function lgx2_is_editor() {
	return isset( $_GET['elementor-preview'] ) || ( isset( $_GET['action'] ) && 'elementor' === $_GET['action'] ); // phpcs:ignore WordPress.Security.NonceVerification
}

add_filter(
	'body_class',
	function ( $classes ) {
		if ( lgx2_variant() ) {
			$classes[] = 'lgx2';
			$classes[] = 'lgx2-' . lgx2_variant();
		}
		return $classes;
	}
);

add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! lgx2_variant() ) {
			return;
		}
		$base = plugin_dir_url( __FILE__ ) . 'assets/';
		wp_enqueue_style( 'lgx2', $base . 'lgx-v2.css', array(), LGX2_VERSION );
		wp_enqueue_script( 'lgx2', $base . 'lgx-v2.js', array(), LGX2_VERSION, array( 'strategy' => 'defer', 'in_footer' => false ) );
	},
	20
);

// Replace the theme header only: the theme's header/footer stylesheet is
// enqueued earlier and the footer is restored before get_footer().
add_filter( 'hello_elementor_enable_skip_link', fn( $on ) => lgx2_variant() && ! lgx2_is_editor() ? false : $on );
add_action(
	'wp_body_open',
	function () {
		if ( ! lgx2_variant() || lgx2_is_editor() ) {
			return;
		}
		add_filter( 'hello_elementor_header_footer', '__return_false' );
		lgx2_render_header();
	},
	1
);
add_action(
	'get_footer',
	function () {
		remove_filter( 'hello_elementor_header_footer', '__return_false' );
	}
);
// A <main> landmark around the Elementor content (the Full Width template has none).
add_action(
	'elementor/page_templates/header-footer/before_content',
	function () {
		if ( lgx2_variant() && ! lgx2_is_editor() ) {
			echo '<main id="lgx2-main" tabindex="-1">';
		}
	}
);
add_action(
	'elementor/page_templates/header-footer/after_content',
	function () {
		if ( lgx2_variant() && ! lgx2_is_editor() ) {
			echo '</main>';
		}
	}
);

/** Navigation content (verified on the live site navigation, 2026-12-05). */
function lgx2_menu() {
	$s = LGX2_LIVE . '/digital-marketing-services/';
	$i = LGX2_LIVE . '/digital-marketing-industries/';
	return apply_filters(
		'lgx2_menu',
		array(
			'services'   => array(
				array( 'Website Design & WordPress Development', $s . 'website-design-wordpress-development/', 'Custom Elementor designs, WooCommerce stores and CRM-ready sites.' ),
				array( 'SEO & Content', $s . 'seo-content/', 'Local SEO, technical fixes and industry blog content.' ),
				array( 'Social Media Management', $s . 'social-media-management/', 'Professional branding and social media marketing.' ),
				array( 'Email Marketing Automation', $s . 'email-marketing-automation/', 'Welcome sequences, newsletters and lead nurturing.' ),
				array( 'CRM Integration', $s . 'crm-integration/', 'HubSpot, Zoho and Pipedrive integrations and lead routing.' ),
				array( 'Performance & Growth', $s . 'performance-growth/', 'GA4, Looker Studio dashboards and SEO reports.' ),
			),
			'all_services' => array( 'All services', $s ),
			'industries' => array(
				array( 'Construction', $i . 'construction/' ),
				array( 'Dental Clinics', $i . 'dental-clinics/' ),
				array( 'E-Commerce Stores', $i . 'e-commerce-stores/' ),
				array( 'Real Estate Agencies', $i . 'real-estate/' ),
				array( 'Tourism & Travel', $i . 'tourism-travel/' ),
			),
			'all_industries' => array( 'All industries', $i ),
			'links'      => array(
				array( 'Our Work', '#featured-work' ),
				array( 'About', LGX2_LIVE . '/about/' ),
				array( 'Blog', LGX2_LIVE . '/blog/' ),
			),
			'cta'        => array( 'Request a Website Review', '#website-review' ),
		)
	);
}

/** Logo <img> for a theme mod / option attachment, or the site name as text. */
function lgx2_logo( $attachment_id, $class ) {
	if ( $attachment_id && wp_attachment_is_image( $attachment_id ) ) {
		return wp_get_attachment_image(
			$attachment_id,
			'medium',
			false,
			array(
				'class'    => $class,
				'alt'      => 'Lugenix Digital Services',
				'loading'  => 'eager',
				'decoding' => 'async',
			)
		);
	}
	return '<span class="' . esc_attr( $class ) . ' lgx2-logo-text">Lugenix Digital Services</span>';
}

function lgx2_arrow() {
	return '<svg class="lgx2-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function lgx2_render_header() {
	$m          = lgx2_menu();
	$logo_light = (int) get_option( 'lgx2_logo_on_dark' );          // white wordmark (on black)
	$logo_dark  = (int) get_theme_mod( 'custom_logo' );              // black wordmark (on white)
	$home       = get_permalink();
	?>
	<a class="lgx2-skip" href="#lgx2-main">Skip to content</a>
	<header class="lgx2-header" id="lgx2-header">
		<div class="lgx2-bar">
			<a class="lgx2-brand" href="<?php echo esc_url( $home ); ?>" aria-label="Lugenix Digital Services, top of page">
				<?php echo lgx2_logo( $logo_light, 'lgx2-logo lgx2-logo--on-dark' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<?php echo lgx2_logo( $logo_dark, 'lgx2-logo lgx2-logo--on-light' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			</a>
			<button class="lgx2-toggle" type="button" aria-expanded="false" aria-controls="lgx2-nav">
				<span class="lgx2-toggle-box" aria-hidden="true"><span></span></span><span class="lgx2-toggle-label">Menu</span>
			</button>
			<nav class="lgx2-nav" id="lgx2-nav" aria-label="Main">
				<ul class="lgx2-menu">
					<li class="lgx2-item lgx2-item--panel">
						<button class="lgx2-trigger" type="button" aria-expanded="false" aria-controls="lgx2-panel-services">
							Services<svg class="lgx2-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
						</button>
						<div class="lgx2-panel" id="lgx2-panel-services">
							<div class="lgx2-panel-inner">
								<div class="lgx2-services">
									<p class="lgx2-panel-label" id="lgx2-services-label">Services</p>
									<ul class="lgx2-service-list" aria-labelledby="lgx2-services-label">
										<?php foreach ( $m['services'] as $s ) : ?>
										<li><a class="lgx2-service" href="<?php echo esc_url( $s[1] ); ?>"><span class="lgx2-service-name"><?php echo esc_html( $s[0] ); ?><?php echo lgx2_arrow(); // phpcs:ignore ?></span><span class="lgx2-service-desc"><?php echo esc_html( $s[2] ); ?></span></a></li>
										<?php endforeach; ?>
									</ul>
									<a class="lgx2-all" href="<?php echo esc_url( $m['all_services'][1] ); ?>"><?php echo esc_html( $m['all_services'][0] ); ?><?php echo lgx2_arrow(); // phpcs:ignore ?></a>
								</div>
								<div class="lgx2-industries">
									<p class="lgx2-panel-label" id="lgx2-industries-label">Industries we work with</p>
									<ul class="lgx2-industry-list" aria-labelledby="lgx2-industries-label">
										<?php foreach ( $m['industries'] as $s ) : ?>
										<li><a href="<?php echo esc_url( $s[1] ); ?>"><?php echo esc_html( $s[0] ); ?><?php echo lgx2_arrow(); // phpcs:ignore ?></a></li>
										<?php endforeach; ?>
									</ul>
									<a class="lgx2-all" href="<?php echo esc_url( $m['all_industries'][1] ); ?>"><?php echo esc_html( $m['all_industries'][0] ); ?><?php echo lgx2_arrow(); // phpcs:ignore ?></a>
								</div>
							</div>
						</div>
					</li>
					<li class="lgx2-item"><a class="lgx2-link" href="<?php echo esc_url( $m['all_industries'][1] ); ?>">Industries</a></li>
					<?php foreach ( $m['links'] as $l ) : ?>
					<li class="lgx2-item"><a class="lgx2-link" href="<?php echo esc_url( $l[1] ); ?>"><?php echo esc_html( $l[0] ); ?></a></li>
					<?php endforeach; ?>
				</ul>
				<a class="lgx2-cta" href="<?php echo esc_url( $m['cta'][1] ); ?>"><?php echo esc_html( $m['cta'][0] ); ?></a>
			</nav>
		</div>
	</header>
	<?php
}

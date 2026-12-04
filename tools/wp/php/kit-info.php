<?php
$kid = (int) get_option( 'elementor_active_kit' );
$s   = get_post_meta( $kid, '_elementor_page_settings', true );
return array(
	'kit' => $kid,
	'system_colors' => wp_list_pluck( $s['system_colors'] ?? array(), 'color', '_id' ),
	'custom_colors' => wp_list_pluck( $s['custom_colors'] ?? array(), 'color', '_id' ),
	'custom_typography' => wp_list_pluck( $s['custom_typography'] ?? array(), 'title', '_id' ),
	'hello_header_menu_dropdown' => $s['hello_header_menu_dropdown'] ?? null,
	'container_width' => $s['container_width'] ?? null,
	'custom_logo' => get_theme_mod( 'custom_logo' ),
);

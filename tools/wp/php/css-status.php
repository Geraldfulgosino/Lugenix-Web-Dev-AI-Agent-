<?php
$out = array( 'css_print_method' => get_option( 'elementor_css_print_method' ) );
foreach ( (array) $args['ids'] as $id ) { $out[ $id ] = get_post_meta( (int) $id, '_elementor_css', true ); }
return $out;

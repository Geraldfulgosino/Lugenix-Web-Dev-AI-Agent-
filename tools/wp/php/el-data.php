<?php
// Return settings of the first N widgets of a type in a post's Elementor data.
$data = json_decode( get_post_meta( (int) $args['id'], '_elementor_data', true ), true );
$out = array(); $type = $args['type'];
$walk = function ( $els ) use ( &$walk, &$out, $type ) { foreach ( $els as $e ) { if ( ( $e['widgetType'] ?? '' ) === $type ) { $out[] = $e['settings']; } if ( ! empty( $e['elements'] ) ) { $walk( $e['elements'] ); } } };
$walk( $data );
return array_slice( $out, 0, (int) ( $args['n'] ?? 3 ) );

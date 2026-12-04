<?php
$out = array();
foreach ( \Elementor\Plugin::$instance->widgets_manager->get_widget_types() as $name => $w ) {
	$out[ $name ] = ( method_exists( $w, 'show_in_panel' ) && ! $w->show_in_panel() ) ? 'hidden' : 'panel';
}
ksort( $out );
$exp = \Elementor\Plugin::$instance->experiments;
return array( 'widgets' => $out, 'nested_elements' => $exp->is_feature_active( 'nested-elements' ), 'container' => $exp->is_feature_active( 'container' ) );

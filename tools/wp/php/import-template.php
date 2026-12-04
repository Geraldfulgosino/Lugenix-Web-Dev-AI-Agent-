<?php
// Import a template JSON through Elementor's importer (Templates > Import path).
use Elementor\Plugin;
$result = Plugin::$instance->templates_manager->import_template( array(
	'fileName' => $args['fileName'],
	'fileData' => $args['fileData'], // base64 of the .json file
) );
if ( is_wp_error( $result ) ) { return array( 'error' => $result->get_error_message() ); }
return $result;

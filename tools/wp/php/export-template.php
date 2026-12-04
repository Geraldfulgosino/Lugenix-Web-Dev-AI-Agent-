<?php
// Export a saved template with Elementor's own export serializer
// (Source_Local::prepare_template_export — the code the "Export Template" link serves).
use Elementor\Plugin;
$tid    = (int) $args['id'];
$source = Plugin::$instance->templates_manager->get_source( 'local' );
$m      = new ReflectionMethod( $source, 'prepare_template_export' );
$m->setAccessible( true );
$file   = $m->invoke( $source, $tid );
if ( is_wp_error( $file ) ) { return array( 'error' => $file->get_error_message() ); }
return array( 'name' => $file['name'], 'content' => $file['content'] );

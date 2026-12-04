<?php
// Milestone 3, step 1: create a small native Elementor layout as a saved
// template using Elementor's own document save path (same as the editor).
use Elementor\Plugin;
$id = fn() => substr( md5( uniqid( '', true ) ), 0, 7 );
$elements = array(
	array(
		'id' => $id(), 'elType' => 'container', 'isInner' => false,
		'settings' => array(
			'content_width' => 'boxed', 'flex_direction' => 'row', 'flex_direction_mobile' => 'column',
			'padding' => array( 'unit' => 'px', 'top' => '60', 'right' => '20', 'bottom' => '60', 'left' => '20', 'isLinked' => false ),
			'padding_mobile' => array( 'unit' => 'px', 'top' => '32', 'right' => '16', 'bottom' => '32', 'left' => '16', 'isLinked' => false ),
			'background_background' => 'classic', 'background_color' => '#00BF63',
		),
		'elements' => array(
			array( 'id' => $id(), 'elType' => 'container', 'isInner' => true, 'settings' => array( 'content_width' => 'full', 'width' => array( 'unit' => '%', 'size' => 60 ), 'width_mobile' => array( 'unit' => '%', 'size' => 100 ) ),
				'elements' => array(
					array( 'id' => $id(), 'elType' => 'widget', 'widgetType' => 'heading', 'settings' => array( 'title' => 'Reference heading', 'header_size' => 'h2', 'title_color' => '#FFFFFF', 'typography_typography' => 'custom', 'typography_font_family' => 'Instrument Sans', 'typography_font_size' => array( 'unit' => 'px', 'size' => 44 ), 'typography_font_size_mobile' => array( 'unit' => 'px', 'size' => 30 ), 'typography_font_weight' => '600' ), 'elements' => array() ),
					array( 'id' => $id(), 'elType' => 'widget', 'widgetType' => 'text-editor', 'settings' => array( 'editor' => '<p>Reference paragraph with a <a href="#lgx-contact">link</a>.</p>', 'text_color' => '#FFFFFF' ), 'elements' => array() ),
					array( 'id' => $id(), 'elType' => 'widget', 'widgetType' => 'button', 'settings' => array( 'text' => 'Reference button', 'link' => array( 'url' => '#lgx-contact', 'is_external' => '', 'nofollow' => '' ), 'background_color' => '#000000', 'border_radius' => array( 'unit' => 'px', 'top' => '30', 'right' => '30', 'bottom' => '30', 'left' => '30', 'isLinked' => true ) ), 'elements' => array() ),
				) ),
			array( 'id' => $id(), 'elType' => 'container', 'isInner' => true, 'settings' => array( 'content_width' => 'full', 'width' => array( 'unit' => '%', 'size' => 40 ), 'width_mobile' => array( 'unit' => '%', 'size' => 100 ) ),
				'elements' => array(
					array( 'id' => $id(), 'elType' => 'widget', 'widgetType' => 'icon-list', 'settings' => array( 'icon_list' => array(
						array( '_id' => $id(), 'text' => 'Item one', 'selected_icon' => array( 'value' => 'fas fa-check', 'library' => 'fa-solid' ) ),
						array( '_id' => $id(), 'text' => 'Item two', 'selected_icon' => array( 'value' => 'fas fa-check', 'library' => 'fa-solid' ) ),
					) ), 'elements' => array() ),
					array( 'id' => $id(), 'elType' => 'widget', 'widgetType' => 'image', 'settings' => array( 'image' => array( 'url' => Elementor\Utils::get_placeholder_image_src(), 'id' => '' ), 'image_size' => 'large' ), 'elements' => array() ),
				) ),
		),
	),
);
$doc = Plugin::$instance->documents->create( 'page', array( 'post_title' => 'LGX Reference Layout', 'post_status' => 'publish', 'post_type' => 'elementor_library' ), array() );
if ( is_wp_error( $doc ) ) { return array( 'error' => $doc->get_error_message() ); }
$doc->save( array( 'elements' => $elements, 'settings' => array( 'post_status' => 'publish' ) ) );
return array( 'template_id' => $doc->get_main_id(), 'type' => get_post_meta( $doc->get_main_id(), '_elementor_template_type', true ), 'edit_mode' => get_post_meta( $doc->get_main_id(), '_elementor_edit_mode', true ), 'version' => get_post_meta( $doc->get_main_id(), '_elementor_version', true ) );

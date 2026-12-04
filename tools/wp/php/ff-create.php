<?php
// Create (idempotently) the isolated Fluent Forms Free test form used by all
// mockups. No notifications, no integrations, entries stored locally only.
global $wpdb;
$forms = $wpdb->prefix . 'fluentform_forms';
$meta  = $wpdb->prefix . 'fluentform_form_meta';
$title = 'LGX Website Review Request (LOCAL TEST ONLY)';
$req   = fn( $msg ) => array( 'required' => array( 'value' => true, 'message' => $msg ) );
$opt   = array( 'required' => array( 'value' => false, 'message' => 'This field is required' ) );
$cl    = array( 'type' => 'any', 'status' => false, 'conditions' => array() );
$field = function ( $i, $element, $name, $label, $type, $placeholder, $rules, $template, $extra_attr = array() ) use ( $cl ) {
	return array(
		'index' => $i, 'element' => $element,
		'attributes' => array_merge( array( 'type' => $type, 'name' => $name, 'value' => '', 'id' => '', 'class' => '', 'placeholder' => $placeholder ), $extra_attr ),
		'settings' => array( 'container_class' => '', 'label' => $label, 'label_placement' => 'top', 'admin_field_label' => $label, 'help_message' => '', 'validation_rules' => $rules, 'conditional_logics' => $cl ),
		'editor_options' => array( 'title' => $label, 'template' => $template ),
		'uniqElKey' => 'el_lgx_' . $name,
	);
};
$fields = array(
	'fields' => array(
		$field( 0, 'input_text', 'full_name', 'Name', 'text', 'Your name', $req( 'Please enter your name.' ), 'inputText', array( 'autocomplete' => 'name' ) ),
		$field( 1, 'input_email', 'work_email', 'Work email', 'email', 'you@company.com', array_merge( $req( 'Please enter your work email.' ), array( 'email' => array( 'value' => true, 'message' => 'Please enter a valid email address.' ) ) ), 'inputText', array( 'autocomplete' => 'email' ) ),
		$field( 2, 'input_url', 'website_url', 'Website URL', 'url', 'https://yourcompany.com', array_merge( $req( 'Please enter your website address.' ), array( 'url' => array( 'value' => true, 'message' => 'Please enter a full URL, starting with https://' ) ) ), 'inputText' ),
		$field( 3, 'textarea', 'improve_note', 'What would you like to improve? (optional)', 'textarea', 'For example: more quote requests, faster pages, clearer services', $opt, 'inputTextarea', array( 'rows' => 4, 'cols' => 2 ) ),
	),
	'submitButton' => array(
		'uniqElKey' => 'el_lgx_submit', 'element' => 'button',
		'attributes' => array( 'type' => 'submit', 'class' => '' ),
		'settings' => array( 'align' => 'left', 'button_style' => '', 'container_class' => '', 'help_message' => '', 'background_color' => '#000000', 'button_size' => 'lg', 'color' => '#ffffff', 'button_ui' => array( 'type' => 'default', 'text' => 'Request a Website Review', 'img_url' => '' ) ),
		'editor_options' => array( 'title' => 'Submit Button' ),
	),
);
$id = (int) $wpdb->get_var( $wpdb->prepare( "SELECT id FROM $forms WHERE title = %s", $title ) );
$now = current_time( 'mysql' );
if ( $id ) {
	$wpdb->update( $forms, array( 'form_fields' => wp_json_encode( $fields ), 'updated_at' => $now ), array( 'id' => $id ) );
} else {
	$wpdb->insert( $forms, array( 'title' => $title, 'status' => 'published', 'form_fields' => wp_json_encode( $fields ), 'has_payment' => 0, 'type' => 'form', 'created_by' => get_current_user_id(), 'created_at' => $now, 'updated_at' => $now ) );
	$id = (int) $wpdb->insert_id;
}
// Settings: copy the demo form's settings shape, then set our confirmation.
$base = json_decode( (string) $wpdb->get_var( "SELECT value FROM $meta WHERE form_id = 1 AND meta_key = 'formSettings'" ), true );
$base = is_array( $base ) ? $base : array();
$base['confirmation'] = array(
	'redirectTo' => 'samePage', 'samePageFormBehavior' => 'hide_form', 'customPage' => null, 'customUrl' => null,
	'messageToShow' => '<p><strong>Thanks, your website review request has been received.</strong></p><p>We will review your site and follow up by email.</p>',
);
$base['layout'] = array_merge( $base['layout'] ?? array(), array( 'labelPlacement' => 'top', 'errorMessagePlacement' => 'inline', 'asteriskPlacement' => 'asterisk-right' ) );
$set = function ( $key, $value ) use ( $wpdb, $meta, $id ) {
	$wpdb->delete( $meta, array( 'form_id' => $id, 'meta_key' => $key ) );
	$wpdb->insert( $meta, array( 'form_id' => $id, 'meta_key' => $key, 'value' => is_string( $value ) ? $value : wp_json_encode( $value ) ) );
};
$set( 'formSettings', $base );
$set( 'template_name', 'blank' );
// Isolation: remove any notification / webhook / integration meta on this form.
$wpdb->query( $wpdb->prepare( "DELETE FROM $meta WHERE form_id = %d AND meta_key IN ('notifications','fluentform_webhook_feed','slack','zapier','mailchimp_feeds','_primary_email_field')", $id ) );
update_option( 'lgx_review_form_id', $id );
$remaining = $wpdb->get_col( $wpdb->prepare( "SELECT meta_key FROM $meta WHERE form_id = %d", $id ) );
return array( 'form_id' => $id, 'meta_keys' => $remaining, 'shortcode' => '[lugenix_contact_form] -> [fluentform id="' . $id . '"] (local shim)' );

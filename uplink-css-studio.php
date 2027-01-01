<?php
/**
 * Plugin Name: Uplink CSS Studio for Bricks
 * Plugin URI: https://plugins.uplink.press/project/css-studio-for-bricks/
 * Update URI: https://github.com/stphnwlkr/uplink-css-studio/
 * Description: A code-first CSS workspace for Bricks with live sync, completion, visual value tools, recipes, and query helpers.
 * Version: 1.15.2
 * Requires at least: 7.0
 * Requires PHP: 8.3
 * Tested up to: 7.2
 * Author: Stephen Walker
 * Author URI: https://uplinkplugins.com/
 * License: GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: uplink-css-studio-for-bricks
 */

namespace Uplink\CssStudio;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

final class Plugin {
	const VERSION = '1.15.2';
	const MINIMUM_BRICKS_VERSION = '2.4';
	const USER_RECIPES_META = '_uplink_css_studio_recipes';
	const NATIVE_FORMAT_OPTION = 'uplink_css_studio_native_format';

	private static function is_bricks_compatible() {
		return defined( 'BRICKS_VERSION' ) && version_compare( BRICKS_VERSION, self::MINIMUM_BRICKS_VERSION, '>=' );
	}

	private static function is_css_sync_enabled() {
		return self::is_bricks_compatible()
			&& class_exists( '\\Bricks\\Database' )
			&& (bool) \Bricks\Database::get_setting( 'builderCssSync', false );
	}

	private static function is_superpower_css_enabled() {
		global $brxc_acf_fields;

		$helpers = '\\Advanced_Themer_Bricks\\AT__Helpers';
		return is_callable( array( $helpers, 'is_builder_tweaks_category_activated' ) )
			&& $helpers::is_builder_tweaks_category_activated()
			&& in_array( 'superpower-custom-css', (array) ( $brxc_acf_fields['element_features'] ?? array() ), true );
	}

	private static function get_user_recipes() {
		$recipes = get_user_meta( get_current_user_id(), self::USER_RECIPES_META, true );
		return is_array( $recipes ) ? $recipes : array();
	}

	private static function get_css_recipes() {
		if ( ! class_exists( '\\Automatic_CSS\\API' ) || ! is_callable( array( '\\Automatic_CSS\\API', 'get_all_recipes' ) ) ) {
			return array();
		}

		try {
			$available = \Automatic_CSS\API::get_all_recipes();
		} catch ( \Throwable $error ) {
			return array();
		}

		$color_variables = self::get_acss_recipe_variables();
		$recipes = array();
		foreach ( is_array( $available ) ? $available : array() as $name => $css ) {
			if ( ! is_string( $name ) || ! is_string( $css ) || '' === trim( $css ) ) {
				continue;
			}
			if ( preg_match( '/<script|document\.|=>|^\s*return\s*\[/mi', $css ) ) {
				continue;
			}
			if ( ! preg_match( '/%root%|@(?:media|container|supports|layer|property|scope)\b|(?:^|\n)\s*[-\w]+\s*:|\b(?:var|hsl|rgb|oklch|color-mix)\(/m', $css ) ) {
				continue;
			}
			if ( ! self::acss_color_recipe_is_available( $name, $css, $color_variables ) ) {
				continue;
			}
			$recipes[ sanitize_key( $name ) ] = $css;
		}

		return $recipes;
	}

	private static function get_acss_recipe_variables() {
		// ACSS 4.0.2 exposes the tokens actually present in its generated CSS.
		if ( class_exists( '\\Automatic_CSS\\Model\\Generated_Inventory' ) ) {
			try {
				$inventory = new \Automatic_CSS\Model\Generated_Inventory();
				if ( $inventory->is_available() ) {
					return array_fill_keys( self::normalize_variable_names( $inventory->get_variables() ), true );
				}
			} catch ( \Throwable $error ) {
				// Older ACSS installations can still provide their active catalogue.
			}
		}
		if ( class_exists( '\\Automatic_CSS\\Model\\Config\\Framework' ) ) {
			try {
				$variables = self::normalize_variable_names( ( new \Automatic_CSS\Model\Config\Framework() )->get_variables( true ) );
				if ( $variables ) {
					return array_fill_keys( $variables, true );
				}
			} catch ( \Throwable $error ) {
				// Without an inventory, preserve the provider's recipes.
			}
		}
		return null;
	}

	private static function acss_color_recipe_is_available( $name, $css, $variables ) {
		// Limit filtering to ACSS colour-value recipes. Layout recipes may define
		// their own local variables, and user recipes have a separate loader.
		if ( null === $variables || ! preg_match( '/-clr$/i', $name ) ) {
			return true;
		}
		preg_match_all( '/var\(\s*(--[A-Za-z_][A-Za-z0-9_-]*)\s*([,)])/', $css, $references, PREG_SET_ORDER );
		foreach ( $references as $reference ) {
			if ( ')' === $reference[2] && ! isset( $variables[ $reference[1] ] ) ) {
				return false;
			}
		}
		return true;
	}

	private static function normalize_variable_names( $variables ) {
		$names = array();
		foreach ( is_array( $variables ) ? $variables : array() as $variable ) {
			$name = is_array( $variable ) && isset( $variable['name'] ) ? $variable['name'] : $variable;
			if ( ! is_string( $name ) ) {
				continue;
			}
			$name = ltrim( trim( $name ), '-' );
			if ( '' !== $name && preg_match( '/^[A-Za-z_][A-Za-z0-9_-]*$/', $name ) ) {
				$names[] = '--' . $name;
			}
		}

		return array_values( array_unique( $names ) );
	}

	private static function get_design_variables() {
		$automatic_css = array();
		if ( class_exists( '\\Automatic_CSS\\Model\\Config\\Framework' ) ) {
			try {
				$automatic_css = ( new \Automatic_CSS\Model\Config\Framework() )->get_variables( true );
			} catch ( \Throwable $error ) {
				$automatic_css = array();
			}
		}

		return array(
			'bricks'       => self::normalize_variable_names( get_option( 'bricks_global_variables', array() ) ),
			'automaticCss' => self::normalize_variable_names( $automatic_css ),
		);
	}

	private static function clean_css_color( $value ) {
		$value = is_string( $value ) ? trim( wp_strip_all_tags( $value ) ) : '';
		return '' === $value || preg_match( '/[;{}<>]/', $value ) ? '' : $value;
	}

	private static function get_color_palette() {
		$option_name = defined( 'BRICKS_DB_COLOR_PALETTE' ) ? BRICKS_DB_COLOR_PALETTE : 'bricks_color_palette';
		$palettes    = get_option( $option_name, array() );
		if ( empty( $palettes ) && class_exists( '\\Bricks\\Database' ) && is_callable( array( '\\Bricks\\Database', 'default_color_palette' ) ) ) {
			$palettes = \Bricks\Database::default_color_palette();
		}

		$output = array();
		foreach ( is_array( $palettes ) ? $palettes : array() as $palette ) {
			$palette_name = isset( $palette['name'] ) ? sanitize_text_field( $palette['name'] ) : __( 'Bricks palette', 'uplink-css-studio-for-bricks' );
			$colors       = array();
			foreach ( isset( $palette['colors'] ) && is_array( $palette['colors'] ) ? $palette['colors'] : array() as $color ) {
				if ( ! is_array( $color ) ) {
					continue;
				}
				$raw     = self::clean_css_color( $color['raw'] ?? '' );
				$light   = self::clean_css_color( $color['light'] ?? ( $color['hex'] ?? ( $color['rgb'] ?? '' ) ) );
				if ( $raw && 0 === strpos( ltrim( $raw ), 'var(' ) && ! preg_match( '/^var\(\s*--[A-Za-z_][A-Za-z0-9_-]*(?:\s*,\s*[^;{}<>]+)?\s*\)$/', $raw ) ) {
					$raw = '';
				}
				$value   = $raw ? $raw : $light;
				$preview = $light ? $light : $value;
				if ( ! $value ) {
					continue;
				}
				$name = isset( $color['name'] ) ? sanitize_text_field( $color['name'] ) : '';
				if ( ! $name && preg_match( '/var\(\s*(--[^,)\s]+)/', $raw, $match ) ) {
					$name = $match[1];
				}
				$colors[] = array(
					'name'    => $name ? $name : $value,
					'value'   => $value,
					'preview' => $preview,
				);
			}
			if ( $colors ) {
				$output[] = array( 'name' => $palette_name, 'colors' => $colors );
			}
		}

		return $output;
	}

	public static function boot() {
		self::boot_update_checker();
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'enqueue_builder_assets' ), 100 );
		add_action( 'wp_ajax_uplink_css_studio_save_recipes', array( __CLASS__, 'save_user_recipes' ) );
		add_action( 'admin_notices', array( __CLASS__, 'render_prerequisite_notice' ) );
		add_action( 'admin_menu', array( __CLASS__, 'register_settings_page' ), 20 );
		add_action( 'admin_init', array( __CLASS__, 'register_settings' ) );
		add_action( 'admin_enqueue_scripts', array( __CLASS__, 'enqueue_admin_assets' ), 20 );
	}

	public static function register_settings_page() {
		if ( ! self::is_bricks_compatible() ) {
			return;
		}

		add_submenu_page(
			'bricks',
			__( 'CSS Studio', 'uplink-css-studio-for-bricks' ),
			__( 'CSS Studio', 'uplink-css-studio-for-bricks' ),
			'manage_options',
			'uplink-css-studio',
			array( __CLASS__, 'render_settings_page' )
		);
	}

	public static function register_settings() {
		register_setting(
			'uplink_css_studio',
			self::NATIVE_FORMAT_OPTION,
			array(
				'type'              => 'boolean',
				'default'           => false,
				'sanitize_callback' => array( __CLASS__, 'sanitize_native_format_setting' ),
			)
		);
	}

	public static function sanitize_native_format_setting( $value ) {
		$enabled = rest_sanitize_boolean( $value );
		if ( $enabled && self::is_superpower_css_enabled() ) {
			add_settings_error(
				self::NATIVE_FORMAT_OPTION,
				'superpower_css_enabled',
				__( 'Turn off Advanced Themer’s SuperPower CSS to enable the CSS Studio enhancement.', 'uplink-css-studio-for-bricks' )
			);
			return (bool) get_option( self::NATIVE_FORMAT_OPTION, false );
		}

		return $enabled;
	}

	public static function render_settings_page() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}
		$blocked        = self::is_superpower_css_enabled();
		$sync_enabled   = self::is_css_sync_enabled();
		$native_enabled = ! $blocked && (bool) get_option( self::NATIVE_FORMAT_OPTION, false );
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'CSS Studio', 'uplink-css-studio-for-bricks' ); ?></h1>
			<?php settings_errors(); ?>
			<h2>
				<?php esc_html_e( 'Full CSS Studio workspace', 'uplink-css-studio-for-bricks' ); ?>
				<?php if ( $sync_enabled ) : ?>
					<span class="uplink-css-studio-enabled"><?php esc_html_e( 'Enabled', 'uplink-css-studio-for-bricks' ); ?></span>
				<?php endif; ?>
			</h2>
			<p><?php esc_html_e( 'The full workspace in the Bricks builder requires Bi-directional sync between Custom CSS and style controls.', 'uplink-css-studio-for-bricks' ); ?></p>
			<?php if ( ! $sync_enabled ) : ?>
				<p><a class="button button-secondary" href="<?php echo esc_url( admin_url( 'admin.php?page=bricks-settings&uplink-css-sync=1#tab-builder' ) ); ?>"><?php esc_html_e( 'Open CSS Sync setting', 'uplink-css-studio-for-bricks' ); ?></a></p>
			<?php endif; ?>
			<hr>
			<h2>
				<?php esc_html_e( 'Native Custom CSS editor', 'uplink-css-studio-for-bricks' ); ?>
				<?php if ( $native_enabled ) : ?>
					<span class="uplink-css-studio-enabled"><?php esc_html_e( 'Enabled', 'uplink-css-studio-for-bricks' ); ?></span>
				<?php endif; ?>
			</h2>
			<?php if ( $blocked ) : ?>
				<div class="notice notice-warning inline"><p><?php esc_html_e( 'Turn off Advanced Themer’s SuperPower CSS to enable the CSS Studio enhancement.', 'uplink-css-studio-for-bricks' ); ?></p></div>
			<?php endif; ?>
			<form action="options.php" method="post">
				<?php settings_fields( 'uplink_css_studio' ); ?>
				<label>
					<input type="checkbox" name="<?php echo esc_attr( self::NATIVE_FORMAT_OPTION ); ?>" value="1" aria-describedby="uplink-css-studio-native-format-help" <?php checked( $native_enabled ); ?> <?php disabled( $blocked ); ?>>
					<?php esc_html_e( 'Enhance the native Custom CSS editor', 'uplink-css-studio-for-bricks' ); ?>
				</label>
				<p class="description" id="uplink-css-studio-native-format-help"><?php esc_html_e( 'Adds Format CSS, bracket matching, a roomier editor, and styled suggestions to Style → CSS → Custom CSS. Works with Bricks CSS Sync on or off.', 'uplink-css-studio-for-bricks' ); ?></p>
				<?php if ( ! $blocked ) : ?>
					<?php submit_button(); ?>
				<?php endif; ?>
			</form>
			<hr>
			<section id="uplink-structure-menu-settings" aria-labelledby="uplink-structure-menu-heading">
				<h2 id="uplink-structure-menu-heading"><?php esc_html_e( 'Structure context menu', 'uplink-css-studio-for-bricks' ); ?></h2>
				<p><?php esc_html_e( 'Add Interaction, Add Condition, and query loop actions work with CSS Sync on or off. These preferences are saved in this browser as you change them.', 'uplink-css-studio-for-bricks' ); ?></p>
				<p><label><input type="checkbox" data-uplink-menu-preference="structureMenuShortcuts" checked> <?php esc_html_e( 'Structure context menu shortcuts', 'uplink-css-studio-for-bricks' ); ?></label></p>
				<p><label><input type="checkbox" data-uplink-menu-preference="structureMenuFlyouts"> <?php esc_html_e( 'Structure context menu flyouts', 'uplink-css-studio-for-bricks' ); ?></label></p>
				<p role="status" data-enabled="<?php esc_attr_e( 'Preference enabled.', 'uplink-css-studio-for-bricks' ); ?>" data-disabled="<?php esc_attr_e( 'Preference disabled.', 'uplink-css-studio-for-bricks' ); ?>"></p>
			</section>
		</div>
		<?php
	}

	public static function enqueue_admin_assets( $hook_suffix ) {
		if ( 'bricks_page_uplink-css-studio' === $hook_suffix ) {
			$script = 'assets/js/structure-menu.js';
			wp_enqueue_script( 'uplink-css-studio-structure-menu', plugin_dir_url( __FILE__ ) . $script, array(), self::asset_version( $script ), true );
			wp_add_inline_style(
				'common',
				<<<'CSS'
.uplink-css-studio-enabled {
	display: inline-block;
	margin-inline-start: .4em;
	padding: .15em .55em;
	border: 1px solid #b5dfc4;
	border-radius: 1em;
	background: #e6f5eb;
	color: #1d5934;
	font-size: 12px;
	line-height: 1.4;
	vertical-align: middle;
}
CSS
			);
		}

		if ( 'bricks_page_bricks-settings' !== $hook_suffix || ! isset( $_GET['uplink-css-sync'] ) || ! current_user_can( 'manage_options' ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Navigation only.
			return;
		}

		wp_add_inline_script(
			'bricks-admin',
			<<<'JS'
window.addEventListener('load', () => {
	const checkbox = document.querySelector('#tab-builder #builderCssSync');
	if (!checkbox?.getClientRects().length) return;
	checkbox.closest('tr')?.scrollIntoView({ block: 'center' });
	checkbox.focus({ preventScroll: true });
}, { once: true });
JS
		);
	}

	private static function boot_update_checker() {
		$library = __DIR__ . '/lib/plugin-update-checker/plugin-update-checker.php';

		// Never replace a development checkout, and fail safely if a custom build omits the library.
		if ( is_dir( __DIR__ . '/.git' ) || ! is_file( $library ) ) {
			return;
		}

		require_once $library;

		\YahnisElsts\PluginUpdateChecker\v5\PucFactory::buildUpdateChecker(
			'https://raw.githubusercontent.com/stphnwlkr/uplink-css-studio/main/update.json',
			__FILE__,
			'uplink-css-studio'
		);
	}

	public static function render_prerequisite_notice() {
		if ( ! current_user_can( 'manage_options' ) || self::is_bricks_compatible() ) {
			return;
		}

		$message = sprintf(
			/* translators: %s: minimum supported Bricks version. */
			esc_html__( 'Uplink CSS Studio requires Bricks %s or newer. Activate or update Bricks before using CSS Studio.', 'uplink-css-studio-for-bricks' ),
			esc_html( self::MINIMUM_BRICKS_VERSION )
		);

		printf( '<div class="notice notice-warning"><p>%s</p></div>', wp_kses_post( $message ) );
	}

	public static function save_user_recipes() {
		check_ajax_referer( 'uplink_css_studio_recipes', 'nonce' );

		$post_id = isset( $_POST['postId'] ) ? absint( $_POST['postId'] ) : 0;
		if ( ! $post_id || ! current_user_can( 'edit_post', $post_id ) ) {
			wp_send_json_error( array( 'message' => __( 'You do not have permission to save CSS recipes.', 'uplink-css-studio-for-bricks' ) ), 403 );
		}

		$raw = isset( $_POST['recipes'] ) && is_string( $_POST['recipes'] ) ? wp_unslash( $_POST['recipes'] ) : '{}'; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized
		if ( strlen( $raw ) > 500000 ) {
			wp_send_json_error( array( 'message' => __( 'The recipe collection is too large.', 'uplink-css-studio-for-bricks' ) ), 413 );
		}
		$decoded = json_decode( $raw, true );
		if ( ! is_array( $decoded ) || count( $decoded ) > 100 ) {
			wp_send_json_error( array( 'message' => __( 'The recipe collection is invalid.', 'uplink-css-studio-for-bricks' ) ), 400 );
		}

		$recipes = array();
		foreach ( $decoded as $name => $value ) {
			$key = sanitize_key( $name );
			$css = is_string( $value ) ? $value : ( is_array( $value ) && isset( $value['css'] ) && is_string( $value['css'] ) ? $value['css'] : '' );
			$css = str_replace( array( "\r\n", "\r", "\0" ), array( "\n", "\n", '' ), $css );
			$label = is_array( $value ) && isset( $value['label'] ) && is_string( $value['label'] ) ? sanitize_text_field( $value['label'] ) : ucwords( str_replace( array( '-', '_' ), ' ', $key ) );
			$label = '' !== trim( $label ) ? substr( trim( $label ), 0, 120 ) : ucwords( str_replace( array( '-', '_' ), ' ', $key ) );
			$category = is_array( $value ) && isset( $value['category'] ) && is_string( $value['category'] ) ? sanitize_text_field( $value['category'] ) : __( 'My recipes', 'uplink-css-studio-for-bricks' );
			$category = '' !== trim( $category ) ? substr( trim( $category ), 0, 80 ) : __( 'My recipes', 'uplink-css-studio-for-bricks' );
			if ( '' === $key || '' === trim( $css ) || strlen( $css ) > 50000 ) {
				continue;
			}
			$recipes[ $key ] = array(
				'label'    => $label,
				'css'      => $css,
				'category' => $category,
			);
		}

		update_user_meta( get_current_user_id(), self::USER_RECIPES_META, $recipes );
		wp_send_json_success( array( 'recipes' => $recipes ) );
	}

	public static function enqueue_builder_assets() {
		if ( ! self::is_bricks_compatible() || ! function_exists( 'bricks_is_builder_main' ) || ! bricks_is_builder_main() ) {
			return;
		}

		$post_id = isset( $_GET['post_id'] ) ? absint( $_GET['post_id'] ) : get_queried_object_id(); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( ! $post_id || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}

		$base_url = plugin_dir_url( __FILE__ );
		$menu_script = 'assets/js/structure-menu.js';
		$menu_style  = 'assets/css/structure-menu.css';
		wp_enqueue_script( 'uplink-css-studio-structure-menu', $base_url . $menu_script, array( 'bricks-builder' ), self::asset_version( $menu_script ), true );
		wp_enqueue_style( 'uplink-css-studio-structure-menu', $base_url . $menu_style, array( 'bricks-builder' ), self::asset_version( $menu_style ) );
		wp_register_script( 'uplink-css-catalog', $base_url . 'assets/js/css-catalog.js', array(), self::asset_version( 'assets/js/css-catalog.js' ), true );
		if ( get_option( self::NATIVE_FORMAT_OPTION, false ) && ! self::is_superpower_css_enabled() ) {
			$handle = 'uplink-css-studio-native-format';
			$script = 'assets/js/native-format.js';
			$style  = 'assets/css/native-format.css';
			wp_enqueue_script( $handle, $base_url . $script, array( 'bricks-builder', 'uplink-css-catalog' ), self::asset_version( $script ), true );
			wp_enqueue_style( $handle, $base_url . $style, array( 'bricks-builder' ), self::asset_version( $style ) );
			wp_localize_script(
				$handle,
				'UplinkCssStudioNativeFormat',
				array(
					'label'      => __( 'Format CSS', 'uplink-css-studio-for-bricks' ),
					'formatted'  => __( 'CSS formatted.', 'uplink-css-studio-for-bricks' ),
					'unchanged'  => __( 'CSS is already formatted.', 'uplink-css-studio-for-bricks' ),
					'incomplete' => __( 'Finish the incomplete CSS before formatting.', 'uplink-css-studio-for-bricks' ),
				)
			);
		}

		if ( ! self::is_css_sync_enabled() ) {
			return;
		}

		if ( ! function_exists( 'wp_enqueue_code_editor' ) ) {
			require_once ABSPATH . 'wp-admin/includes/misc.php';
		}

		$editor_settings = wp_enqueue_code_editor(
			array(
				'type'       => 'text/css',
				'codemirror' => array(
					'indentUnit'       => 2,
					'tabSize'          => 2,
					'indentWithTabs'   => false,
					'lineNumbers'      => true,
					'lineWrapping'     => false,
					'autoCloseBrackets'=> true,
					'matchBrackets'    => true,
					'styleActiveLine'  => true,
				),
			)
		);
		$html_editor_settings = wp_enqueue_code_editor(
			array(
				'type'       => 'text/html',
				'codemirror' => array(
					'indentUnit'      => 2,
					'tabSize'         => 2,
					'indentWithTabs'  => false,
					'lineNumbers'     => true,
					'lineWrapping'    => true,
					'autoCloseTags'   => true,
					'matchTags'       => false,
					'styleActiveLine' => true,
				),
			)
		);

		/*
		 * Bricks 2.4 ships its own CodeMirror base and one-dark theme. WordPress'
		 * code editor styles are global and load later, which turns Bricks' native
		 * CSS editor white. Keep the scripts and settings, but leave all native
		 * CodeMirror presentation to Bricks.
		 */
		wp_dequeue_style( 'code-editor' );
		wp_dequeue_style( 'wp-codemirror' );

		$recipes  = self::get_css_recipes();
		wp_enqueue_style( 'uplink-css-studio', $base_url . 'assets/css/studio.css', array( 'bricks-builder' ), self::asset_version( 'assets/css/studio.css' ) );
		wp_enqueue_script( 'uplink-css-studio', $base_url . 'assets/js/studio.js', array( 'jquery', 'wp-codemirror', 'code-editor', 'bricks-builder', 'uplink-css-catalog', 'uplink-css-studio-structure-menu' ), self::asset_version( 'assets/js/studio.js' ), true );
		wp_localize_script(
			'uplink-css-studio',
			'UplinkCssStudioConfig',
			array(
				'editorSettings'     => $editor_settings,
				'htmlEditorSettings' => $html_editor_settings,
				'dynamicTags'        => class_exists( '\Bricks\Integrations\Dynamic_Data\Providers' )
					? \Bricks\Integrations\Dynamic_Data\Providers::get_dynamic_tags_list()
					: array(),
				'postId'         => $post_id,
				'version'        => self::VERSION,
				'recipeProvider' => empty( $recipes ) ? '' : 'ACSS',
				'recipes'        => $recipes,
				'userRecipes'    => self::get_user_recipes(),
				'designVariables' => self::get_design_variables(),
				'colorPalette'    => self::get_color_palette(),
				'ajaxUrl'        => admin_url( 'admin-ajax.php' ),
				'recipeNonce'    => wp_create_nonce( 'uplink_css_studio_recipes' ),
				'labels'         => array(
					'title'       => __( 'CSS Studio', 'uplink-css-studio-for-bricks' ),
					'noSelection' => __( 'Select an element in Bricks to edit its CSS.', 'uplink-css-studio-for-bricks' ),
				),
			)
		);
	}

	private static function asset_version( $relative_path ) {
		$file = plugin_dir_path( __FILE__ ) . ltrim( $relative_path, '/' );
		return is_file( $file ) ? (string) filemtime( $file ) : self::VERSION;
	}
}

Plugin::boot();

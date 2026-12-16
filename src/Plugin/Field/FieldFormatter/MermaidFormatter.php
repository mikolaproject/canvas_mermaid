<?php

declare(strict_types=1);

namespace Drupal\canvas_mermaid\Plugin\Field\FieldFormatter;

use Drupal\Core\Field\Attribute\FieldFormatter;
use Drupal\Core\Field\FieldItemListInterface;
use Drupal\Core\Field\FormatterBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\StringTranslation\TranslatableMarkup;

/**
 * Plugin implementation of the 'canvas_mermaid_diagram' formatter.
 */
#[FieldFormatter(
  id: 'canvas_mermaid_diagram',
  label: new TranslatableMarkup('Mermaid Diagram (Standardized Blueprint)'),
  field_types: [
    'string_long',
    'text_long',
    'text_with_summary',
  ],
)]
final class MermaidFormatter extends FormatterBase {

  /**
   * {@inheritdoc}
   */
  public static function defaultSettings(): array {
    return [
      'diagram_standard' => 'material_blueprint',
      'color_scheme' => 'auto',
      'enable_fullscreen' => TRUE,
    ] + parent::defaultSettings();
  }

  /**
   * {@inheritdoc}
   */
  public function settingsForm(array $form, FormStateInterface $form_state): array {
    $elements = parent::settingsForm($form, $form_state);

    $elements['diagram_standard'] = [
      '#type' => 'select',
      '#title' => $this->t('Diagram standard'),
      '#options' => [
        'material_blueprint' => $this->t('Material 3 Blueprint (Default standard)'),
        'iso_c4' => $this->t('ISO 5807 / C4 Technical Architecture'),
        'theme_tokens' => $this->t('Drupal CMS 2 / Theme Design Tokens'),
      ],
      '#default_value' => $this->getSetting('diagram_standard'),
    ];

    $elements['color_scheme'] = [
      '#type' => 'select',
      '#title' => $this->t('Color scheme'),
      '#options' => [
        'auto' => $this->t('Auto (Follows site / OS theme)'),
        'light' => $this->t('Light'),
        'dark' => $this->t('Dark'),
      ],
      '#default_value' => $this->getSetting('color_scheme'),
    ];

    $elements['enable_fullscreen'] = [
      '#type' => 'checkbox',
      '#title' => $this->t('Enable fullscreen zoom button'),
      '#default_value' => (bool) $this->getSetting('enable_fullscreen'),
    ];

    return $elements;
  }

  /**
   * {@inheritdoc}
   */
  public function settingsSummary(): array {
    $standards = [
      'material_blueprint' => $this->t('Material 3 Blueprint'),
      'iso_c4' => $this->t('ISO 5807 / C4'),
      'theme_tokens' => $this->t('Theme Design Tokens'),
    ];
    $schemes = [
      'auto' => $this->t('Auto'),
      'light' => $this->t('Light'),
      'dark' => $this->t('Dark'),
    ];

    $standard = $this->getSetting('diagram_standard') ?? 'material_blueprint';
    $scheme = $this->getSetting('color_scheme') ?? 'auto';

    $summary = [];
    $summary[] = $this->t('Standard: @standard', [
      '@standard' => $standards[$standard] ?? $standard,
    ]);
    $summary[] = $this->t('Color scheme: @scheme', [
      '@scheme' => $schemes[$scheme] ?? $scheme,
    ]);
    $summary[] = $this->getSetting('enable_fullscreen')
      ? $this->t('Fullscreen zoom: Enabled')
      : $this->t('Fullscreen zoom: Disabled');
    return $summary;
  }

  /**
   * {@inheritdoc}
   */
  public function viewElements(FieldItemListInterface $items, $langcode): array {
    $elements = [];
    $diagram_standard = (string) ($this->getSetting('diagram_standard') ?? 'material_blueprint');
    $color_scheme = (string) ($this->getSetting('color_scheme') ?? 'auto');
    $enable_fullscreen = (bool) $this->getSetting('enable_fullscreen');

    foreach ($items as $delta => $item) {
      $raw_value = (string) ($item->value ?? '');
      $code = trim(strip_tags($raw_value));

      if ($code === '') {
        continue;
      }

      $elements[$delta] = [
        '#type' => 'component',
        '#component' => 'canvas_mermaid:diagram',
        '#props' => [
          'code' => $code,
          'diagram_standard' => $diagram_standard,
          'color_scheme' => $color_scheme,
          'enable_fullscreen' => $enable_fullscreen,
        ],
      ];
    }

    return $elements;
  }

}

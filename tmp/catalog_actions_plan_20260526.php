<?php
// Build a deterministic plan for taxonomy fixes without applying changes.
$tax = 'product_cat';
$actions = array();

function term_by_name($name, $tax)
{
    $terms = get_terms(
        array(
            'taxonomy' => $tax,
            'hide_empty' => false,
            'name' => $name,
        )
    );
    if (is_wp_error($terms) || empty($terms)) {
        return null;
    }
    return $terms[0];
}

$frezOpr = term_by_name('Фрезерные оправки', $tax);

$shortMap = array(
    114 => 'BT-APU',
    121 => 'BT-BOM',
    115 => 'BT-CPU',
    72 => 'BT-ER',
    108 => 'BT-ERM',
    112 => 'BT-FMA',
    77 => 'BT-FMB',
    73 => 'BT-GER',
    69 => 'BT-HCS',
    132 => 'BT-LBK',
    76 => 'BT-MC',
    126 => 'BT-MTA',
    123 => 'BT-OZ',
    68 => 'BT-PHC',
    130 => 'BT-SCA',
    75 => 'BT-SDC',
    124 => 'BT-SEMC',
    71 => 'BT-SF 3°',
    70 => 'BT-SF 4.5°',
    125 => 'BT-SLA',
    131 => 'BT-SLK',
    119 => 'BT-VER',
    122 => 'BT-ATC',
    129 => 'BT-BASIC',
);

foreach ($shortMap as $id => $newName) {
    $term = get_term($id, $tax);
    if (!$term || is_wp_error($term)) {
        continue;
    }
    if ($term->name !== $newName) {
        $actions[] = array(
            'type' => 'rename',
            'id' => $id,
            'from' => $term->name,
            'to' => $newName,
        );
    }
}

$desiredSizeChildren = array(
    127 => array('BT30-MTB', 'BT40-MTB', 'BT50-MTB'),
    116 => array('BT30-TC', 'BT40-TC', 'BT50-TC'),
    118 => array('BT30-TER', 'BT40-TER', 'BT50-TER'),
    113 => array('BT30-FMC', 'BT40-FMC', 'BT50-FMC'),
    120 => array('BT30-M', 'BT40-M', 'BT50-M'),
    114 => array('BT30-APU', 'BT40-APU', 'BT50-APU'),
    123 => array('BT30-OZ', 'BT40-OZ', 'BT50-OZ'),
    74 => array('BT30-GSK', 'BT40-GSK', 'BT50-GSK'),
    75 => array('BT30-SDC', 'BT40-SDC', 'BT50-SDC'),
    76 => array('BT30-MC', 'BT40-MC', 'BT50-MC'),
);

foreach ($desiredSizeChildren as $parentId => $names) {
    foreach ($names as $name) {
        $existing = get_terms(
            array(
                'taxonomy' => $tax,
                'hide_empty' => false,
                'name' => $name,
            )
        );
        if (!is_wp_error($existing) && !empty($existing)) {
            $term = $existing[0];
            if ((int) $term->parent !== (int) $parentId) {
                $actions[] = array(
                    'type' => 'move',
                    'id' => $term->term_id,
                    'name' => $name,
                    'to_parent' => $parentId,
                );
            }
        } else {
            $actions[] = array(
                'type' => 'create',
                'name' => $name,
                'parent' => $parentId,
            );
        }
    }
}

if ($frezOpr) {
    $need = array('Внутренние', 'Capto', 'Запчасти');
    foreach ($need as $name) {
        $already = get_terms(
            array(
                'taxonomy' => $tax,
                'hide_empty' => false,
                'name' => $name,
                'parent' => $frezOpr->term_id,
            )
        );
        if (!is_wp_error($already) && !empty($already)) {
            continue;
        }

        $candidates = get_terms(
            array(
                'taxonomy' => $tax,
                'hide_empty' => false,
                'name' => $name,
            )
        );
        if (!is_wp_error($candidates) && !empty($candidates)) {
            $pick = null;
            foreach ($candidates as $candidate) {
                if ((int) $candidate->count === 0) {
                    $pick = $candidate;
                    break;
                }
            }
            if (!$pick) {
                $pick = $candidates[0];
            }
            $actions[] = array(
                'type' => 'move',
                'id' => $pick->term_id,
                'name' => $name,
                'to_parent' => $frezOpr->term_id,
            );
        } else {
            $actions[] = array(
                'type' => 'create',
                'name' => $name,
                'parent' => $frezOpr->term_id,
            );
        }
    }
}

$outPath = ABSPATH . 'wp-content/uploads/catalog-actions-plan-20260526.json';
file_put_contents($outPath, wp_json_encode($actions, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
echo 'ACTIONS:' . count($actions) . PHP_EOL;
foreach ($actions as $action) {
    echo wp_json_encode($action, JSON_UNESCAPED_UNICODE) . PHP_EOL;
}

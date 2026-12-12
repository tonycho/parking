-- School lot (Overflow Parking): two-column layout from Dec 2026 reference map.
-- Left column C1–C6 (bottom to top); right column C7–C13 (bottom to top).

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
expected_labels AS (
  SELECT unnest(ARRAY[
    'C1','C2','C3','C4','C5','C6','C7','C8','C9','C10','C11','C12','C13'
  ]) AS label
)
DELETE FROM vehicle_parking_spot vps
WHERE vps.parking_spot_id IN (
  SELECT ps.id
  FROM parking_spots ps
  WHERE ps.parking_lot_id = (SELECT id FROM overflow_lot)
    AND ps.label NOT IN (SELECT label FROM expected_labels)
);

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
expected_labels AS (
  SELECT unnest(ARRAY[
    'C1','C2','C3','C4','C5','C6','C7','C8','C9','C10','C11','C12','C13'
  ]) AS label
)
DELETE FROM parking_spots ps
WHERE ps.parking_lot_id = (SELECT id FROM overflow_lot)
  AND ps.label NOT IN (SELECT label FROM expected_labels);

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    ('C1', 16.2760::numeric, 71.1914::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C2', 16.2760::numeric, 63.0859::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C3', 16.2760::numeric, 54.9805::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C4', 16.2760::numeric, 46.8750::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C5', 16.2760::numeric, 38.8672::numeric, 8.3333::numeric, 6.2500::numeric, 1),
    ('C6', 16.2760::numeric, 30.7617::numeric, 8.3333::numeric, 6.2500::numeric, 1),
    ('C7', 74.8698::numeric, 72.3633::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C8', 74.8698::numeric, 61.8164::numeric, 8.9844::numeric, 6.8359::numeric, 1),
    ('C9', 74.8698::numeric, 51.3672::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C10', 74.8698::numeric, 40.8203::numeric, 8.9844::numeric, 6.8359::numeric, 1),
    ('C11', 74.8698::numeric, 30.3711::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C12', 74.8698::numeric, 19.8242::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C13', 74.8698::numeric, 9.375::numeric, 8.9844::numeric, 6.7383::numeric, 1)
  ) AS t(label, position_x, position_y, width, height, priority)
)
UPDATE parking_spots ps
SET
  position_x = l.position_x,
  position_y = l.position_y,
  width = l.width,
  height = l.height,
  rotation = 0,
  priority = l.priority
FROM layout l
CROSS JOIN overflow_lot ol
WHERE ps.label = l.label
  AND ps.parking_lot_id = ol.id;

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    ('C1', 16.2760::numeric, 71.1914::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C2', 16.2760::numeric, 63.0859::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C3', 16.2760::numeric, 54.9805::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C4', 16.2760::numeric, 46.8750::numeric, 8.3333::numeric, 6.3477::numeric, 1),
    ('C5', 16.2760::numeric, 38.8672::numeric, 8.3333::numeric, 6.2500::numeric, 1),
    ('C6', 16.2760::numeric, 30.7617::numeric, 8.3333::numeric, 6.2500::numeric, 1),
    ('C7', 74.8698::numeric, 72.3633::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C8', 74.8698::numeric, 61.8164::numeric, 8.9844::numeric, 6.8359::numeric, 1),
    ('C9', 74.8698::numeric, 51.3672::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C10', 74.8698::numeric, 40.8203::numeric, 8.9844::numeric, 6.8359::numeric, 1),
    ('C11', 74.8698::numeric, 30.3711::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C12', 74.8698::numeric, 19.8242::numeric, 8.9844::numeric, 6.7383::numeric, 1),
    ('C13', 74.8698::numeric, 9.375::numeric, 8.9844::numeric, 6.7383::numeric, 1)
  ) AS t(label, position_x, position_y, width, height, priority)
)
INSERT INTO parking_spots (
  label,
  status,
  position_x,
  position_y,
  width,
  height,
  rotation,
  priority,
  parking_lot_id,
  "order"
)
SELECT
  l.label,
  'available',
  l.position_x,
  l.position_y,
  l.width,
  l.height,
  0,
  l.priority,
  ol.id,
  (substring(l.label from '[0-9]+$'))::integer
FROM layout l
CROSS JOIN overflow_lot ol
WHERE ol.id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM parking_spots ps
    WHERE ps.label = l.label AND ps.parking_lot_id = ol.id
  );

CREATE OR REPLACE FUNCTION extract_label_parts(label text, OUT letter text, OUT number integer) AS $$
BEGIN
  letter := substring(label from '^[A-Z]+');
  number := (substring(label from '[0-9]+$'))::integer;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
ordered_spots AS (
  SELECT ps.id,
    ROW_NUMBER() OVER (
      ORDER BY
        (extract_label_parts(ps.label)).letter,
        (extract_label_parts(ps.label)).number
    ) AS new_order
  FROM parking_spots ps
  WHERE ps.parking_lot_id = (SELECT id FROM overflow_lot)
)
UPDATE parking_spots ps
SET "order" = ordered_spots.new_order
FROM ordered_spots
WHERE ps.id = ordered_spots.id;

DROP FUNCTION extract_label_parts(text);
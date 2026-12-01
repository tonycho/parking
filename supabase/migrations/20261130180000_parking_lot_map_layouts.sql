-- Bank + School map layouts (final grid): Cumberland A/B + side column; Overflow row gap and 20% cells.

WITH parking_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Cumberland Parking' LIMIT 1
),
expected_labels AS (
  SELECT unnest(ARRAY[
    'A1','A2','A3','A4','A5','A6','A7','A8','A9','A10','A11','A12',
    'A13','A14',
    'B1','B2','B3','B4','B5','B6','B7','B8','B9','B10','B11','B12',
    'B13','B14'
  ]) AS label
)
DELETE FROM vehicle_parking_spot vps
WHERE vps.parking_spot_id IN (
  SELECT ps.id
  FROM parking_spots ps
  WHERE ps.parking_lot_id = (SELECT id FROM parking_lot)
    AND ps.label NOT IN (SELECT label FROM expected_labels)
);

WITH parking_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Cumberland Parking' LIMIT 1
),
expected_labels AS (
  SELECT unnest(ARRAY[
    'A1','A2','A3','A4','A5','A6','A7','A8','A9','A10','A11','A12',
    'A13','A14',
    'B1','B2','B3','B4','B5','B6','B7','B8','B9','B10','B11','B12',
    'B13','B14'
  ]) AS label
)
DELETE FROM parking_spots ps
WHERE ps.parking_lot_id = (SELECT id FROM parking_lot)
  AND ps.label NOT IN (SELECT label FROM expected_labels);

WITH parking_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Cumberland Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    ('A12', 7.692308::numeric, 0::numeric, 7.692308::numeric, 20::numeric, 2),
    ('A11', 15.384615, 0, 7.692308, 20, 2),
    ('A10', 23.076923, 0, 7.692308, 20, 2),
    ('A13', 0.0, 20, 7.692308, 20, 2),
    ('B12', 7.692308, 20, 7.692308, 20, 1),
    ('B11', 15.384615, 20, 7.692308, 20, 1),
    ('B10', 23.076923, 20, 7.692308, 20, 1),
    ('A9', 30.769231, 20, 7.692308, 20, 2),
    ('A8', 38.461538, 20, 7.692308, 20, 2),
    ('A7', 46.153846, 20, 7.692308, 20, 2),
    ('A6', 53.846154, 20, 7.692308, 20, 2),
    ('A5', 61.538462, 20, 7.692308, 20, 2),
    ('A4', 69.230769, 20, 7.692308, 20, 2),
    ('A3', 76.923077, 20, 7.692308, 20, 2),
    ('A2', 84.615385, 20, 7.692308, 20, 2),
    ('A1', 92.307692, 20, 7.692308, 20, 2),
    ('A14', 0.0, 40, 7.692308, 20, 2),
    ('B9', 30.769231, 40, 7.692308, 20, 1),
    ('B8', 38.461538, 40, 7.692308, 20, 1),
    ('B7', 46.153846, 40, 7.692308, 20, 1),
    ('B6', 53.846154, 40, 7.692308, 20, 1),
    ('B5', 61.538462, 40, 7.692308, 20, 1),
    ('B4', 69.230769, 40, 7.692308, 20, 1),
    ('B3', 76.923077, 40, 7.692308, 20, 1),
    ('B2', 84.615385, 40, 7.692308, 20, 1),
    ('B1', 92.307692, 40, 7.692308, 20, 1),
    ('B13', 0.0, 60, 7.692308, 20, 1),
    ('B14', 0.0, 80, 7.692308, 20, 1)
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
WHERE ps.label = l.label
  AND ps.parking_lot_id = (SELECT id FROM parking_lot);

WITH parking_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Cumberland Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    ('A12', 7.692308::numeric, 0::numeric, 7.692308::numeric, 20::numeric, 2),
    ('A11', 15.384615, 0, 7.692308, 20, 2),
    ('A10', 23.076923, 0, 7.692308, 20, 2),
    ('A13', 0.0, 20, 7.692308, 20, 2),
    ('B12', 7.692308, 20, 7.692308, 20, 1),
    ('B11', 15.384615, 20, 7.692308, 20, 1),
    ('B10', 23.076923, 20, 7.692308, 20, 1),
    ('A9', 30.769231, 20, 7.692308, 20, 2),
    ('A8', 38.461538, 20, 7.692308, 20, 2),
    ('A7', 46.153846, 20, 7.692308, 20, 2),
    ('A6', 53.846154, 20, 7.692308, 20, 2),
    ('A5', 61.538462, 20, 7.692308, 20, 2),
    ('A4', 69.230769, 20, 7.692308, 20, 2),
    ('A3', 76.923077, 20, 7.692308, 20, 2),
    ('A2', 84.615385, 20, 7.692308, 20, 2),
    ('A1', 92.307692, 20, 7.692308, 20, 2),
    ('A14', 0.0, 40, 7.692308, 20, 2),
    ('B9', 30.769231, 40, 7.692308, 20, 1),
    ('B8', 38.461538, 40, 7.692308, 20, 1),
    ('B7', 46.153846, 40, 7.692308, 20, 1),
    ('B6', 53.846154, 40, 7.692308, 20, 1),
    ('B5', 61.538462, 40, 7.692308, 20, 1),
    ('B4', 69.230769, 40, 7.692308, 20, 1),
    ('B3', 76.923077, 40, 7.692308, 20, 1),
    ('B2', 84.615385, 40, 7.692308, 20, 1),
    ('B1', 92.307692, 40, 7.692308, 20, 1),
    ('B13', 0.0, 60, 7.692308, 20, 1),
    ('B14', 0.0, 80, 7.692308, 20, 1)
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
  pl.id,
  COALESCE((
    SELECT MAX(ps2."order")
    FROM parking_spots ps2
    WHERE ps2.parking_lot_id = pl.id
  ), 0) + ROW_NUMBER() OVER (ORDER BY l.label)
FROM layout l
CROSS JOIN parking_lot pl
WHERE pl.id IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM parking_spots ps
    WHERE ps.label = l.label AND ps.parking_lot_id = pl.id
  );

CREATE OR REPLACE FUNCTION extract_label_parts(label text, OUT letter text, OUT number integer) AS $$
BEGIN
  letter := substring(label from '^[A-Z]+');
  number := (substring(label from '[0-9]+$'))::integer;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

WITH parking_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Cumberland Parking' LIMIT 1
),
ordered_spots AS (
  SELECT ps.id,
    ROW_NUMBER() OVER (
      ORDER BY
        (extract_label_parts(ps.label)).letter,
        (extract_label_parts(ps.label)).number
    ) AS new_order
  FROM parking_spots ps
  WHERE ps.parking_lot_id = (SELECT id FROM parking_lot)
)
UPDATE parking_spots ps
SET "order" = ordered_spots.new_order
FROM ordered_spots
WHERE ps.id = ordered_spots.id;

DROP FUNCTION extract_label_parts(text);

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    ('C1', 0.0::numeric, 0::numeric),
    ('C2', 12.5, 0),
    ('C3', 25.0, 0),
    ('C4', 37.5, 0),
    ('C5', 50.0, 0),
    ('C6', 62.5, 0),
    ('C7', 75.0, 0),
    ('C8', 87.5, 0),
    ('C9', 25.0, 26),
    ('C10', 37.5, 26),
    ('C11', 50.0, 26),
    ('C12', 62.5, 26),
    ('C13', 75.0, 26)
  ) AS t(label, position_x, position_y)
)
UPDATE parking_spots ps
SET
  position_x = l.position_x,
  position_y = l.position_y,
  width = 12.5,
  height = 20
FROM layout l
CROSS JOIN overflow_lot ol
WHERE ps.label = l.label
  AND ps.parking_lot_id = ol.id;
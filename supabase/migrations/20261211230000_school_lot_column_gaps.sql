-- School lot: modest gaps between spots (vertical) and between columns; same cell size L/R.

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    -- Cell 28% × 12.5% height; 0.75% vertical gap; ~3% horizontal gap between columns.
    ('C13', 39.0::numeric, 4.0::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C12', 39.0::numeric, 17.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C11', 39.0::numeric, 30.5::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C10', 39.0::numeric, 43.75::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C9', 39.0::numeric, 57.0::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C8', 39.0::numeric, 70.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C7', 39.0::numeric, 83.5::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C6', 8.0::numeric, 17.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C5', 8.0::numeric, 30.5::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C4', 8.0::numeric, 43.75::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C3', 8.0::numeric, 57.0::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C2', 8.0::numeric, 70.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C1', 8.0::numeric, 83.5::numeric, 28.0::numeric, 12.5::numeric, 1)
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
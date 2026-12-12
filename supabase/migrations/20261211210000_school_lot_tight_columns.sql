-- School lot: larger spots; each column stacks flush (no vertical gap).

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    -- Left: C6 (top) → C1 (bottom), 6 × 11% height, stacked
    ('C6', 10.0::numeric, 22.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C5', 10.0::numeric, 33.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C4', 10.0::numeric, 44.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C3', 10.0::numeric, 55.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C2', 10.0::numeric, 66.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C1', 10.0::numeric, 77.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    -- Right: C13 (top) → C7 (bottom), 7 × 11% height, stacked
    ('C13', 76.0::numeric, 15.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C12', 76.0::numeric, 26.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C11', 76.0::numeric, 37.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C10', 76.0::numeric, 48.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C9', 76.0::numeric, 59.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C8', 76.0::numeric, 70.0::numeric, 14.0::numeric, 11.0::numeric, 1),
    ('C7', 76.0::numeric, 81.0::numeric, 14.0::numeric, 11.0::numeric, 1)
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
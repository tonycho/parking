-- School lot: center the two columns horizontally (28% + 3% gap + 28% = 59% block at 20.5%).

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    ('C13', 51.5::numeric, 4.0::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C12', 51.5::numeric, 17.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C11', 51.5::numeric, 30.5::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C10', 51.5::numeric, 43.75::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C9', 51.5::numeric, 57.0::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C8', 51.5::numeric, 70.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C7', 51.5::numeric, 83.5::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C6', 20.5::numeric, 17.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C5', 20.5::numeric, 30.5::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C4', 20.5::numeric, 43.75::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C3', 20.5::numeric, 57.0::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C2', 20.5::numeric, 70.25::numeric, 28.0::numeric, 12.5::numeric, 1),
    ('C1', 20.5::numeric, 83.5::numeric, 28.0::numeric, 12.5::numeric, 1)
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
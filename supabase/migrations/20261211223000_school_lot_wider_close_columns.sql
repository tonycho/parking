-- School lot: wider columns, minimal gutter between left/right (same cell size both sides).

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
  -- 34% width; left x=6%, right x=41% (1% gutter). Height 97/7% from y=1.5%.
    ('C13', 41.0::numeric, 1.5::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C12', 41.0::numeric, 15.3571::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C11', 41.0::numeric, 29.2143::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C10', 41.0::numeric, 43.0714::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C9', 41.0::numeric, 56.9286::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C8', 41.0::numeric, 70.7857::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C7', 41.0::numeric, 84.6429::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C6', 6.0::numeric, 15.3571::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C5', 6.0::numeric, 29.2143::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C4', 6.0::numeric, 43.0714::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C3', 6.0::numeric, 56.9286::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C2', 6.0::numeric, 70.7857::numeric, 34.0::numeric, 13.8571::numeric, 1),
    ('C1', 6.0::numeric, 84.6429::numeric, 34.0::numeric, 13.8571::numeric, 1)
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
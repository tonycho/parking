-- School lot: wider cells, same size L/R; right column uses more vertical space (less top/bottom margin).

WITH overflow_lot AS (
  SELECT id FROM parking_lots WHERE name = 'Overflow Parking' LIMIT 1
),
layout AS (
  SELECT * FROM (VALUES
    -- Shared cell size: 18% × (93/7)% height. Right: 3%–96% (7 stacked). Left: bottom-aligned with C7.
    ('C13', 75.0::numeric, 3.0::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C12', 75.0::numeric, 16.2857::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C11', 75.0::numeric, 29.5714::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C10', 75.0::numeric, 42.8571::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C9', 75.0::numeric, 56.1429::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C8', 75.0::numeric, 69.4286::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C7', 75.0::numeric, 82.7143::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C6', 7.0::numeric, 16.2857::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C5', 7.0::numeric, 29.5714::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C4', 7.0::numeric, 42.8571::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C3', 7.0::numeric, 56.1429::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C2', 7.0::numeric, 69.4286::numeric, 18.0::numeric, 13.2857::numeric, 1),
    ('C1', 7.0::numeric, 82.7143::numeric, 18.0::numeric, 13.2857::numeric, 1)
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
CREATE TABLE stations (
  complex_id INTEGER PRIMARY KEY,
  lines      TEXT NOT NULL CHECK (json_type(lines) = 'array'), -- ["N","W"]
  latitude   REAL NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude  REAL NOT NULL CHECK (longitude BETWEEN -180 AND 180)
);

CREATE TABLE alerts (
  alert_id       INTEGER PRIMARY KEY,
  event_id       INTEGER NOT NULL,
  update_number  INTEGER NOT NULL,
  timestamp      TEXT NOT NULL, -- New York local time, 'YYYY-MM-DD HH:MM:SS'
  affected_lines TEXT NOT NULL CHECK (json_type(affected_lines) = 'array'),
  status_label   TEXT NOT NULL,
  description    TEXT NOT NULL
);

CREATE INDEX idx_alerts_timestamp ON alerts (timestamp);

-- One row per station per day rather than per hour, so that loading a day reads
-- hundreds of rows instead of ten thousand.
CREATE TABLE daily_ridership (
  date       TEXT NOT NULL, -- New York local date, 'YYYY-MM-DD'
  complex_id INTEGER NOT NULL REFERENCES stations (complex_id),
  hourly     TEXT NOT NULL CHECK (json_array_length(hourly) = 24), -- entries by hour, null where MTA has no record
  PRIMARY KEY (date, complex_id)
) WITHOUT ROWID;

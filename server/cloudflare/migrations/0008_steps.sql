-- How often a day KC was opened, something was asked, Plans was looked at and somebody went to pay. A number for each day, never who.
CREATE TABLE IF NOT EXISTS steps (day TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what));

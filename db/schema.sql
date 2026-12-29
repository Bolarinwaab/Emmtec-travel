PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS enquiries (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('study','flight','hotel','visa','general')),
  destination TEXT,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_progress','awaiting_customer','resolved','closed')),
  source_page TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_category ON enquiries(category);

CREATE TABLE IF NOT EXISTS booking_records (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  booking_type TEXT NOT NULL CHECK (booking_type IN ('flight','hotel','other')),
  provider_name TEXT,
  provider_reference TEXT,
  currency TEXT NOT NULL DEFAULT 'NGN',
  supplier_amount_minor INTEGER,
  emmtec_fee_minor INTEGER,
  payment_amount_minor INTEGER,
  payment_status TEXT NOT NULL DEFAULT 'not_applicable'
    CHECK (payment_status IN ('not_applicable','pending','authorised','paid','failed','refunded','partially_refunded')),
  booking_status TEXT NOT NULL DEFAULT 'enquiry'
    CHECK (booking_status IN ('enquiry','pending_provider','confirmed','ticketed','cancelled','failed','refund_pending','refunded')),
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON booking_records(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON booking_records(booking_status, payment_status);

CREATE TABLE IF NOT EXISTS payment_events (
  id TEXT PRIMARY KEY,
  booking_id TEXT,
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  processed_at TEXT,
  processing_status TEXT NOT NULL DEFAULT 'received'
    CHECK (processing_status IN ('received','processed','ignored','failed')),
  FOREIGN KEY (booking_id) REFERENCES booking_records(id)
);

CREATE INDEX IF NOT EXISTS idx_payment_events_booking ON payment_events(booking_id);

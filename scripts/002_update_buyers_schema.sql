-- Drop existing tables to recreate with correct schema
DROP TABLE IF EXISTS buyer_history CASCADE;
DROP TABLE IF EXISTS buyers CASCADE;

-- Create buyers table with exact specification
CREATE TABLE IF NOT EXISTS buyers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "fullName" TEXT NOT NULL CHECK (length("fullName") >= 2 AND length("fullName") <= 80),
  email TEXT CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  phone TEXT NOT NULL CHECK (length(phone) >= 10 AND length(phone) <= 15),
  city TEXT NOT NULL CHECK (city IN ('Chandigarh', 'Mohali', 'Zirakpur', 'Panchkula', 'Other')),
  "propertyType" TEXT NOT NULL CHECK ("propertyType" IN ('Apartment', 'Villa', 'Plot', 'Office', 'Retail')),
  bhk TEXT CHECK (bhk IN ('1', '2', '3', '4', 'Studio')),
  purpose TEXT NOT NULL CHECK (purpose IN ('Buy', 'Rent')),
  "budgetMin" INTEGER CHECK ("budgetMin" > 0),
  "budgetMax" INTEGER CHECK ("budgetMax" > 0 AND ("budgetMin" IS NULL OR "budgetMax" >= "budgetMin")),
  timeline TEXT NOT NULL CHECK (timeline IN ('0-3m', '3-6m', '>6m', 'Exploring')),
  source TEXT NOT NULL CHECK (source IN ('Website', 'Referral', 'Walk-in', 'Call', 'Other')),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Qualified', 'Contacted', 'Visited', 'Negotiation', 'Converted', 'Dropped')),
  notes TEXT CHECK (length(notes) <= 1000),
  tags TEXT[],
  "ownerId" UUID NOT NULL REFERENCES auth.users(id),
  "updatedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create buyer_history table with exact specification
CREATE TABLE IF NOT EXISTS buyer_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "buyerId" UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
  "changedBy" UUID NOT NULL REFERENCES auth.users(id),
  "changedAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  diff JSONB NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_buyers_email ON buyers(email);
CREATE INDEX IF NOT EXISTS idx_buyers_status ON buyers(status);
CREATE INDEX IF NOT EXISTS idx_buyers_owner ON buyers("ownerId");
CREATE INDEX IF NOT EXISTS idx_buyers_city ON buyers(city);
CREATE INDEX IF NOT EXISTS idx_buyers_purpose ON buyers(purpose);
CREATE INDEX IF NOT EXISTS idx_buyers_updated_at ON buyers("updatedAt");
CREATE INDEX IF NOT EXISTS idx_buyer_history_buyer_id ON buyer_history("buyerId");
CREATE INDEX IF NOT EXISTS idx_buyer_history_changed_at ON buyer_history("changedAt");

-- Enable Row Level Security
ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for buyers table
CREATE POLICY "buyers_select_all" ON buyers FOR SELECT USING (true);
CREATE POLICY "buyers_insert_own" ON buyers FOR INSERT WITH CHECK (auth.uid() = "ownerId");
CREATE POLICY "buyers_update_own" ON buyers FOR UPDATE USING (auth.uid() = "ownerId");
CREATE POLICY "buyers_delete_own" ON buyers FOR DELETE USING (auth.uid() = "ownerId");

-- RLS Policies for buyer_history table
CREATE POLICY "buyer_history_select_all" ON buyer_history FOR SELECT USING (true);
CREATE POLICY "buyer_history_insert_own" ON buyer_history FOR INSERT WITH CHECK (auth.uid() = "changedBy");

-- Function to automatically update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updatedAt
CREATE TRIGGER update_buyers_updated_at 
    BEFORE UPDATE ON buyers 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Function to log changes to buyer_history with diff JSON
CREATE OR REPLACE FUNCTION log_buyer_changes()
RETURNS TRIGGER AS $$
DECLARE
    changes JSONB := '{}';
BEGIN
    -- Build diff JSON for changed fields
    IF OLD."fullName" IS DISTINCT FROM NEW."fullName" THEN
        changes := changes || jsonb_build_object('fullName', jsonb_build_object('old', OLD."fullName", 'new', NEW."fullName"));
    END IF;
    
    IF OLD.email IS DISTINCT FROM NEW.email THEN
        changes := changes || jsonb_build_object('email', jsonb_build_object('old', OLD.email, 'new', NEW.email));
    END IF;
    
    IF OLD.phone IS DISTINCT FROM NEW.phone THEN
        changes := changes || jsonb_build_object('phone', jsonb_build_object('old', OLD.phone, 'new', NEW.phone));
    END IF;
    
    IF OLD.city IS DISTINCT FROM NEW.city THEN
        changes := changes || jsonb_build_object('city', jsonb_build_object('old', OLD.city, 'new', NEW.city));
    END IF;
    
    IF OLD."propertyType" IS DISTINCT FROM NEW."propertyType" THEN
        changes := changes || jsonb_build_object('propertyType', jsonb_build_object('old', OLD."propertyType", 'new', NEW."propertyType"));
    END IF;
    
    IF OLD.bhk IS DISTINCT FROM NEW.bhk THEN
        changes := changes || jsonb_build_object('bhk', jsonb_build_object('old', OLD.bhk, 'new', NEW.bhk));
    END IF;
    
    IF OLD.purpose IS DISTINCT FROM NEW.purpose THEN
        changes := changes || jsonb_build_object('purpose', jsonb_build_object('old', OLD.purpose, 'new', NEW.purpose));
    END IF;
    
    IF OLD."budgetMin" IS DISTINCT FROM NEW."budgetMin" THEN
        changes := changes || jsonb_build_object('budgetMin', jsonb_build_object('old', OLD."budgetMin", 'new', NEW."budgetMin"));
    END IF;
    
    IF OLD."budgetMax" IS DISTINCT FROM NEW."budgetMax" THEN
        changes := changes || jsonb_build_object('budgetMax', jsonb_build_object('old', OLD."budgetMax", 'new', NEW."budgetMax"));
    END IF;
    
    IF OLD.timeline IS DISTINCT FROM NEW.timeline THEN
        changes := changes || jsonb_build_object('timeline', jsonb_build_object('old', OLD.timeline, 'new', NEW.timeline));
    END IF;
    
    IF OLD.source IS DISTINCT FROM NEW.source THEN
        changes := changes || jsonb_build_object('source', jsonb_build_object('old', OLD.source, 'new', NEW.source));
    END IF;
    
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        changes := changes || jsonb_build_object('status', jsonb_build_object('old', OLD.status, 'new', NEW.status));
    END IF;
    
    IF OLD.notes IS DISTINCT FROM NEW.notes THEN
        changes := changes || jsonb_build_object('notes', jsonb_build_object('old', OLD.notes, 'new', NEW.notes));
    END IF;
    
    IF OLD.tags IS DISTINCT FROM NEW.tags THEN
        changes := changes || jsonb_build_object('tags', jsonb_build_object('old', OLD.tags, 'new', NEW.tags));
    END IF;
    
    -- Only insert if there are actual changes
    IF changes != '{}' THEN
        INSERT INTO buyer_history ("buyerId", "changedBy", diff)
        VALUES (NEW.id, auth.uid(), changes);
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to log changes
CREATE TRIGGER log_buyer_changes_trigger
    AFTER UPDATE ON buyers
    FOR EACH ROW
    EXECUTE FUNCTION log_buyer_changes();

-- Create buyers table for lead management
CREATE TABLE IF NOT EXISTS buyers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  budget_min INTEGER,
  budget_max INTEGER,
  preferred_locations TEXT[],
  property_type TEXT CHECK (property_type IN ('house', 'condo', 'townhouse', 'apartment', 'other')),
  bedrooms INTEGER,
  bathrooms DECIMAL(2,1),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'showing', 'offer', 'closed', 'lost')),
  source TEXT CHECK (source IN ('website', 'referral', 'social_media', 'advertisement', 'walk_in', 'other')),
  notes TEXT,
  assigned_agent_id UUID REFERENCES auth.users(id),
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create buyer_history table for tracking changes
CREATE TABLE IF NOT EXISTS buyer_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES buyers(id) ON DELETE CASCADE,
  field_name TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  changed_by UUID NOT NULL REFERENCES auth.users(id),
  changed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_buyers_email ON buyers(email);
CREATE INDEX IF NOT EXISTS idx_buyers_status ON buyers(status);
CREATE INDEX IF NOT EXISTS idx_buyers_assigned_agent ON buyers(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_buyers_created_by ON buyers(created_by);
CREATE INDEX IF NOT EXISTS idx_buyers_created_at ON buyers(created_at);
CREATE INDEX IF NOT EXISTS idx_buyer_history_buyer_id ON buyer_history(buyer_id);
CREATE INDEX IF NOT EXISTS idx_buyer_history_changed_at ON buyer_history(changed_at);

-- Enable Row Level Security
ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies for buyers table
-- Users can view all buyers but only edit their own
CREATE POLICY "buyers_select_all" ON buyers FOR SELECT USING (true);
CREATE POLICY "buyers_insert_own" ON buyers FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "buyers_update_own" ON buyers FOR UPDATE USING (auth.uid() = created_by OR auth.uid() = assigned_agent_id);
CREATE POLICY "buyers_delete_own" ON buyers FOR DELETE USING (auth.uid() = created_by);

-- RLS Policies for buyer_history table
-- Users can view all history but only insert their own changes
CREATE POLICY "buyer_history_select_all" ON buyer_history FOR SELECT USING (true);
CREATE POLICY "buyer_history_insert_own" ON buyer_history FOR INSERT WITH CHECK (auth.uid() = changed_by);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_buyers_updated_at 
    BEFORE UPDATE ON buyers 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Function to log changes to buyer_history
CREATE OR REPLACE FUNCTION log_buyer_changes()
RETURNS TRIGGER AS $$
DECLARE
    field_name TEXT;
    old_val TEXT;
    new_val TEXT;
BEGIN
    -- Log changes for each field
    IF OLD.first_name IS DISTINCT FROM NEW.first_name THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'first_name', OLD.first_name, NEW.first_name, auth.uid());
    END IF;
    
    IF OLD.last_name IS DISTINCT FROM NEW.last_name THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'last_name', OLD.last_name, NEW.last_name, auth.uid());
    END IF;
    
    IF OLD.email IS DISTINCT FROM NEW.email THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'email', OLD.email, NEW.email, auth.uid());
    END IF;
    
    IF OLD.phone IS DISTINCT FROM NEW.phone THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'phone', OLD.phone, NEW.phone, auth.uid());
    END IF;
    
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'status', OLD.status, NEW.status, auth.uid());
    END IF;
    
    IF OLD.budget_min IS DISTINCT FROM NEW.budget_min THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'budget_min', OLD.budget_min::TEXT, NEW.budget_min::TEXT, auth.uid());
    END IF;
    
    IF OLD.budget_max IS DISTINCT FROM NEW.budget_max THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'budget_max', OLD.budget_max::TEXT, NEW.budget_max::TEXT, auth.uid());
    END IF;
    
    IF OLD.assigned_agent_id IS DISTINCT FROM NEW.assigned_agent_id THEN
        INSERT INTO buyer_history (buyer_id, field_name, old_value, new_value, changed_by)
        VALUES (NEW.id, 'assigned_agent_id', OLD.assigned_agent_id::TEXT, NEW.assigned_agent_id::TEXT, auth.uid());
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to log changes
CREATE TRIGGER log_buyer_changes_trigger
    AFTER UPDATE ON buyers
    FOR EACH ROW
    EXECUTE FUNCTION log_buyer_changes();

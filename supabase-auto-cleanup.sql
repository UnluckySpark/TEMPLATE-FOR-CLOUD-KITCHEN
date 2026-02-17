-- ============================================
-- Supabase Auto-Cleanup Script
-- Automatically deletes orders older than 7 days
-- ============================================
--
-- INSTRUCTIONS:
-- 1. Go to your Supabase Dashboard: https://supabase.com/dashboard
-- 2. Select your project: psavrmfknrgfntxeschv
-- 3. Go to SQL Editor (left sidebar)
-- 4. Click "New Query"
-- 5. Paste this entire script
-- 6. Click "Run" button
--
-- This will:
-- - Enable the pg_cron extension
-- - Create a function to delete old orders
-- - Schedule it to run daily at 2 AM UTC
-- ============================================

-- Step 1: Enable pg_cron extension (if not already enabled)
-- This is available on Supabase free tier
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Step 2: Create a function to delete orders older than 7 days
CREATE OR REPLACE FUNCTION delete_old_orders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM orders
  WHERE created_at < NOW() - INTERVAL '7 days';

  -- Log the cleanup (optional)
  RAISE NOTICE 'Deleted orders older than 7 days at %', NOW();
END;
$$;

-- Step 3: Schedule the function to run daily at 2 AM UTC
-- cron syntax: minute hour day month weekday
-- '0 2 * * *' = Every day at 2:00 AM UTC
SELECT cron.schedule(
  'delete-old-orders-daily',  -- Job name
  '0 2 * * *',                -- Cron schedule (2 AM daily)
  'SELECT delete_old_orders();' -- SQL to execute
);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check if the cron job is scheduled
SELECT * FROM cron.job;

-- Check recent cron job runs
SELECT * FROM cron.job_run_details
ORDER BY start_time DESC
LIMIT 10;

-- ============================================
-- MANUAL CLEANUP (Run this if you want to test)
-- ============================================

-- Manually delete old orders (for testing)
-- SELECT delete_old_orders();

-- Check how many orders would be deleted
-- SELECT COUNT(*)
-- FROM orders
-- WHERE created_at < NOW() - INTERVAL '7 days';

-- ============================================
-- TO DISABLE AUTO-CLEANUP
-- ============================================

-- If you want to stop the automatic cleanup:
-- SELECT cron.unschedule('delete-old-orders-daily');

-- ============================================
-- TO CHANGE THE RETENTION PERIOD
-- ============================================

-- If you want to keep orders for a different duration (e.g., 30 days):
-- 1. Drop the existing function:
-- DROP FUNCTION delete_old_orders();
--
-- 2. Recreate with new interval:
-- CREATE OR REPLACE FUNCTION delete_old_orders()
-- RETURNS void
-- LANGUAGE plpgsql
-- SECURITY DEFINER
-- AS $$
-- BEGIN
--   DELETE FROM orders
--   WHERE created_at < NOW() - INTERVAL '30 days';  -- Changed to 30 days
--   RAISE NOTICE 'Deleted orders older than 30 days at %', NOW();
-- END;
-- $$;
--
-- 3. The cron job will automatically use the updated function

-- ============================================
-- NOTES
-- ============================================
--
-- - pg_cron runs in UTC timezone
-- - The job runs daily at 2 AM UTC (7:30 AM IST)
-- - Deleted orders cannot be recovered - they are permanently removed
-- - If you want to keep order history, consider archiving instead of deleting
--
-- For archiving approach, create an 'archived_orders' table and
-- modify the function to move records instead of deleting them.
-- ============================================

# Supabase Auto-Cleanup Guide
**Automatically delete orders older than 7 days using pg_cron**

This guide shows you how to set up automatic cleanup of old order data from your Supabase database using pg_cron (PostgreSQL cron extension).

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Go to Supabase SQL Editor
1. Visit [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project: `psavrmfknrgfntxeschv`
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**

### Step 2: Run the Auto-Cleanup Script
1. Open the file: `supabase-auto-cleanup.sql` (in your project root)
2. Copy the entire contents
3. Paste into the SQL Editor
4. Click **Run** button (or press `Ctrl+Enter`)

### Step 3: Verify It's Working
Run this query to check the scheduled job:
```sql
SELECT * FROM cron.job;
```

You should see a job named `delete-old-orders-daily` with schedule `0 2 * * *`.

✅ **Done!** Your orders will be automatically deleted after 7 days.

---

## 📊 How It Works

- **Runs daily at 2:00 AM UTC** (7:30 AM IST in winter, 7:00 AM IST in summer)
- Deletes all orders where `created_at < NOW() - INTERVAL '7 days'`
- Completely automatic - no maintenance required
- 100% free - included in Supabase free tier

---

## 🔍 Verification & Testing

### Check Scheduled Jobs
```sql
SELECT * FROM cron.job;
```

Expected output:
| jobid | schedule  | command                      | jobname                |
|-------|-----------|------------------------------|------------------------|
| 1     | 0 2 * * * | SELECT delete_old_orders();  | delete-old-orders-daily|

### Check Recent Job Runs
```sql
SELECT * FROM cron.job_run_details
ORDER BY start_time DESC
LIMIT 10;
```

This shows the execution history, including any errors.

### Test Manual Deletion (Safe)
See how many orders would be deleted:
```sql
SELECT COUNT(*) AS orders_to_delete
FROM orders
WHERE created_at < NOW() - INTERVAL '7 days';
```

View orders that will be deleted:
```sql
SELECT order_id, customer_name, created_at, status
FROM orders
WHERE created_at < NOW() - INTERVAL '7 days'
ORDER BY created_at DESC;
```

### Manually Trigger Cleanup (For Testing)
```sql
SELECT delete_old_orders();
```

This will immediately delete old orders without waiting for the scheduled time.

---

## ⚙️ Configuration

### Change Retention Period

If you want to keep orders for **30 days** instead of 7:

```sql
-- Drop existing function
DROP FUNCTION delete_old_orders();

-- Recreate with new interval
CREATE OR REPLACE FUNCTION delete_old_orders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM orders
  WHERE created_at < NOW() - INTERVAL '30 days';  -- Changed to 30 days
  RAISE NOTICE 'Deleted orders older than 30 days at %', NOW();
END;
$$;
```

The cron job will automatically use the updated function.

### Change Schedule Time

If you want to run cleanup at **midnight** instead of 2 AM:

```sql
-- First, unschedule the existing job
SELECT cron.unschedule('delete-old-orders-daily');

-- Schedule with new time (0 0 * * * = midnight UTC)
SELECT cron.schedule(
  'delete-old-orders-daily',
  '0 0 * * *',  -- Midnight instead of 2 AM
  'SELECT delete_old_orders();'
);
```

### Disable Auto-Cleanup

If you want to stop automatic cleanup:

```sql
SELECT cron.unschedule('delete-old-orders-daily');
```

To re-enable later, just run the schedule command again from the setup script.

---

## 📈 Monitoring

### View All Scheduled Jobs
```sql
SELECT
  jobid,
  jobname,
  schedule,
  command,
  nodename,
  nodeport,
  database,
  username,
  active
FROM cron.job;
```

### View Execution History
```sql
SELECT
  job_id,
  run_id,
  status,
  return_message,
  start_time,
  end_time
FROM cron.job_run_details
WHERE job_id = (SELECT jobid FROM cron.job WHERE jobname = 'delete-old-orders-daily')
ORDER BY start_time DESC
LIMIT 20;
```

### Check for Errors
```sql
SELECT
  start_time,
  status,
  return_message
FROM cron.job_run_details
WHERE status = 'failed'
ORDER BY start_time DESC;
```

---

## 🔐 Security & Best Practices

### Backup Before Cleanup
⚠️ **Important:** Deleted orders **cannot be recovered**!

If you want to keep order history, consider **archiving** instead of deleting:

```sql
-- Step 1: Create archive table (one-time setup)
CREATE TABLE archived_orders AS
SELECT * FROM orders WHERE false;

-- Step 2: Update cleanup function to archive instead of delete
DROP FUNCTION delete_old_orders();

CREATE OR REPLACE FUNCTION delete_old_orders()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Move old orders to archive
  INSERT INTO archived_orders
  SELECT * FROM orders
  WHERE created_at < NOW() - INTERVAL '7 days';

  -- Then delete from main table
  DELETE FROM orders
  WHERE created_at < NOW() - INTERVAL '7 days';

  RAISE NOTICE 'Archived and deleted orders older than 7 days at %', NOW();
END;
$$;
```

### Database Permissions
The function runs with `SECURITY DEFINER`, which means it executes with the privileges of the user who created it (typically your admin user). This is necessary for pg_cron to delete data.

---

## 🐛 Troubleshooting

### Issue: pg_cron extension not found
**Solution:** pg_cron is available on all Supabase plans including free tier. If you get an error:
```sql
CREATE EXTENSION IF NOT EXISTS pg_cron;
```

If this fails, contact Supabase support - it should be available by default.

### Issue: Job not running
**Possible causes:**
1. Job schedule syntax error
2. Function has errors
3. Database connection issues

**Debug steps:**
```sql
-- 1. Check if job exists
SELECT * FROM cron.job WHERE jobname = 'delete-old-orders-daily';

-- 2. Check for failed runs
SELECT * FROM cron.job_run_details
WHERE status = 'failed'
ORDER BY start_time DESC;

-- 3. Test function manually
SELECT delete_old_orders();
```

### Issue: Orders not being deleted
**Solution:** Check the retention logic:
```sql
-- This query shows what would be deleted
SELECT
  order_id,
  created_at,
  NOW() - created_at AS age,
  NOW() - INTERVAL '7 days' AS cutoff,
  (created_at < NOW() - INTERVAL '7 days') AS will_be_deleted
FROM orders
ORDER BY created_at DESC;
```

If `will_be_deleted` is `false` for old orders, the function logic may need adjustment.

### Issue: Function returns error
**Solution:** Check function definition:
```sql
-- View function definition
SELECT pg_get_functiondef('delete_old_orders'::regproc);

-- Drop and recreate if needed
DROP FUNCTION IF EXISTS delete_old_orders();
-- Then run the CREATE FUNCTION statement again
```

---

## 📝 Cron Schedule Reference

The schedule uses standard cron syntax: `minute hour day month weekday`

Common schedules:
- `0 2 * * *` - Daily at 2:00 AM
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 0` - Weekly on Sunday at midnight
- `0 0 1 * *` - Monthly on the 1st at midnight
- `*/30 * * * *` - Every 30 minutes

**Time zone:** All times are in **UTC**.
- 2 AM UTC = 7:30 AM IST (in winter)
- 2 AM UTC = 7:00 AM IST (in summer with DST)

---

## ✅ Setup Checklist

- [ ] Opened Supabase SQL Editor
- [ ] Ran `supabase-auto-cleanup.sql` script
- [ ] Verified job is scheduled (`SELECT * FROM cron.job;`)
- [ ] Tested manual cleanup (`SELECT delete_old_orders();`)
- [ ] Checked job run history (`SELECT * FROM cron.job_run_details;`)
- [ ] Configured retention period (default: 7 days)
- [ ] Set up archiving (optional, if you want to keep history)

---

## 🎯 Summary

**What you did:**
1. Enabled pg_cron extension in Supabase
2. Created `delete_old_orders()` function
3. Scheduled it to run daily at 2 AM UTC

**What happens now:**
- Every day at 2 AM UTC, old orders (7+ days) are automatically deleted
- No manual intervention needed
- 100% free and automatic

**To verify it's working:**
```sql
-- Run this tomorrow after 2 AM UTC
SELECT * FROM cron.job_run_details ORDER BY start_time DESC LIMIT 1;
```

You should see a successful run!

---

## 🆘 Need Help?

If you run into issues:
1. Check the [Troubleshooting](#troubleshooting) section above
2. View Supabase logs in Dashboard → Database → Logs
3. Contact Supabase support if pg_cron issues persist

---

## 🔗 Additional Resources

- [Supabase pg_cron Documentation](https://supabase.com/docs/guides/database/extensions/pg_cron)
- [PostgreSQL pg_cron Extension](https://github.com/citusdata/pg_cron)
- [Cron Syntax Reference](https://crontab.guru/)

---

**Last updated:** January 2025

-- Function to approve payment and activate package
CREATE OR REPLACE FUNCTION approve_payment(
  p_payment_id UUID,
  p_verified_by UUID
) RETURNS JSONB AS $$
DECLARE
  v_payment RECORD;
  v_student_package RECORD;
  v_result JSONB;
BEGIN
  -- Get payment details
  SELECT * INTO v_payment FROM payments WHERE id = p_payment_id;
  
  IF v_payment IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Payment not found');
  END IF;
  
  IF v_payment.status != 'pending' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Payment already processed');
  END IF;
  
  -- Update payment status
  UPDATE payments 
  SET status = 'approved', 
      verified_by = p_verified_by, 
      verified_at = NOW(),
      updated_by = p_verified_by,
      updated_at = NOW()
  WHERE id = p_payment_id;
  
  -- Get and update student package
  SELECT * INTO v_student_package FROM student_packages WHERE id = v_payment.student_package_id;
  
  UPDATE student_packages
  SET is_active = true,
      expires_at = NOW() + (SELECT valid_days FROM packages WHERE id = v_student_package.package_id) * interval '1 day',
      updated_at = NOW()
  WHERE id = v_payment.student_package_id;
  
  -- Create transaction record
  INSERT INTO transactions (type, reference_type, reference_id, user_id, amount, description)
  VALUES ('payment', 'payment', p_payment_id, v_payment.parent_id, v_payment.amount, 'Payment approved for package');
  
  -- Create notification for parent
  INSERT INTO notifications (user_id, type, title, message, data)
  SELECT 
    v_payment.parent_id,
    'payment_approved',
    'Pembayaran Disetujui',
    'Pembayaran Anda untuk paket telah disetujui. Sesi pelajaran siap digunakan.',
    jsonb_build_object('payment_id', p_payment_id, 'amount', v_payment.amount);
  
  -- Create audit log
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (p_verified_by, 'payment_approved', 'payment', p_payment_id, 
          jsonb_build_object('status', 'approved', 'amount', v_payment.amount));
  
  RETURN jsonb_build_object('success', true, 'payment_id', p_payment_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to reject payment
CREATE OR REPLACE FUNCTION reject_payment(
  p_payment_id UUID,
  p_rejected_by UUID,
  p_reason TEXT
) RETURNS JSONB AS $$
DECLARE
  v_payment RECORD;
BEGIN
  SELECT * INTO v_payment FROM payments WHERE id = p_payment_id;
  
  IF v_payment IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Payment not found');
  END IF;
  
  UPDATE payments 
  SET status = 'rejected', 
      rejection_reason = p_reason,
      verified_by = p_rejected_by, 
      verified_at = NOW(),
      updated_by = p_rejected_by,
      updated_at = NOW()
  WHERE id = p_payment_id;
  
  -- Deactivate student package
  UPDATE student_packages
  SET is_active = false, updated_at = NOW()
  WHERE id = v_payment.student_package_id;
  
  -- Create notification for parent
  INSERT INTO notifications (user_id, type, title, message, data)
  SELECT 
    v_payment.parent_id,
    'payment_rejected',
    'Pembayaran Ditolak',
    'Pembayaran Anda ditolak. Alasan: ' || p_reason,
    jsonb_build_object('payment_id', p_payment_id, 'reason', p_reason);
  
  -- Create audit log
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (p_rejected_by, 'payment_rejected', 'payment', p_payment_id, 
          jsonb_build_object('status', 'rejected', 'reason', p_reason));
  
  RETURN jsonb_build_object('success', true, 'payment_id', p_payment_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to complete lesson and add earnings
CREATE OR REPLACE FUNCTION complete_lesson(
  p_schedule_id UUID,
  p_completed_by UUID
) RETURNS JSONB AS $$
DECLARE
  v_schedule RECORD;
  v_tutor_earnings UUID;
  v_amount DECIMAL(12,2);
BEGIN
  SELECT s.*, t.hourly_rate, p.duration_minutes INTO v_schedule
  FROM schedules s
  JOIN tutors t ON s.tutor_id = t.id
  LEFT JOIN packages p ON s.subject_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM student_packages sp WHERE sp.student_id = s.student_id
  )
  WHERE s.id = p_schedule_id;
  
  IF v_schedule IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Schedule not found');
  END IF;
  
  -- Calculate earnings (hourly_rate for 60 minutes or proportionate)
  v_amount := v_schedule.hourly_rate;
  
  -- Update schedule status
  UPDATE schedules SET status = 'completed', updated_by = p_completed_by WHERE id = p_schedule_id;
  
  -- Update student package sessions used
  UPDATE student_packages 
  SET sessions_used = sessions_used + 1, updated_at = NOW()
  WHERE student_id = v_schedule.student_id AND is_active = true;
  
  -- Create tutor earning
  INSERT INTO tutor_earnings (tutor_id, schedule_id, amount, type, description)
  VALUES (v_schedule.tutor_id, p_schedule_id, v_amount, 'lesson', 'Earnings for completed lesson')
  RETURNING id INTO v_tutor_earnings;
  
  -- Update tutor total sessions
  UPDATE tutors SET total_sessions = total_sessions + 1 WHERE id = v_schedule.tutor_id;
  
  RETURN jsonb_build_object('success', true, 'schedule_id', p_schedule_id, 'earning_id', v_tutor_earnings);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check schedule conflicts
CREATE OR REPLACE FUNCTION check_schedule_conflict(
  p_tutor_id UUID,
  p_date DATE,
  p_start_time TIME,
  p_end_time TIME,
  p_exclude_schedule_id UUID DEFAULT NULL
) RETURNS BOOLEAN AS $$
DECLARE
  v_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM schedules
  WHERE tutor_id = p_tutor_id
    AND scheduled_date = p_date
    AND status NOT IN ('cancelled')
    AND (p_exclude_schedule_id IS NULL OR id != p_exclude_schedule_id)
    AND (
      (start_time <= p_start_time AND end_time > p_start_time)
      OR (start_time < p_end_time AND end_time >= p_end_time)
      OR (start_time >= p_start_time AND end_time <= p_end_time)
    );
  
  RETURN v_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to release pending earnings
CREATE OR REPLACE FUNCTION release_pending_earnings()
RETURNS void AS $$
BEGIN
  -- Move earnings to available after configured days
  WITH settings AS (
    SELECT value::integer FROM system_settings WHERE key = 'earning_release_days'
  )
  UPDATE tutor_earnings
  SET status = 'available', released_at = NOW()
  WHERE status = 'pending'
    AND created_at < NOW() - (SELECT value FROM settings) * interval '1 day';
  
  -- Update tutor balances
  UPDATE tutors t
  SET pending_balance = (
    SELECT COALESCE(SUM(amount), 0) FROM tutor_earnings 
    WHERE tutor_id = t.id AND status = 'pending'
  ),
  available_balance = (
    SELECT COALESCE(SUM(amount), 0) FROM tutor_earnings 
    WHERE tutor_id = t.id AND status = 'available'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update tutor rating
CREATE OR REPLACE FUNCTION update_tutor_rating(p_tutor_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE tutors
  SET rating = (SELECT COALESCE(AVG(rating), 0) FROM reviews WHERE tutor_id = p_tutor_id),
      total_reviews = (SELECT COUNT(*) FROM reviews WHERE tutor_id = p_tutor_id)
  WHERE id = p_tutor_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call update_tutor_rating after review insert
CREATE OR REPLACE FUNCTION trigger_update_rating()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM update_tutor_rating(NEW.tutor_id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_review_insert AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION trigger_update_rating();

CREATE TRIGGER trigger_review_update AFTER UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION trigger_update_rating();
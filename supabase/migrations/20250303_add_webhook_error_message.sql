-- webhook_events 테이블에 실패 원인 저장용 컬럼 추가
ALTER TABLE webhook_events ADD COLUMN IF NOT EXISTS error_message TEXT;

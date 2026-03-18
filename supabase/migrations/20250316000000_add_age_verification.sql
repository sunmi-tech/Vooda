-- age_verification 타입 legal_documents 추가
insert into legal_documents (
  id,
  type,
  version,
  url,
  effective_at,
  required
)
values (
  gen_random_uuid(),
  'age_verification',
  '1.0',
  null,
  now(),
  true
);

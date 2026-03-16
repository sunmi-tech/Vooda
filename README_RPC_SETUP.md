# RPC 함수 설정 가이드

## 개요
사용자 회원가입 시 `users`와 `auth_accounts` 테이블을 트랜잭션으로 안전하게 생성하기 위한 PostgreSQL RPC 함수입니다.

## 설정 방법

### 1. Supabase Dashboard에서 실행

1. Supabase Dashboard (https://app.supabase.com) 접속
2. 프로젝트 선택
3. 좌측 메뉴에서 **SQL Editor** 클릭
4. `supabase/migrations/create_user_with_account.sql` 파일의 내용을 복사하여 실행

### 2. 또는 Supabase CLI 사용 (권장)

```bash
# Supabase CLI 설치 (아직 설치하지 않은 경우)
npm install -g supabase

# Supabase 로그인
supabase login

# 프로젝트 연결
supabase link --project-ref your-project-ref

# 마이그레이션 실행
supabase db push
```

### 3. 함수 확인

SQL Editor에서 다음 쿼리로 함수가 생성되었는지 확인:

```sql
SELECT 
  proname as function_name,
  pg_get_function_arguments(oid) as arguments
FROM pg_proc
WHERE proname = 'create_user_with_account';
```

## 함수 설명

### `create_user_with_account`

**파라미터:**
- `p_email` (TEXT): 사용자 이메일
- `p_name` (TEXT): 사용자 이름
- `p_avatar_url` (TEXT): 프로필 이미지 URL
- `p_provider` (TEXT): OAuth 제공자 (예: "google", "kakao")
- `p_provider_account_id` (TEXT): OAuth 제공자의 계정 ID

**반환값:**
- `user_id` (UUID): 생성된 사용자 ID
- `email` (TEXT): 사용자 이메일
- `name` (TEXT): 사용자 이름
- `avatar_url` (TEXT): 프로필 이미지 URL
- `deleted_at` (TIMESTAMPTZ): 탈퇴 일시 (없으면 null)
- `restore_until` (TIMESTAMPTZ): 복구 가능 기한 (없으면 null)

**동작:**
1. `users` 테이블에 사용자 생성
2. 생성된 사용자 ID로 `auth_accounts` 테이블에 계정 정보 생성
3. 모든 작업이 성공하면 커밋, 실패 시 자동 롤백

**보안:**
- `SECURITY DEFINER`로 실행되어 서비스 역할 키 권한으로 동작
- 트랜잭션 보장으로 데이터 일관성 유지

## 테스트

함수가 정상 작동하는지 테스트:

```sql
-- 테스트 실행 (실제 데이터가 생성되므로 주의)
SELECT * FROM create_user_with_account(
  'test@example.com',
  'Test User',
  'https://example.com/avatar.jpg',
  'google',
  '123456789'
);
```

## 문제 해결

### 함수를 찾을 수 없다는 에러
- Supabase Dashboard의 SQL Editor에서 함수가 생성되었는지 확인
- 함수 이름이 정확한지 확인 (`create_user_with_account`)

### 권한 에러
- `SECURITY DEFINER`로 설정되어 있으므로 서비스 역할 키로 실행되어야 함
- `supabaseAdmin` 클라이언트가 서비스 역할 키를 사용하는지 확인

### 트랜잭션 에러
- PostgreSQL 함수는 자동으로 트랜잭션으로 실행됨
- 에러 발생 시 자동 롤백되므로 별도 처리 불필요

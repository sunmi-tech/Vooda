# S3 이미지 파일 정리 가이드

이미지 파일은 두 가지 방식으로 자동 정리됩니다.

## 📁 파일 구조

```
S3 버킷/
├── tmp/              # 임시 파일 (1일 후 자동 삭제)
│   └── {userId}/
└── uploads/          # 영구 파일 (스크립트로 미참조 파일 삭제)
    └── {userId}/
```

---

## 1️⃣ tmp/ 폴더 - Lifecycle Rule (자동 삭제)

### 동작 방식
- **업로드 시**: `tmp/${userId}/파일명.webp` 경로에 저장
- **저장 시**: `uploads/` 폴더로 이동 (코드에서 자동 처리)
- **미저장 시**: 1일 후 AWS Lifecycle Rule로 자동 삭제

### AWS 콘솔 설정 필요

1. **AWS S3 콘솔 접속**
   - https://console.aws.amazon.com/s3
   - `vooda-assets` 버킷 선택

2. **Management 탭 → Lifecycle rules**
   - "Create lifecycle rule" 클릭

3. **Rule 설정**
   - **Rule name**: `delete-temp-files`
   - **Rule scope**: 
     - "Limit the scope of this rule using one or more filters" 선택
     - **Prefix**: `tmp/`
   - **Lifecycle rule actions**:
     - ✅ "Expire current versions of objects" 체크
     - **Days after object creation**: `1`
   - **Expired object delete markers**: 선택 안 함

### 효과
- 업로드 후 저장하지 않은 임시 파일이 1일 후 자동 삭제
- 저장 비용 절감

---

## 2️⃣ uploads/ 폴더 - 삭제 방법 (2가지 옵션)

### 옵션 A: Lifecycle Rule (90일 후 자동 삭제) ⚠️

**동작 방식**:
- **업로드 시**: `uploads/${userId}/파일명.webp` 경로에 저장
- **삭제 시**: 90일 후 AWS Lifecycle Rule로 자동 삭제
- ⚠️ **주의**: DB 참조 여부 확인 없이 90일 후 무조건 삭제됩니다

**AWS 콘솔 설정**:

1. **AWS S3 콘솔 접속**
   - https://console.aws.amazon.com/s3
   - `vooda-assets` 버킷 선택

2. **Management 탭 → Lifecycle rules**
   - "Create lifecycle rule" 클릭

3. **Rule 설정**
   - **Rule name**: `delete-uploads-files`
   - **Rule scope**: 
     - "Limit the scope of this rule using one or more filters" 선택
     - **Prefix**: `uploads/`
   - **Lifecycle rule actions**:
     - ✅ "Expire current versions of objects" 체크
     - **Days after object creation**: `90` (30~90일 사이로 조정 가능)
   - **Expired object delete markers**: 선택 안 함

**효과**:
- 90일 후 자동 삭제로 저장 비용 절감
- ⚠️ DB에서 참조 중인 파일도 삭제될 수 있음

---

### 옵션 B: 스크립트 (DB 참조 확인 후 삭제) ✅ 권장

**동작 방식**:
- **업로드 시**: `uploads/${userId}/파일명.webp` 경로에 저장
- **정리 시**: 스크립트가 DB에서 참조 여부 확인 후 미참조 파일만 삭제

### 스크립트 실행

#### 1. DRY-RUN (삭제 안 함, 확인만)
```bash
npx tsx scripts/cleanup-unused-images.ts
```

#### 2. 실제 삭제 실행
```bash
npx tsx scripts/cleanup-unused-images.ts --apply
```

### 스크립트 동작 과정

1. **DB에서 참조 중인 이미지 URL 추출**
   - `pages.profile_image_url` (프로필 이미지)
   - `blocks.data` (모든 블록의 이미지 URL)

2. **S3의 `uploads/` 폴더 파일 목록 가져오기**

3. **삭제 후보 계산**
   - DB에 없는 파일
   - 최근 7일 이내 업로드 파일 제외 (보호 기간)

4. **삭제 실행** (--apply 옵션 시)

### 환경 변수

`.env.local`에 다음 변수가 필요합니다:
```env
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET_NAME=vooda-assets
CLEANUP_KEEP_DAYS=7  # 최근 N일 이내 파일 보호 (기본값: 7)
```

### 자동화 (선택사항)

#### Lambda 함수로 자동화
- 주기적으로 실행 (예: 매주 1회)
- EventBridge (CloudWatch Events)로 스케줄링

#### GitHub Actions로 자동화
```yaml
# .github/workflows/cleanup-images.yml
name: Cleanup Unused Images
on:
  schedule:
    - cron: '0 2 * * 0'  # 매주 일요일 오전 2시
jobs:
  cleanup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - run: pnpm install
      - run: npx tsx scripts/cleanup-unused-images.ts --apply
        env:
          AWS_ACCESS_KEY_ID: ${{ secrets.AWS_ACCESS_KEY_ID }}
          AWS_SECRET_ACCESS_KEY: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          AWS_S3_BUCKET_NAME: ${{ secrets.AWS_S3_BUCKET_NAME }}
```

---

## 📊 정리 요약

| 폴더 | 삭제 방식 | 삭제 조건 | 설정 위치 |
|------|----------|----------|----------|
| `tmp/` | Lifecycle Rule | 1일 후 자동 | AWS 콘솔 |
| `uploads/` | **옵션 A**: Lifecycle Rule | 90일 후 자동 | AWS 콘솔 |
| `uploads/` | **옵션 B**: 스크립트 | DB 미참조 + 7일 경과 | 코드 실행 |

**권장**: `uploads/` 폴더는 **옵션 B (스크립트)** 사용 권장 (DB 참조 확인으로 안전)

---

## ⚠️ 주의사항

1. **tmp/ 폴더**
   - Lifecycle Rule 설정이 필요합니다
   - 설정하지 않으면 자동 삭제되지 않습니다

2. **uploads/ 폴더**
   - **옵션 A (Lifecycle Rule)**: DB 참조 여부 확인 없이 90일 후 무조건 삭제됩니다
   - **옵션 B (스크립트)**: DB 참조 여부를 확인하므로 안전합니다
   - 스크립트 사용 시 최근 7일 이내 파일은 보호됩니다
   - 스크립트는 DRY-RUN 모드로 먼저 확인 후 실행하세요

3. **복구 불가**
   - 삭제된 파일은 복구할 수 없습니다
   - 중요한 파일은 백업을 권장합니다

---

## 🔍 모니터링

### CloudWatch 메트릭 (tmp/ 폴더)
- S3 콘솔 → 버킷 → Metrics 탭
- `LifecycleExpiration`: 삭제된 객체 수 확인

### 스크립트 로그
- 실행 시 콘솔에 상세 로그 출력
- DB 참조 수, S3 파일 수, 삭제 후보 수 표시

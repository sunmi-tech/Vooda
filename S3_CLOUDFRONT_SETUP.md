# S3 및 CloudFront 설정 가이드

이 프로젝트에서 이미지 업로드를 위해 AWS S3와 CloudFront를 사용합니다.

## 필요한 환경 변수

`.env.local` 파일에 다음 환경 변수들을 추가해주세요:

```env
# AWS 설정
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your-access-key-id
AWS_SECRET_ACCESS_KEY=your-secret-access-key
AWS_S3_BUCKET_NAME=your-bucket-name
AWS_CLOUDFRONT_DOMAIN=your-cloudfront-domain.cloudfront.net

# CloudFront 도메인 (클라이언트에서 사용)
NEXT_PUBLIC_CLOUDFRONT_DOMAIN=your-cloudfront-domain.cloudfront.net
```

## AWS 설정 단계

### 1. S3 버킷 생성
1. AWS 콘솔에서 S3 서비스로 이동
2. 버킷 생성
3. 버킷 정책 설정 (CloudFront OAI를 통한 접근 허용)

### 2. CloudFront 배포 생성
1. AWS 콘솔에서 CloudFront 서비스로 이동
2. 배포 생성
3. Origin으로 S3 버킷 선택
4. Origin Access Control (OAC) 또는 Origin Access Identity (OAI) 설정
5. 배포 완료 후 도메인 이름 확인

### 3. IAM 사용자 생성 및 권한 설정
1. IAM 콘솔에서 사용자 생성
2. 다음 정책을 연결:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "s3:PutObject",
           "s3:PutObjectAcl"
         ],
         "Resource": "arn:aws:s3:::your-bucket-name/*"
       }
     ]
   }
   ```
3. Access Key 생성 및 `.env.local`에 추가

## 수정된 파일 목록

### API 엔드포인트
- `src/app/api/upload/image/route.ts` - S3 업로드 API

### 유틸리티
- `src/app/(main)/links/design/libs/utils/upload.ts` - 이미지 업로드 유틸리티 함수

### 컴포넌트 (S3 업로드 적용)
- `src/app/(main)/links/design/_components/blocks/editors/ImageEditor.tsx`
- `src/app/(main)/links/design/_components/blocks/editors/LinkEditor.tsx`
- `src/app/(main)/links/design/_components/blocks/editors/EventBannerEditor.tsx`
- `src/app/(main)/links/design/_components/blocks/editors/PurchaseLinkEditor.tsx`
- `src/app/(main)/links/design/_components/blocks/profile/Profile.tsx`

### 설정 파일
- `next.config.ts` - CloudFront 도메인 추가

## 주요 변경 사항

1. **이미지 업로드 방식 변경**: FileReader를 사용한 base64 인코딩에서 S3 직접 업로드로 변경
2. **이미지 자동 최적화**: 업로드 전에 자동으로 이미지 최적화 처리
   - **포맷 변환**: JPEG/PNG → WebP 변환
   - **리사이즈**: 가로 최대 1200px로 자동 리사이즈 (비율 유지)
   - **품질 최적화**: WebP 품질 75% 설정 (70~80% 권장 범위)
   - **EXIF 제거**: 위치정보, 카메라 정보 등 메타데이터 자동 제거
   - **용량 감소**: 일반적으로 60~80% 용량 감소 효과
3. **업로드 상태 표시**: 업로드 중일 때 로딩 상태 표시
4. **에러 처리**: 업로드 실패 시 사용자에게 알림
5. **CloudFront 통합**: 업로드된 이미지는 CloudFront URL로 반환되어 CDN을 통해 제공

## 이미지 최적화 상세

### 처리 과정
1. 사용자가 이미지 파일 업로드
2. Next.js 서버에서 `sharp` 라이브러리로 이미지 처리:
   - 원본 이미지 메타데이터 확인
   - 가로 1200px 초과 시 자동 리사이즈 (비율 유지)
   - WebP 포맷으로 변환 (품질 75%)
   - EXIF 메타데이터 제거
3. 최적화된 이미지를 S3에 업로드
4. CloudFront URL 반환

### 최적화 효과
- **용량 감소**: 원본 대비 60~80% 용량 감소
- **로딩 속도**: 작은 파일 크기로 인한 빠른 로딩
- **비용 절감**: S3 저장 공간 및 전송 비용 절감
- **보안**: EXIF 메타데이터 제거로 개인정보 보호

## 사용 방법

이미지 업로드가 필요한 모든 Editor 컴포넌트에서 자동으로 S3에 업로드되고 CloudFront URL이 저장됩니다. 별도의 추가 작업은 필요하지 않습니다.

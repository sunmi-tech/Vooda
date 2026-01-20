# Links/Design 폴더 리팩토링 계획

## 현재 구조의 문제점

1. **BlockItem.tsx (1485줄)** - 모든 Editor 컴포넌트가 한 파일에 집중
2. **MobilePreview.tsx (981줄)** - 모든 블록 미리보기 로직이 한 파일에 집중
3. **공통 로직 중복** - 색상 변환 함수가 여러 곳에 반복됨
4. **기능별 분리 부족** - 관련 기능들이 분리되지 않음

## 제안하는 새로운 구조

```
_components/
├── layout/                    # 레이아웃 관련
│   ├── LinkDesignPageClient.tsx
│   └── DesignLayout.tsx       # 좌우 레이아웃 분리
│
├── profile/                   # 프로필 관련
│   ├── Profile.tsx
│   └── SNSModal.tsx
│
├── domain/                    # 도메인 관련
│   └── Domain.tsx
│
├── blocks/                    # 블록 관련 (핵심!)
│   ├── BlockItem.tsx          # 메인 블록 아이템 (간소화)
│   ├── BlockSelectModal.tsx
│   │
│   ├── editors/               # 각 블록의 편집기
│   │   ├── TextEditor.tsx
│   │   ├── ImageEditor.tsx
│   │   ├── VideoEditor.tsx
│   │   ├── RibbonBannerEditor.tsx
│   │   ├── EventBannerEditor.tsx
│   │   ├── LinkEditor.tsx
│   │   ├── PurchaseLinkEditor.tsx
│   │   ├── DividerEditor.tsx
│   │   ├── ScheduleEditor.tsx
│   │   └── index.ts           # 편리한 import를 위한 export
│   │
│   └── previews/             # 각 블록의 미리보기
│       ├── TextPreview.tsx
│       ├── ImagePreview.tsx
│       ├── VideoPreview.tsx
│       ├── RibbonBannerPreview.tsx
│       ├── EventBannerPreview.tsx
│       ├── LinkPreview.tsx
│       ├── PurchaseLinkPreview.tsx
│       ├── DividerPreview.tsx
│       ├── SchedulePreview.tsx
│       ├── SearchPreview.tsx
│       ├── IconPreview.tsx
│       └── index.ts
│
├── preview/                   # 미리보기 관련
│   ├── MobilePreview.tsx      # 메인 미리보기 (간소화)
│   └── MobileFrame.tsx        # 모바일 프레임 컴포넌트
│
└── ui/                        # 공통 UI 컴포넌트
    └── ActionButton.tsx

libs/
├── constants/                 # 기존과 동일
│   ├── block.ts
│   ├── domain.ts
│   └── profile.ts
│
├── utils/                     # 유틸리티 함수들
│   ├── blockConfig.ts         # 기존
│   ├── color.ts               # 색상 변환 유틸리티 (새로 추가)
│   ├── url.ts                 # URL 정규화 유틸리티 (새로 추가)
│   └── date.ts                # 날짜 포맷팅 유틸리티 (새로 추가)
│
└── hooks/                     # 커스텀 훅 (선택사항)
    ├── useBlockConfig.ts
    └── useColorPicker.ts

types/                         # 기존과 동일
├── block.ts
└── profile.ts
```

## 리팩토링 단계별 계획

### 1단계: 공통 유틸리티 분리
- 색상 변환 함수를 `libs/utils/color.ts`로 분리
- URL 정규화 함수를 `libs/utils/url.ts`로 분리
- 날짜 포맷팅 함수를 `libs/utils/date.ts`로 분리

### 2단계: Editor 컴포넌트 분리
- `BlockItem.tsx`에서 각 Editor를 개별 파일로 분리
- `blocks/editors/` 폴더에 배치
- 공통 로직은 유틸리티로 추출

### 3단계: Preview 컴포넌트 분리
- `MobilePreview.tsx`에서 각 BlockPreview를 개별 파일로 분리
- `blocks/previews/` 폴더에 배치
- MobileFrame 컴포넌트 분리

### 4단계: BlockItem 간소화
- Editor 컴포넌트들을 동적으로 import하여 사용
- switch 문 대신 맵핑 객체 사용

### 5단계: MobilePreview 간소화
- Preview 컴포넌트들을 동적으로 import하여 사용
- switch 문 대신 맵핑 객체 사용

## 장점

1. **가독성 향상**: 각 파일이 단일 책임을 가짐
2. **유지보수 용이**: 특정 블록 타입 수정 시 해당 파일만 수정
3. **재사용성**: Editor와 Preview를 독립적으로 사용 가능
4. **테스트 용이**: 작은 단위로 테스트 가능
5. **확장성**: 새로운 블록 타입 추가가 쉬움

## 주의사항

1. **점진적 리팩토링**: 한 번에 모든 것을 바꾸지 말고 단계적으로 진행
2. **기능 테스트**: 각 단계마다 기능이 정상 작동하는지 확인
3. **타입 안정성**: TypeScript 타입을 잘 정의하여 안정성 유지
4. **Import 경로**: 절대 경로(@/) 사용 권장

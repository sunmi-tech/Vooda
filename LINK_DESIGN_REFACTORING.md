# LinkDesignPageClient.tsx 리팩토링 계획

## 현재 문제점

1. **상태 관리와 UI 로직이 혼재**: 모든 상태와 핸들러가 한 컴포넌트에 집중
2. **레이아웃 로직이 인라인**: 왼쪽/오른쪽 영역이 JSX에 직접 정의됨
3. **재사용 불가능한 버튼들**: 플로팅 버튼과 초기화 버튼이 인라인으로 정의됨
4. **하드코딩된 값**: `linkId = "1234567890"` 같은 값이 직접 하드코딩됨
5. **책임이 과도함**: 하나의 컴포넌트가 너무 많은 일을 담당

## 리팩토링 제안

### 1. 커스텀 훅으로 상태 관리 분리
```typescript
// hooks/useLinkDesign.ts
- 모든 useState 관리
- handleDeleteBlock, handleResetAll, handleSelectBlock 로직
- 블록 추가/삭제/수정 로직
```

### 2. 레이아웃 컴포넌트 분리
```typescript
// layout/DesignLayout.tsx
- 좌우 분할 레이아웃 구조
- VerticalDivider 포함
```

### 3. 왼쪽 편집 패널 컴포넌트
```typescript
// layout/DesignEditorPanel.tsx
- Domain, Profile, BlockItem 리스트
- 플로팅 버튼 포함
```

### 4. 오른쪽 미리보기 패널 컴포넌트
```typescript
// layout/DesignPreviewPanel.tsx
- MobilePreview
- 초기화 버튼 포함
```

### 5. UI 컴포넌트 분리
```typescript
// ui/AddBlockButton.tsx - 플로팅 버튼
// ui/ResetButton.tsx - 초기화 버튼
```

## 최종 구조

```
_components/
├── layout/
│   ├── LinkDesignPageClient.tsx  (메인, 간소화)
│   ├── DesignLayout.tsx           (좌우 레이아웃)
│   ├── DesignEditorPanel.tsx      (왼쪽 편집 영역)
│   └── DesignPreviewPanel.tsx    (오른쪽 미리보기 영역)
├── ui/
│   ├── AddBlockButton.tsx
│   └── ResetButton.tsx
└── hooks/ (또는 libs/hooks/)
    └── useLinkDesign.ts
```

## 리팩토링 후 LinkDesignPageClient.tsx

```typescript
export default function LinkDesignPageClient() {
  const linkDesign = useLinkDesign();
  
  return (
    <DesignLayout>
      <DesignEditorPanel
        linkId={linkDesign.linkId}
        profile={linkDesign.profile}
        blocks={linkDesign.selectedBlocks}
        blockConfigs={linkDesign.blockConfigs}
        onProfileChange={linkDesign.setProfile}
        onBlockConfigChange={linkDesign.handleBlockConfigChange}
        onDeleteBlock={linkDesign.handleDeleteBlock}
        onAddBlock={linkDesign.openBlockModal}
      />
      
      <DesignPreviewPanel
        blocks={linkDesign.selectedBlocks}
        profile={linkDesign.profile}
        blockConfigs={linkDesign.blockConfigs}
        onReset={linkDesign.handleResetAll}
      />
      
      <BlockSelectModal
        open={linkDesign.isModalOpen}
        onClose={linkDesign.closeBlockModal}
        onSelectBlock={linkDesign.handleSelectBlock}
      />
    </DesignLayout>
  );
}
```

## 장점

1. **관심사 분리**: 상태 관리, 레이아웃, UI가 명확히 분리
2. **재사용성**: 각 컴포넌트를 독립적으로 사용 가능
3. **테스트 용이**: 각 부분을 독립적으로 테스트 가능
4. **가독성 향상**: 메인 컴포넌트가 매우 간결해짐
5. **유지보수성**: 각 부분의 수정이 다른 부분에 영향 없음

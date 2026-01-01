import SearchPillBar from "./ui/SearchPillBar";

export default function FilterBar() {
  return (
    <>
      {/* 검색창, Youtube API 토큰 입력창, 검색 버튼, 필터 */}
      {/* 
      1. 필터
   - 업로드 날짜 (최근 1일, 1주, 1개월, 1년)
   - 영상길이 (쇼츠, 4분 미만, 20분 미만, 20분 이상)
   - 조회수 (1천 이상, 1만 이상, 10만 이상)    
   - 구독자 수 (1만 미만, 10만 미만, 10만 이상)
   - 언어
      */}
      <div className="sticky top-0 z-20 bg-muted-background">
        <div className="mx-auto w-full max-w-6xl px-3 py-3">
          <SearchPillBar />
        </div>
      </div>
    </>
  );
}

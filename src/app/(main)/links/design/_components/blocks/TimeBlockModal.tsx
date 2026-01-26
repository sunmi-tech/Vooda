"use client";

import { useEffect, useMemo, useState } from "react";

type TabKey = "range" | "show" | "hide";

type ScheduleValue = {
  showDate: string; // yyyy-mm-dd
  showHour: string; // "00" ~ "23"
  showMin: string;  // "00" ~ "59"
  hideDate: string;
  hideHour: string;
  hideMin: string;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

function makeOptions(max: number) {
  return Array.from({ length: max }, (_, i) => pad2(i));
}

const HOURS = makeOptions(24);
const MINS = makeOptions(60);

type TimeBlockModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm?: (value: ScheduleValue) => void;
  initialValue?: ScheduleValue;
};

export default function TimeBlockModal({
  open,
  onClose,
  onConfirm,
  initialValue,
}: TimeBlockModalProps) {

  const [tab, setTab] = useState<TabKey>("range");
  const [value, setValue] = useState<ScheduleValue>(
    initialValue || {
      showDate: "",
      showHour: "00",
      showMin: "00",
      hideDate: "",
      hideHour: "23",
      hideMin: "59",
    }
  );

  const helperText = useMemo(() => {
    switch (tab) {
      case "range":
        return (
          <>
            노출기간이 지정된 블록은 노출일시 전 [노출예정] 상태로 표기되며, 노출일시 도래 후 블록은 [노출]상태로 표기됩니다.
            <br />
            숨김일시 도래 시 블록은 [노출종료] 상태로 표기되며 외부 접속자에게 보여지지 않습니다.
          </>
        );
      case "show":
        return (
          <>
            노출일시가 지정된 블록은 노출일시 전 [노출예정] 상태로 표기되며,
            <br />
            노출일시 도래 후 블록은 [노출]상태로 표기됩니다.
          </>
        );
      case "hide":
        return (
          <>
            숨김일시가 지정된 블록은 숨김일시 도래 시 [노출종료] 상태로 표기되며
            <br />
            외부 접속자에게 보여지지 않습니다.
          </>
        );
      default:
        return "";
    }
  }, [tab]);

  // ESC로 닫기
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleConfirm = () => {
    onConfirm?.(value);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center">
      {/* Backdrop */}
      <button
        aria-label="overlay"
        onClick={onClose}
        className="absolute inset-0 bg-black/40"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-[520px] max-w-[92vw] rounded-2xl bg-white shadow-2xl ring-1 ring-black/5"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6">
          <h2 className="text-lg font-semibold text-gray-900">예약노출 설정</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
            aria-label="닫기"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-6 pb-6 pt-4">
          <div className="text-sm font-medium text-gray-700">설정방식 선택</div>

          {/* Tabs */}
          <div className="mt-3 flex rounded-xl bg-gray-100 p-1">
            <TabButton active={tab === "range"} onClick={() => setTab("range")}>
              노출기간 지정
            </TabButton>
            <TabButton active={tab === "show"} onClick={() => setTab("show")}>
              노출 설정
            </TabButton>
            <TabButton active={tab === "hide"} onClick={() => setTab("hide")}>
              숨김 설정
            </TabButton>
          </div>

          {/* Helper */}
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-900">
            {helperText}
          </div>

          {/* Form */}
          <div className="mt-6 space-y-6">
            {/* 노출기간 지정 탭: 노출일시 + 숨김일시 */}
            {tab === "range" && (
              <>
                <Section title="노출일시 선택">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-6">
                      <Label>년월일</Label>
                      <InputDate
                        value={value.showDate}
                        onChange={(v) => setValue((p) => ({ ...p, showDate: v }))}
                        placeholder="날짜를 선택하세요."
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>시</Label>
                      <Select
                        value={value.showHour}
                        options={HOURS}
                        onChange={(v) => setValue((p) => ({ ...p, showHour: v }))}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>분</Label>
                      <Select
                        value={value.showMin}
                        options={MINS}
                        onChange={(v) => setValue((p) => ({ ...p, showMin: v }))}
                      />
                    </div>
                  </div>
                </Section>

                <Section title="숨김일시 선택">
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-6">
                      <Label>년월일</Label>
                      <InputDate
                        value={value.hideDate}
                        onChange={(v) => setValue((p) => ({ ...p, hideDate: v }))}
                        placeholder="날짜를 선택하세요."
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>시</Label>
                      <Select
                        value={value.hideHour}
                        options={HOURS}
                        onChange={(v) => setValue((p) => ({ ...p, hideHour: v }))}
                      />
                    </div>
                    <div className="col-span-3">
                      <Label>분</Label>
                      <Select
                        value={value.hideMin}
                        options={MINS}
                        onChange={(v) => setValue((p) => ({ ...p, hideMin: v }))}
                      />
                    </div>
                  </div>
                </Section>
              </>
            )}

            {/* 노출 설정 탭: 노출일시만 */}
            {tab === "show" && (
              <Section title="노출일시 선택">
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-6">
                    <Label>년월일</Label>
                    <InputDate
                      value={value.showDate}
                      onChange={(v) => setValue((p) => ({ ...p, showDate: v }))}
                      placeholder="날짜를 선택하세요."
                    />
                  </div>
                  <div className="col-span-3">
                    <Label>시</Label>
                    <Select
                      value={value.showHour}
                      options={HOURS}
                      onChange={(v) => setValue((p) => ({ ...p, showHour: v }))}
                    />
                  </div>
                  <div className="col-span-3">
                    <Label>분</Label>
                    <Select
                      value={value.showMin}
                      options={MINS}
                      onChange={(v) => setValue((p) => ({ ...p, showMin: v }))}
                    />
                  </div>
                </div>
              </Section>
            )}

            {/* 숨김 설정 탭: 숨김일시만 */}
            {tab === "hide" && (
              <Section title="숨김일시 선택">
                <div className="grid grid-cols-12 gap-3">
                  <div className="col-span-6">
                    <Label>년월일</Label>
                    <InputDate
                      value={value.hideDate}
                      onChange={(v) => setValue((p) => ({ ...p, hideDate: v }))}
                      placeholder="날짜를 선택하세요."
                    />
                  </div>
                  <div className="col-span-3">
                    <Label>시</Label>
                    <Select
                      value={value.hideHour}
                      options={HOURS}
                      onChange={(v) => setValue((p) => ({ ...p, hideHour: v }))}
                    />
                  </div>
                  <div className="col-span-3">
                    <Label>분</Label>
                    <Select
                      value={value.hideMin}
                      options={MINS}
                      onChange={(v) => setValue((p) => ({ ...p, hideMin: v }))}
                    />
                  </div>
                </div>
              </Section>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-gray-200 px-6 py-4">
          <button
            onClick={onClose}
            className="h-10 rounded-lg px-4 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            취소
          </button>
          <button
            onClick={handleConfirm}
            className="h-10 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

/* ----------------- small UI parts ----------------- */

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition",
        active
          ? "bg-white text-gray-900 shadow-sm ring-1 ring-black/5"
          : "text-gray-600 hover:text-gray-800",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 text-sm font-semibold text-gray-800">{title}</div>
      {children}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1 text-xs font-medium text-gray-500">{children}</div>;
}

function InputDate({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="relative">
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-2 [&::-webkit-calendar-picker-indicator]:cursor-pointer ${
          !value
            ? "[&::-webkit-datetime-edit-text]:opacity-0 [&::-webkit-datetime-edit-month-field]:opacity-0 [&::-webkit-datetime-edit-day-field]:opacity-0 [&::-webkit-datetime-edit-year-field]:opacity-0"
            : ""
        }`}
      />
      {/* date input은 placeholder가 안 먹는 브라우저가 많아서, 빈 값일 때 가짜 placeholder */}
      {!value && (
        <div className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-gray-400">
          {placeholder ?? "날짜를 선택하세요."}
        </div>
      )}
    </div>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

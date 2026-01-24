"use client";

import { Users, MousePointer2, Percent, BadgeCheck } from "lucide-react";

type Metric = {
    label: string;
    value: string | number;
    Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export default function SummaryCard() {
    const metrics: Metric[] = [
        { label: "누적 방문자", value: 5, Icon: Users },
        { label: "누적 클릭", value: 0, Icon: MousePointer2 },
        { label: "클릭 전환율", value: "0%", Icon: Percent },
        // { label: "가입 및 구독", value: 0, Icon: BadgeCheck },
    ];

    return (
        <div className="w-full rounded-md bg-white">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5">
                <h2 className="text-base font-semibold text-slate-900">
                    요약 현황
                </h2>

                <div className="text-xs text-slate-500">
                    <span className="font-medium text-slate-700">2026-01-15</span>
                    <span className="mx-1">~</span>
                    <span className="font-medium text-slate-700">Today</span>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 px-6 py-6 md:grid-cols-4">
                {metrics.map(({ label, value, Icon }) => (
                    <div
                        key={label}
                        className="flex items-center gap-3 rounded-md bg-slate-50 px-4 py-4"
                    >
                        {/* Icon */}
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white">
                            <Icon className="h-5 w-5 text-slate-700" />
                        </div>

                        {/* Text */}
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-600">
                                {label}
                            </p>
                            <p className="mt-1 text-lg font-semibold text-slate-900">
                                {value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

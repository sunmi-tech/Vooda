'use client'

import type { CSSProperties } from 'react'
import Link from 'next/link'
import clsx from 'clsx'

type RollingButtonProps = {
  defaultText?: string
  hoverText?: string
  /** 글자마다 올라오는 간격 (ms) */
  staggerMs?: number
  /** 네비 등: 링크로 렌더 */
  href?: string
  className?: string
  /** 마퀴 글자 크기 */
  textClassName?: string
  /** 호버 시 문구(지금시작 등): 크기·두께 */
  hoverTextClassName?: string
}

export default function RollingButton({
  defaultText = '2주 무료로 시작하기 →',
  hoverText = '지금시작',
  staggerMs = 10,
  href,
  className,
  textClassName = 'text-[15px]',
  hoverTextClassName = 'text-[15px] font-semibold',
}: RollingButtonProps) {
  const chars = Array.from(hoverText)

  const rootClass = clsx(
    'group relative inline-flex h-14 w-72 shrink-0 items-stretch justify-center overflow-hidden rounded-full bg-[#ffffff] px-6 transition-colors duration-0 hover:duration-200 hover:bg-primary',
    className
  )

  const inner = (
    <>
      <div className="absolute inset-0 flex items-center overflow-hidden">
        <div
          className={clsx(
            'rolling-button-marquee flex min-w-max items-center gap-6 whitespace-nowrap font-medium text-black',
            textClassName
          )}
        >
          <span>{defaultText}</span>
          <span>{defaultText}</span>
          <span>{defaultText}</span>
          <span>{defaultText}</span>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-1 bg-primary opacity-0 transition-opacity duration-0 group-hover:duration-150 group-hover:opacity-100" />

      <div className="pointer-events-none absolute inset-0 z-2 flex items-center justify-center overflow-hidden px-2">
        <span
          className="inline-flex max-w-full flex-wrap items-center justify-center gap-0 text-center leading-none"
          aria-hidden
        >
          {chars.map((char, i) => (
            <span
              key={`${i}-${char}`}
              className="inline-flex min-h-[1.5em] items-center justify-center overflow-hidden"
            >
              <span
                className={clsx(
                  'inline-block translate-y-full leading-none text-white transition-transform duration-0 delay-0 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:duration-150 group-hover:delay-(--stagger)',
                  hoverTextClassName
                )}
                style={
                  {
                    ['--stagger' as string]: `${i * staggerMs}ms`,
                  } as CSSProperties
                }
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            </span>
          ))}
        </span>
      </div>
    </>
  )

  if (href) {
    return (
      <Link href={href} className={rootClass}>
        {inner}
      </Link>
    )
  }

  return (
    <button type="button" className={rootClass}>
      {inner}
    </button>
  )
}

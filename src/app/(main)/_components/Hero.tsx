'use client';

import dynamic from 'next/dynamic';

const Scene = dynamic(() => import('./Scene'), {
  ssr: false,
});

export default function Hero() {
  return (
    <section className="relative mx-auto h-[110vh] w-full">
      <Scene />
    </section>
  );
}

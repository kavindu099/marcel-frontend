import { Suspense } from 'react'
import { TryOnRoom } from './TryOnRoom'

export default function TryOnPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sand-50 pt-[72px]" />}>
      <TryOnRoom />
    </Suspense>
  )
}

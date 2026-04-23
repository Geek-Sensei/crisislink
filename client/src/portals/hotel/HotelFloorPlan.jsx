export default function HotelFloorPlan() {
  return (
    <main className="min-h-screen bg-light1 p-8">
      <h1 className="text-2xl font-bold">Floor Map</h1>
      <div className="mt-6 grid gap-6 md:grid-cols-[160px_1fr]"><aside className="space-y-2">{[1,2,3,4,5,6,7].map((f) => <button key={f} className={`min-h-12 w-full rounded-md border ${f === 6 ? 'bg-hotel text-white' : 'bg-white'}`}>Floor {f}</button>)}</aside><section className="relative grid max-h-[70vh] min-h-[520px] place-items-center rounded-lg bg-white shadow-card"><div className="h-72 w-[70%] rounded-md border-2 border-slate-300 bg-light2" /><div className="absolute left-[32%] top-[36%] h-28 w-52 rounded-md bg-critical" style={{ animation: 'floor-pulse 2s ease-in-out infinite' }} /></section></div>
    </main>
  )
}

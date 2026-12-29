import { useState } from 'react'
import { Link } from 'react-router-dom'

type Part = 'leaf' | 'flower' | 'stem' | 'peg' | 'pod' | 'seed' | 'root'
/** Where each trait group is measured on the plant. x, y place the label (per cent of the drawing). */
const LABELS: { part: Part; name: string; traits: string[]; x: number; y: number; side?: 'right' }[] = [
  { part: 'flower', name: 'Flowering and maturity', traits: ['Phenology and maturity'], x: 7, y: 5 },
  { part: 'leaf', name: 'Leaf spots and rust', traits: ['Fungal disease resistance'], x: 97, y: 5, side: 'right' },
  { part: 'leaf', name: 'Spotted wilt virus', traits: ['Viral disease resistance'], x: 97, y: 16, side: 'right' },
  { part: 'stem', name: 'Plant height and branching', traits: ['Plant architecture'], x: 2, y: 17.5 },
  { part: 'leaf', name: 'Drought, heat, salt and cold', traits: ['Abiotic stress tolerance'], x: 98, y: 42, side: 'right' },
  { part: 'peg', name: 'Pods and yield', traits: ['Yield and pod traits'], x: 2, y: 58 },
  { part: 'seed', name: 'Oil and fatty acids', traits: ['Oil and fatty acids'], x: 98, y: 62, side: 'right' },
  { part: 'seed', name: 'Seed size and weight', traits: ['Seed size and weight'], x: 98, y: 73, side: 'right' },
  { part: 'seed', name: 'Aflatoxin', traits: ['Aflatoxin and seed contamination'], x: 98, y: 84, side: 'right' },
  { part: 'pod', name: 'Shell, skin and pod shape', traits: ['Pod and seed appearance'], x: 2, y: 71 },
  { part: 'root', name: 'Nematodes, bacterial wilt', traits: ['Pest and nematode resistance', 'Bacterial wilt resistance'], x: 2, y: 84 },
]

const POD = 'M0 -30C18 -30 25 -14 19 -2C16 4 17 8 21 15C28 30 17 48 0 48C-17 48 -28 30 -21 15C-17 8 -16 4 -19 -2C-25 -14 -18 -30 0 -30Z'

function Leaf({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  // four leaflets on one stalk
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M0 0V-62" stroke="#3f7d3a" strokeWidth="4" fill="none" strokeLinecap="round" />
      {([[-3, -34, -62], [3, -34, 62], [-3, -60, -24], [3, -60, 24]] as const).map(([a, b, t], i) => (
        <g key={i} transform={`translate(${a} ${b}) rotate(${t})`}>
          <path d="M0 0C-21 -13 -20 -46 0 -56C20 -46 21 -13 0 0Z" fill={i % 2 ? '#4f9448' : '#62a556'} />
          <path d="M0 -4V-48" stroke="#9cc98c" strokeWidth="1.6" />
        </g>
      ))}
    </g>
  )
}

export default function PeanutPlant({ counts }: { counts: Record<string, number> }) {
  const [hot, setHot] = useState<Part | null>(null)
  const dim = (...p: Part[]) => ({ opacity: hot && !p.includes(hot) ? 0.28 : 1, transition: 'opacity .25s' })
  const total = (t: string[]) => t.reduce((n, k) => n + (counts[k] ?? 0), 0)
  const to = (t: string[]) => `/search?trait=${encodeURIComponent(t[0])}`
  return (
    <div>
      <div className="relative mx-auto w-full max-w-[760px] lg:h-[720px]">
        <svg viewBox="0 0 760 720" className="block h-auto w-full lg:h-full" role="img" aria-label="A peanut plant: leaves and flowers above the soil, pods and roots below it">
          <rect width="760" height="400" fill="#e6eff0" className="lg:hidden" /><rect y="400" width="760" height="320" fill="#5a2516" className="lg:hidden" />
          <g className="plant-sway">
            <g style={dim('stem', 'peg')} fill="none" stroke="#5b8a45" strokeLinecap="round">
              <path d="M380 402C378 330 384 260 380 150" strokeWidth="11" /><path d="M380 384C330 350 262 338 208 288" strokeWidth="8" /><path d="M381 384C430 350 500 338 552 284" strokeWidth="8" />
              <path d="M380 300C350 262 322 240 296 196" strokeWidth="6" /><path d="M381 290C412 252 438 232 466 190" strokeWidth="6" />
            </g>
            <g style={dim('leaf')}>
              <Leaf x={380} y={158} r={0} s={1.25} /><Leaf x={298} y={200} r={-34} s={1.05} /><Leaf x={464} y={194} r={34} s={1.05} /><Leaf x={212} y={292} r={-58} s={1.1} /><Leaf x={548} y={288} r={58} s={1.1} />
              <Leaf x={330} y={262} r={-72} s={0.78} /><Leaf x={432} y={254} r={74} s={0.78} /><Leaf x={284} y={334} r={-12} s={0.8} /><Leaf x={478} y={332} r={14} s={0.8} />
            </g>
            <g style={dim('flower')}>
              {([[346, 318], [418, 306], [250, 268]] as const).map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y})`}><path d="M0 2C-24 4 -26 -24 -8 -24C-3 -24 0 -20 0 -16C0 -20 3 -24 8 -24C26 -24 24 4 0 2Z" fill="#f2b705" /><path d="M0 2C-9 4 -10 -9 0 -11C10 -9 9 4 0 2Z" fill="#d98a00" /></g>
              ))}
            </g>
          </g>
          <path d="M0 400H760" stroke="#8a3a20" strokeWidth="3" className="lg:hidden" />
          <g style={dim('root')} fill="none" stroke="#d9b48f" strokeLinecap="round">
            <path d="M380 402C384 480 374 560 382 690" strokeWidth="7" /><path d="M381 450C350 480 340 520 318 552" strokeWidth="3.5" /><path d="M381 470C408 500 414 540 436 566" strokeWidth="3.5" />
            <path d="M379 540C352 572 350 610 326 640" strokeWidth="3" /><path d="M380 560C404 590 408 626 430 652" strokeWidth="3" /><path d="M381 620C366 640 364 660 352 684" strokeWidth="2.5" />
            {([[350, 486], [336, 524], [404, 502], [420, 542], [360, 580], [402, 594], [340, 622], [418, 634]] as const).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" fill="#e8907a" stroke="none" />)}
          </g>
          <g style={dim('peg')} fill="none" stroke="#a9b06a" strokeWidth="4.5" strokeLinecap="round">
            <path d="M262 324C236 370 226 420 222 470" /><path d="M322 352C296 400 284 460 278 540" /><path d="M500 324C528 370 538 410 542 452" /><path d="M446 350C470 400 482 450 486 540" />
          </g>
          <g style={dim('pod', 'peg')}>
            {([[218, 500, 8, 1], [274, 574, -6, 1.12]] as const).map(([x, y, r, s], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
                <path d={POD} fill="#dfae72" /><path d="M-13 -20C-8 0 -14 14 -15 34M0 -27C2 -4 -1 14 0 45M13 -20C8 0 14 14 15 34M-20 24H20M-18 -10H18M-15 6H15" stroke="#b9844a" strokeWidth="1.8" fill="none" />
              </g>
            ))}
          </g>
          <g style={dim('seed', 'pod')}>
            {([[544, 492, -6, 1.5], [488, 584, 6, 1.25]] as const).map(([x, y, r, s], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
                <path d={POD} fill="#dfae72" /><path d={POD} transform="translate(0 1) scale(.84)" fill="#f6e3c4" />
                <ellipse cx="0" cy="-10" rx="11" ry="14" fill="#b8432a" /><ellipse cx="0" cy="25" rx="13" ry="15" fill="#b8432a" /><path d="M-4 -18C-7 -12 -6 -6 -4 -3M-5 16C-9 23 -8 30 -5 34" stroke="#e08a72" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 hidden lg:block">
          {LABELS.map((l) => (
            <Link key={l.name} to={to(l.traits)} onMouseEnter={() => setHot(l.part)} onMouseLeave={() => setHot(null)} onFocus={() => setHot(l.part)} onBlur={() => setHot(null)}
              style={l.side ? { right: `${100 - l.x}%`, top: `${l.y}%` } : { left: `${l.x}%`, top: `${l.y}%` }}
              className={`absolute w-44 py-1 leading-tight ${l.side ? 'text-right' : ''} ${l.y > 54 ? 'text-white' : 'text-wheat-900'}`}>
              <b className="block font-serif text-2xl tabular-nums">{total(l.traits).toLocaleString()}</b>
              <span className="text-[15px] underline decoration-current/30 underline-offset-4 hover:decoration-current">{l.name}</span>
            </Link>
          ))}
        </div>
      </div>
      <ul className="grid grid-cols-1 gap-x-6 bg-green-900 px-5 py-4 text-white min-[420px]:grid-cols-2 lg:hidden">
        {LABELS.map((l) => (
          <li key={l.name}><Link to={to(l.traits)} className="flex min-h-[48px] items-center justify-between gap-3 border-b border-white/15 py-2"><span>{l.name}</span><b className="tabular-nums">{total(l.traits).toLocaleString()}</b></Link></li>
        ))}
      </ul>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { dataUrl } from '../lib/dataUrl'

type Profile = { bin: number; lengths: Record<string, number>; studies: Record<string, number[]> }
const A = '#23687d', B = '#c4512f'

/** Studies along each A chromosome (upwards) and its B partner (downwards). */
export default function SubgenomePairs() {
  const [d, setD] = useState<Profile | null>(null)
  const [tip, setTip] = useState('')
  const go = useNavigate()
  useEffect(() => { fetch(dataUrl('home_profile.json')).then((r) => r.json()).then(setD).catch(() => {}) }, [])
  if (!d) return <div className="h-96" />
  const max = Math.max(...Object.values(d.studies).flat()), longest = Math.max(...Object.values(d.lengths))
  const W = 460, H = 58, mb = d.bin / 1e6
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3" style={{ background: A }} />A chromosome</span>
        <span className="inline-flex items-center gap-2"><i className="h-3 w-3" style={{ background: B }} />B chromosome</span>
        <span className="min-h-[1.5em] font-semibold text-wheat-800" aria-live="polite">{tip || `Tallest bar: ${max} studies in ${mb} Mb`}</span>
      </div>
      <div className="mt-6 grid gap-x-12 gap-y-5 md:grid-cols-2">
        {Array.from({ length: 10 }, (_, i) => String(i + 1).padStart(2, '0')).map((n) => (
          <div key={n} className="flex items-center gap-3">
            <div className="w-10 text-sm font-bold leading-[3.2]"><span style={{ color: A }}>A{n}</span><br /><span style={{ color: B }}>B{n}</span></div>
            <svg viewBox={`0 0 ${W} ${H * 2 + 6}`} className="h-auto min-w-0 flex-1" role="img" aria-label={`Studies along A${n} and B${n}`}>
              {(['A', 'B'] as const).map((s) => {
                const c = s + n, w = (W * d.bin) / longest, y0 = s === 'A' ? H : H + 6
                return (
                  <g key={s}>
                    <rect x="0" y={s === 'A' ? H : H + 3} width={(W * d.lengths[c]) / longest} height="3" fill={s === 'A' ? A : B} />
                    {d.studies[c].map((v, k) => {
                      const h = (v / max) * (H - 4), say = `${c}, ${k * mb} to ${Math.min((k + 1) * mb, Math.ceil(d.lengths[c] / 1e6))} Mb: ${v} ${v === 1 ? 'study' : 'studies'}`
                      return (
                        <g key={k} onMouseEnter={() => setTip(say)} onMouseLeave={() => setTip('')} onClick={() => v && go(`/search?q=${encodeURIComponent(`${c}:${k * mb}-${(k + 1) * mb} Mb`)}`)} style={{ cursor: v ? 'pointer' : 'default' }}>
                          <rect x={k * w} y={s === 'A' ? 0 : H + 6} width={w} height={H} fill="transparent"><title>{say}</title></rect>
                          {v > 0 && <rect x={k * w + 0.8} y={s === 'A' ? y0 - h : y0} width={w - 1.6} height={h} rx="1.5" fill={s === 'A' ? A : B} opacity={tip === say ? 1 : 0.82} />}
                        </g>
                      )
                    })}
                  </g>
                )
              })}
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}

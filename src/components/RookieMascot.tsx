import type { Outfit } from '../api/shopApi'
import mascot from '../assets/rookie-mascot.svg'

const teamStyles: Readonly<Record<string, readonly [string, string, string, string]>> = {
  LG: ['#a50034', '#231c24', '#f8eef1', 'LG'],
  HANWHA: ['#ed5f13', '#222b2d', '#fff1e5', 'HH'],
  SSG: ['#c3223b', '#342426', '#fdf0ee', 'SSG'],
  SAMSUNG: ['#1752a0', '#184080', '#edf5ff', 'SL'],
  NC: ['#264264', '#8d6f35', '#f7f0da', 'NC'],
  KT: ['#272629', '#ad1934', '#f3eef1', 'KT'],
  LOTTE: ['#20314c', '#184377', '#edf2fa', 'LT'],
  KIA: ['#b72032', '#292633', '#fff3f2', 'KIA'],
  DOOSAN: ['#21365c', '#b4273c', '#f2f4f8', 'DS'],
  KIWOOM: ['#65182b', '#41313c', '#fbede5', 'KW'],
}

function styleFor(team: string | null | undefined) {
  return team && Object.hasOwn(teamStyles, team) ? teamStyles[team] : undefined
}

export default function RookieMascot({ className, outfit, label }: {
  className?: string
  outfit?: Outfit
  label?: string
}) {
  const uniform = styleFor(outfit?.UNIFORM?.team)
  const hat = styleFor(outfit?.HAT?.team)
  const accessory = outfit?.ACCESSORY?.code

  if (!uniform && !hat && !accessory) {
    return <img className={className} src={mascot} alt={label ?? ''} width="160" height="180" />
  }

  return <svg className={className} viewBox="0 0 160 180" width="160" height="180"
              role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    <ellipse cx="82" cy="166" rx="48" ry="8" fill="#25355b" opacity=".1" />
    <path d="M54 120L49 157Q58 166 71 158L78 128M86 127L93 159Q108 167 117 156L108 119" fill="#203a4a" />
    <path d="M46 92Q32 107 37 123L51 126L62 104" fill="#f6c694" />
    <path d="M104 92Q131 102 137 74" fill="none" stroke="#f6c694" strokeWidth="17" strokeLinecap="round" />
    <circle cx="136" cy="69" r="10" fill="#f6c694" />
    <path d="M56 86Q81 78 107 89L113 132Q80 145 48 132Z"
          fill={uniform?.[2] ?? '#f5f0dc'} stroke={uniform?.[1] ?? '#213c46'} strokeWidth="3" />
    <path d="M80 89L80 134" stroke={uniform?.[1] ?? '#bec4b2'} strokeWidth="2" opacity={uniform ? '.4' : '1'} />
    {uniform && <path d="M54 88L50 105M107 90L110 106" stroke={uniform[0]} strokeWidth="5" />}
    {uniform && <text x="64" y="105" textAnchor="middle" fontFamily="Arial"
                      fontSize="8" fontWeight="900" fill={uniform[0]}>{uniform[3]}</text>}
    <text x="90" y="118" fontFamily="Arial" fontSize="22" fontWeight="900" fill={uniform?.[0] ?? '#d15e3b'}>7</text>
    <circle cx="80" cy="57" r="34" fill="#f6c694" />
    <path d="M44 51Q43 8 79 9Q114 8 115 49Z" fill={hat?.[0] ?? '#d7613c'} />
    <path d="M43 44Q81 34 119 45L126 53Q85 51 42 55Z" fill={hat?.[1] ?? '#203b46'} />
    <path d="M80 13L80 38" stroke={hat ? '#ffffff66' : '#f0b481'} strokeWidth="2" />
    <text x="79" y="33" textAnchor="middle" fontFamily="Arial" fontSize={hat ? '13' : '18'}
          fontWeight="900" fill="#fff4dd">{hat?.[3] ?? 'L'}</text>
    <g fill="#213741">
      <circle cx="67" cy="62" r="3" />
      <circle cx="92" cy="62" r="3" />
    </g>
    <path d="M74 73Q81 79 88 72" fill="none" stroke="#213741" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="58" cy="71" r="5" fill="#eb966e" opacity=".7" />
    <circle cx="101" cy="71" r="5" fill="#eb966e" opacity=".7" />
    {accessory === 'cheer-towel' && <g>
      <path d="M127 66Q135 71 145 66L153 105Q142 111 131 105Z" fill="#2774a8" stroke="#203a4a" strokeWidth="2" />
      <path d="M133 97Q141 101 150 96" fill="none" stroke="#fff4dd" strokeWidth="3" />
      <text x="140" y="89" textAnchor="middle" fontFamily="Arial" fontSize="11" fontWeight="900" fill="#fff4dd">L</text>
    </g>}
    {accessory === 'baseball-glove' && <g>
      <path d="M122 65Q118 62 123 55Q127 51 130 56Q134 48 138 53Q143 50 146 57Q151 58 150 66L146 77Q138 84 129 77Z"
            fill="#b16b3c" stroke="#603e29" strokeWidth="2" />
      <path d="M128 63Q138 61 145 69M132 58L137 65M140 56L143 63" fill="none" stroke="#edb477" strokeWidth="2" />
    </g>}
  </svg>
}
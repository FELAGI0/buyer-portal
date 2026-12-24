import { useId } from 'react'

// Small schematic icons for the requested fittings, independent of supplier SKUs.
function Tube({
  length = 52,
  socket = false,
  cap = false,
}: {
  length?: number
  socket?: boolean
  cap?: boolean
}) {
  return (
    <>
      <path d={`M0 -12 H${length} a5 12 0 0 1 0 24 H0Z`} fill="var(--shell)" />
      {socket && (
        <>
          <path
            d="M1 -15H16 Q19 -15 21 -12.1 A5.6 12 0 0 1 21 12.1 Q19 15 16 15 H1Z"
            fill="var(--shell)"
          />
          <path d="M15 -15 a6 15 0 0 1 0 30" stroke="#812e0d" strokeOpacity=".36" fill="none" />
          <path d="M0 -16H6 A6 16 0 0 1 6 16 H0Z" fill="var(--shell)" />
          <path d="M6 -16 a6 16 0 0 1 0 32" stroke="#97391b" fill="none" />
          <path d="M3 -16 a6 16 0 0 1 0 32" stroke="#ffe0bf" strokeOpacity=".55" fill="none" />
        </>
      )}
      <ellipse rx={socket ? 7 : 5} ry={socket ? 16 : 12} fill="#df6129" />
      <ellipse
        rx={socket ? 5.8 : 4}
        ry={socket ? 14 : 10}
        fill={cap ? '#e37435' : 'var(--inside)'}
        stroke="#ffac69"
        strokeWidth="1.25"
      />
    </>
  )
}

function Shape({ id }: { id: number }) {
  switch (id) {
    case 1:
    case 2:
    case 8:
      return (
        <g
          transform={`translate(40 40) rotate(-33) scale(${id === 2 ? '.82' : '1'} ${id === 8 ? '1.28' : '.85'}) translate(-31 0)`}
        >
          <Tube length={62} socket />
        </g>
      )
    case 3:
    case 4:
      return (
        <g transform="translate(40 42)">
          <circle r="14" fill="var(--shell)" />
          <g transform={id === 3 ? 'rotate(-6)' : 'rotate(34)'}>
            <Tube length={29} />
          </g>
          <g transform="rotate(-52) translate(-29 0)">
            <Tube length={31} socket />
          </g>
        </g>
      )
    case 5:
    case 10:
      return (
        <g transform="translate(40 40)">
          <g transform="rotate(-42) translate(-30 0)">
            <Tube socket length={58} />
          </g>
          <g transform="rotate(32) translate(-29 0) scale(.93)">
            <Tube length={33} socket />
          </g>
        </g>
      )
    case 6:
      return (
        <g transform="translate(21 52) rotate(-32) scale(1.25)">
          <Tube length={34} socket />
          <path d="M28 -13h5a5 13 0 0 1 0 26h-5a5 13 0 0 0 0 -26" fill="var(--shell)" />
        </g>
      )
    case 7:
      return (
        <g transform="translate(34 35) rotate(47) scale(1.55)">
          <Tube length={13} cap />
        </g>
      )
    case 9:
      return (
        <g transform="translate(12 48) rotate(-15)">
          <Tube length={55} socket />
          <rect x="14" y="-19" width="31" height="34" rx="5" fill="#ce4a18" />
          <rect x="11" y="-22" width="37" height="9" rx="3" fill="#373a3d" />
          <rect x="16" y="-25" width="27" height="6" rx="2" fill="#50555b" />
          <circle cx="30" cy="-2" r="8" fill="#f5894c" />
        </g>
      )
    default:
      return null
  }
}

export default function ProductArt({ id }: { id: number }) {
  const key = useId()
  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className="art"
      style={
        { '--shell': `url(#${key}shell)`, '--inside': `url(#${key}inner)` } as React.CSSProperties
      }
    >
      <defs>
        <linearGradient id={key + 'shell'} x1="0%" y1="0%" x2="0%" y2="100%">
          {[
            '#ad3d16',
            '#ed6c2c',
            '#ffab65',
            '#f6803b',
            '#e4541c',
            '#b03c15',
            '#7a260c',
            '#b34113',
          ].map((stop, i) => (
            <stop
              key={stop}
              offset={[0, 0.11, 0.24, 0.35, 0.55, 0.77, 0.94, 1][i]}
              stopColor={stop}
            />
          ))}
        </linearGradient>
        <linearGradient id={key + 'inner'} x1="0%" y1="0%" x2="20%" y2="100%">
          <stop stopColor="#501d0c" />
          <stop offset=".65" stopColor="#933410" />
          <stop offset="1" stopColor="#df6828" />
        </linearGradient>
      </defs>
      <Shape id={id} />
    </svg>
  )
}

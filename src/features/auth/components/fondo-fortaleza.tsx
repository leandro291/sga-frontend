import type { ReactNode } from 'react'

// Fondo de /ingresar: la Fortaleza del Real Felipe (Callao), dibujada en SVG con
// los tokens del tema. Es decorativo. Una escena desde `lg` y otra para el celular.

const c = (token: string) => `var(--color-${token})`
const mix = (a: string, p: number, b: string) =>
  `color-mix(in srgb, ${c(a)} ${p}%, ${c(b)})`
const rango = (n: number) => Array.from({ length: n }, (_, i) => i)

/* ---------- Comunes ---------- */

// Gradientes compartidos. El <svg> mide 0, pero no puede ir con display:none.
function Defs() {
  const piedra = mix('dorado', 62, 'dorado-suave')
  const piedraSombra = mix('dorado-texto', 68, 'marino')
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <clipPath id="pano">
          <path d="M0 0C26-12 48 10 72 4S102-8 114-2V68C102 62 96 62 72 74S26 58 0 70Z" />
        </clipPath>
        <linearGradient id="ocaso" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c('marino-2')} stopOpacity="0" />
          <stop offset="0.5" stopColor={c('accion')} stopOpacity="0.55" />
          <stop offset="0.8" stopColor={mix('dorado', 55, 'accion')} />
          <stop offset="1" stopColor={c('resalte')} />
        </linearGradient>
        <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix('dorado', 42, 'marino-2')} />
          <stop offset="0.18" stopColor={c('marino-2')} />
          <stop offset="1" stopColor={c('marino')} />
        </linearGradient>
        <linearGradient id="fundido" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c('marino')} stopOpacity="0" />
          <stop offset="1" stopColor={c('marino')} />
        </linearGradient>
        <radialGradient id="halo">
          <stop offset="0" stopColor={c('resalte')} stopOpacity="0.85" />
          <stop offset="1" stopColor={c('resalte')} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cilindro" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={piedra} />
          <stop offset="0.28" stopColor={mix('dorado-suave', 55, 'dorado')} />
          <stop offset="0.62" stopColor={mix('dorado', 70, 'dorado-texto')} />
          <stop offset="1" stopColor={piedraSombra} />
        </linearGradient>
        <pattern
          id="sillares"
          width="56"
          height="28"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 .5H56M0 14.5H56M14 0V14M42 14V28"
            stroke={c('marino')}
            strokeOpacity="0.22"
            fill="none"
          />
        </pattern>
      </defs>
    </svg>
  )
}

// Cielo del atardecer, sol y nubes bajas sobre el horizonte `h`.
function Cielo({
  ancho,
  h,
  sol,
  s = 1,
}: {
  ancho: number
  h: number
  sol: number
  s?: number
}) {
  return (
    <>
      <rect y={h * 0.28} width={ancho} height={h * 0.72} fill="url(#ocaso)" />
      <circle cx={sol} cy={h - 26 * s} r={170 * s} fill="url(#halo)" />
      <circle
        cx={sol}
        cy={h - 40 * s}
        r={40 * s}
        fill={mix('resalte', 55, 'superficie')}
      />
      {[
        [0.02, 0.6, 300],
        [0.16, 0.7, 210],
        [0.6, 0.64, 340],
        [0.8, 0.74, 260],
      ].map(([x, y, w]) => (
        <rect
          key={x}
          x={ancho * x}
          y={h * y}
          width={(w * ancho) / 1440 + 40}
          height="7"
          rx="3.5"
          fill={c('marino-2')}
          opacity="0.45"
        />
      ))}
    </>
  )
}

// Isla San Lorenzo (larga, árida) y El Frontón. Origen: extremo izquierdo, a ras del mar.
function Isla() {
  return (
    <g>
      <path
        d="M40 0C90-20 130-30 180-52C230-74 262-92 316-84C350-79 362-60 400-64C452-70 486-46 540-40C600-33 660-28 720 0Z"
        fill={mix('marino-2', 62, 'dorado')}
      />
      <path
        d="M-10 0C30-22 70-34 112-38C160-42 186-66 232-58C268-52 286-30 330-32C376-34 404-52 450-40C500-26 560-18 640 0Z"
        fill={mix('marino', 68, 'dorado-texto')}
      />
      <path
        d="M772 0C790-16 812-24 834-20C852-17 866-8 892 0Z"
        fill={mix('marino', 62, 'dorado-texto')}
      />
    </g>
  )
}

function Mar({
  ancho,
  h,
  alto,
  sol,
}: {
  ancho: number
  h: number
  alto: number
  sol: number
}) {
  return (
    <g>
      <rect y={h} width={ancho} height={alto - h} fill="url(#mar)" />
      {/* reflejo del sol */}
      {rango(11).map((i) => {
        const w = 70 - i * 3 + (i % 3) * 26
        return (
          <rect
            key={i}
            x={sol - w / 2 + (i % 2 ? 9 : -9)}
            y={h + 6 + i * i * 0.6 + i * 7}
            width={w}
            height="3"
            rx="1.5"
            fill={c('resalte')}
            opacity={0.85 - i * 0.065}
          />
        )
      })}
      {rango(38).map((i) => (
        <rect
          key={i}
          x={(i * 397) % ancho}
          y={h + 12 + ((i * 53) % Math.max(alto - h - 20, 1))}
          width={22 + ((i * 7) % 34)}
          height="2"
          rx="1"
          fill={c('sobre-marino-tenue')}
          opacity="0.28"
        />
      ))}
    </g>
  )
}

function Gaviota({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-14 0Q-7-9 0 0Q7-9 14 0"
      fill="none"
      stroke={c('fondo')}
      strokeWidth="2"
      strokeLinecap="round"
    />
  )
}

// Torreón: cilindro bajo y ancho, con talud, cordón, parapeto y troneras.
// `x` es el eje, `y` el pie.
function Torreon({
  x,
  y,
  r,
  h,
}: {
  x: number
  y: number
  r: number
  h: number
}) {
  const cima = y - h
  const b = r * 1.09
  const cuerpo = `M${x - b} ${y}L${x - r} ${cima + 34}H${x + r}L${x + b} ${y}Q${x} ${y + 16} ${x - b} ${y}Z`
  const filas = Math.floor((h - 50) / 20)
  return (
    <g>
      <path d={cuerpo} fill="url(#cilindro)" />
      <g stroke={c('marino')} strokeOpacity="0.2" fill="none">
        {rango(filas).map((i) => {
          const fy = cima + 56 + i * 20
          return (
            <path
              key={i}
              d={`M${x - r - 3} ${fy}Q${x} ${fy + 14} ${x + r + 3} ${fy}`}
            />
          )
        })}
        {rango(filas).map((i) =>
          rango(7).map((k) => {
            const jx = x + r * Math.sin(((k - 3 + (i % 2) / 2) * Math.PI) / 7.4)
            const jy = cima + 56 + i * 20 + 7 * (1 - ((jx - x) / r) ** 2)
            return <path key={`${i}-${k}`} d={`M${jx} ${jy}v20`} />
          }),
        )}
      </g>
      {[-0.55, 0.05, 0.6].map((p) => (
        <path
          key={p}
          d={`M${x + r * p - 7} ${cima + h * 0.62}v-17q7-10 14 0v17Z`}
          fill={c('marino')}
          stroke={mix('dorado-suave', 70, 'dorado')}
          strokeWidth="3"
        />
      ))}
      {/* parapeto con troneras */}
      <path
        d={`M${x - r - 5} ${cima + 34}V${cima}Q${x} ${cima + 10} ${x + r + 5} ${cima}V${cima + 34}Q${x} ${cima + 48} ${x - r - 5} ${cima + 34}Z`}
        fill="url(#cilindro)"
      />
      {[-0.68, -0.24, 0.24, 0.68].map((p) => {
        const tx = x + r * p
        const ty = cima + 4 * (1 - p * p)
        return (
          <path
            key={p}
            d={`M${tx - 11} ${ty - 1}h22l-5 19h-12Z`}
            fill={c('marino')}
            opacity="0.88"
          />
        )
      })}
      <path
        d={`M${x - r - 5} ${cima}Q${x} ${cima + 10} ${x + r + 5} ${cima}`}
        stroke={c('dorado-suave')}
        strokeWidth="6"
        fill="none"
      />
      <path
        d={`M${x - r - 8} ${cima + 35}Q${x} ${cima + 49} ${x + r + 8} ${cima + 35}`}
        stroke={mix('dorado-suave', 62, 'dorado')}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

function Bandera({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 150V-10" stroke={c('fondo')} strokeWidth="5" />
      <circle cy="-13" r="5" fill={c('resalte')} />
      <g clipPath="url(#pano)">
        {/* rojo de la bandera del Perú: único color fuera del tema */}
        <rect y="-20" width="114" height="110" fill="#d91023" />
        <rect x="38" y="-20" width="38" height="110" fill={c('superficie')} />
        <path
          d="M30-20H46V90H30ZM84-20H100V90H84Z"
          fill={c('marino')}
          opacity="0.12"
        />
      </g>
    </g>
  )
}

// Lienzo de muralla en talud, con cordón y parapeto con troneras. `y` es el borde superior.
function Muralla({
  x,
  y,
  ancho,
  alto,
  sombra = false,
}: {
  x: number
  y: number
  ancho: number
  alto: number
  sombra?: boolean
}) {
  const cara = `M${x} ${y}H${x + ancho}L${x + ancho + 14} ${y + alto}H${x - 14}Z`
  return (
    <g>
      <path
        d={cara}
        fill={
          sombra
            ? mix('dorado-texto', 70, 'marino')
            : mix('dorado', 66, 'dorado-texto')
        }
      />
      <path d={cara} fill="url(#sillares)" />
      <rect
        x={x - 4}
        y={y + 30}
        width={ancho + 8}
        height="8"
        rx="4"
        fill={mix('dorado-suave', sombra ? 35 : 62, 'dorado')}
      />
      {rango(Math.floor(ancho / 74)).map((i) => (
        <path
          key={i}
          d={`M${x + 28 + i * 74} ${y}h26l-6 20h-14Z`}
          fill={c('marino')}
          opacity="0.85"
        />
      ))}
      <rect
        x={x - 3}
        y={y - 5}
        width={ancho + 6}
        height="7"
        rx="3"
        fill={mix('dorado-suave', sombra ? 45 : 80, 'dorado')}
      />
    </g>
  )
}

// Baluarte en punta: una cara con luz y otra en sombra. `y` es el borde superior.
function Baluarte({
  x0,
  xp,
  x1,
  y,
  alto,
}: {
  x0: number
  xp: number
  x1: number
  y: number
  alto: number
}) {
  const punta = y + alto * 0.16
  const linea = (dy: number) =>
    `M${x0 - 4} ${y + dy}L${xp} ${punta + dy}L${x1 + 4} ${y + dy}`
  const caras = [
    [
      `M${x0} ${y}L${xp} ${punta}V${punta + alto}L${x0 - 14} ${y + alto}Z`,
      mix('dorado', 72, 'dorado-suave'),
    ],
    [
      `M${xp} ${punta}L${x1} ${y}L${x1 + 14} ${y + alto}L${xp} ${punta + alto}Z`,
      mix('dorado-texto', 70, 'marino'),
    ],
  ]
  return (
    <g>
      {caras.map(([d, color]) => (
        <g key={d}>
          <path d={d} fill={color} />
          <path d={d} fill="url(#sillares)" />
        </g>
      ))}
      <path
        d={linea(alto * 0.34)}
        stroke={mix('dorado-suave', 55, 'dorado')}
        strokeWidth={alto * 0.08}
        fill="none"
      />
      {[
        [x0, y, xp, punta],
        [xp, punta, x1, y],
      ].flatMap(([ax, ay, bx, by]) =>
        [0.3, 0.68].map((t) => (
          <path
            key={`${ax}-${t}`}
            d={`M${ax + (bx - ax) * t - alto * 0.12} ${ay + (by - ay) * t}h${alto * 0.24}l-${alto * 0.06} ${alto * 0.2}h-${alto * 0.12}Z`}
            fill={c('marino')}
            opacity="0.85"
          />
        )),
      )}
      <path
        d={linea(0)}
        stroke={mix('dorado-suave', 80, 'dorado')}
        strokeWidth="6"
        fill="none"
      />
      <path
        d={`M${xp} ${punta}v${alto}`}
        stroke={c('dorado-suave')}
        strokeWidth="3"
      />
    </g>
  )
}

function Porton({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-52 0V-112H52V0Z" fill={mix('dorado-suave', 55, 'dorado')} />
      <path
        d="M-60-112H60V-124H-60ZM-30-124H30V-138H-30Z"
        fill={mix('dorado-suave', 80, 'dorado')}
      />
      <path
        d="M-44-104V0M44-104V0"
        stroke={mix('dorado', 70, 'dorado-texto')}
        strokeWidth="7"
      />
      <path d="M-33 0V-64Q0-108 33-64V0Z" fill={c('marino')} />
      <path
        d="M-22 0V-68M-11 0V-78M0 0V-82M11 0V-78M22 0V-68"
        stroke={c('dorado-texto')}
        strokeWidth="3"
      />
      <path
        d="M-33 0L-48 26H48L33 0Z"
        fill={mix('dorado-texto', 55, 'marino')}
      />
    </g>
  )
}

function Canon({
  x,
  y,
  s = 1,
  giro = 1,
}: {
  x: number
  y: number
  s?: number
  giro?: 1 | -1
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${s * giro} ${s})`}
      fill={c('marino')}
    >
      <path d="M-34-34L54-45L55-36L-30-18Z" />
      <path d="M52-48L58-49L60-34L54-33Z" />
      <circle cx="-35" cy="-26" r="6" />
      <path
        d="M-34-20L12-26L26-4L-40 0Z"
        fill={mix('dorado-texto', 55, 'marino')}
      />
      <circle
        cx="-6"
        cy="-12"
        r="14"
        fill="none"
        stroke={c('marino')}
        strokeWidth="5"
      />
      <path
        d="M-20-12H8M-6-26V2M-16-22L4-2M4-22L-16-2"
        stroke={c('marino')}
        strokeWidth="2"
      />
    </g>
  )
}

function FortalezaAncha() {
  const h = 486
  return (
    <>
      <Cielo ancho={1440} h={h} sol={1016} />
      <g transform={`translate(838 ${h}) scale(0.9 1)`}>
        <Isla />
      </g>
      <Mar ancho={1440} h={h} alto={800} sol={1016} />
      <Gaviota x={1150} y={300} />
      <Gaviota x={1186} y={322} s={0.7} />
      <Gaviota x={420} y={404} s={0.55} />

      {/* Torreón de la Reina: más lejos y más bajo */}
      <Torreon x={1232} y={640} r={116} h={196} />
      {/* cortina central y extremos */}
      <Muralla x={400} y={596} ancho={700} alto={110} />
      <Porton x={1010} y={690} />
      <Muralla x={-20} y={596} ancho={90} alto={110} />
      <Muralla x={1356} y={596} ancho={110} alto={110} />
      {/* baluartes en punta */}
      <Baluarte x0={1074} xp={1216} x1={1372} y={598} alto={98} />
      <Bandera x={252} y={232} />
      <Torreon x={252} y={652} r={150} h={286} />
      <Baluarte x0={44} xp={272} x1={466} y={598} alto={104} />

      {/* explanada */}
      <path
        d="M0 700Q360 682 720 698T1440 692V800H0Z"
        fill={mix('marino', 70, 'exito')}
      />
      <path
        d="M962 700L1058 698L1180 800H840Z"
        fill={mix('dorado-texto', 45, 'marino')}
      />
      <path d="M0 728Q400 712 760 734T1440 722V800H0Z" fill={c('marino')} />
      <Canon x={470} y={722} />
      <Canon x={120} y={730} s={1.2} giro={-1} />
      <Canon x={1240} y={724} />
    </>
  )
}

function FortalezaMovil() {
  return (
    <>
      <Cielo ancho={390} h={128} sol={236} s={0.6} />
      <g transform="translate(120 128) scale(0.34)">
        <Isla />
      </g>
      <Mar ancho={390} h={128} alto={270} sol={236} />
      <Torreon x={334} y={196} r={46} h={86} />
      <Muralla x={140} y={172} ancho={180} alto={48} />
      <Porton x={232} y={216} s={0.46} />
      <Baluarte x0={292} xp={340} x1={396} y={174} alto={38} />
      <Bandera x={94} y={24} s={0.54} />
      <Torreon x={94} y={204} r={70} h={124} />
      <Baluarte x0={8} xp={98} x1={172} y={178} alto={38} />
      <path
        d="M0 212Q100 204 200 214T390 208V270H0Z"
        fill={mix('marino', 70, 'exito')}
      />
      <Canon x={178} y={220} s={0.44} />
      <rect y="232" width="390" height="38" fill="url(#fundido)" />
    </>
  )
}

function Escena({
  caja,
  className,
  children,
}: {
  caja: string
  className: string
  children: ReactNode
}) {
  return (
    <svg
      viewBox={caja}
      preserveAspectRatio="xMidYMax slice"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function FondoFortaleza() {
  return (
    <>
      <Defs />
      <Escena
        caja="60 -30 1320 825"
        className="absolute inset-0 -z-10 size-full max-lg:hidden"
      >
        <FortalezaAncha />
      </Escena>
      <Escena
        caja="0 -30 390 300"
        className="mt-1 aspect-13/10 max-h-75 w-full lg:hidden"
      >
        <FortalezaMovil />
      </Escena>
    </>
  )
}

import { memo, useId } from 'react';
import type { Profile } from '@/lib/journey';
import { cheeks, cloth, hairDye, skin } from '@/lib/wardrobe';
import s from './Mascot.module.css';

export type Pose =
  | 'stand'
  | 'wave'
  | 'point'
  | 'walk'
  | 'jump'
  | 'love'
  | 'map'
  | 'camera'
  | 'think'
  | 'phone'
  | 'travel'
  | 'star'
  | 'flag'
  | 'fly'
  | 'book'
  | 'happy'
  | 'sleep'
  | 'coffee'
  | 'banhmi'
  | 'pho'
  | 'lotus'
  | 'coconut'
  | 'lantern'
  | 'guitar'
  | 'laptop'
  | 'kite';
type Paint = (part: string) => string;

// The hat, face, shoulders and feet all use the same 240 × 310 space.
// Keeping joints in this space also keeps accessories registered during flight.
function Materials({ id, r }: { id: string; r: Profile }) {
  const fabric = cloth[r.coat],
    hair = hairDye[r.dye],
    base = skin[r.skin];
  return (
    <defs>
      <radialGradient id={id + 'face'} cx=".38" cy=".54" r=".62">
        <stop stopColor={base} />
        <stop offset=".48" stopColor={base} />
        <stop offset=".87" stopColor={'color-mix(in srgb,' + base + ' 80%, #805243)'} />
        <stop offset="1" stopColor={'color-mix(in srgb,' + base + ' 56%, #6e4637)'} />
      </radialGradient>
      <linearGradient id={id + 'shade'} x2="0" y2="1">
        <stop stopColor="#37160e" stopOpacity=".75" />
        <stop offset=".56" stopColor="#582615" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={id + 'hair'} cx=".36" cy=".27" r=".72">
        <stop stopColor={'color-mix(in srgb,' + hair + ' 65%, #ffebda)'} />
        <stop offset=".6" stopColor={hair} />
        <stop offset="1" stopColor={'color-mix(in srgb,' + hair + ' 57%, #190e0a)'} />
      </radialGradient>
      <radialGradient id={id + 'coat'} cx=".32" cy=".42" r=".77">
        <stop stopColor={'color-mix(in srgb,' + fabric + ' 86%, white)'} />
        <stop offset=".46" stopColor={fabric} />
        <stop offset="1" stopColor={'color-mix(in srgb,' + fabric + ' 40%, #05181b)'} />
      </radialGradient>
      <linearGradient id={id + 'silk'}>
        <stop stopColor="#cfa985" />
        <stop offset=".39" stopColor="#fff9ef" />
        <stop offset="1" stopColor="#cfb39e" />
      </linearGradient>
      <linearGradient id={id + 'gold'} x1="0" x2=".85" y2=".5">
        <stop stopColor="#c58a34" />
        <stop offset=".46" stopColor="#ffdf8a" />
        <stop offset="1" stopColor="#dda246" />
      </linearGradient>
      <linearGradient id={id + 'leaf'} x1="0" x2=".88" y2=".54">
        <stop stopColor="#edd1a1" />
        <stop offset=".39" stopColor="#fff4d9" />
        <stop offset=".82" stopColor="#fbe2c3" />
        <stop offset="1" stopColor="#e1bb86" />
      </linearGradient>
      <radialGradient id={id + 'under'}>
        <stop stopColor="#452110" />
        <stop offset=".84" stopColor="#95613c" />
        <stop offset="1" stopColor="#bd8c5f" />
      </radialGradient>
      <radialGradient id={id + 'heart'} cx=".3" cy=".2" r=".89">
        <stop stopColor="#ffb49e" />
        <stop offset=".48" stopColor="#fa6864" />
        <stop offset="1" stopColor="#bd3136" />
      </radialGradient>
      <pattern
        id={id + 'weave'}
        patternUnits="userSpaceOnUse"
        width="3"
        height="3"
        patternTransform="rotate(35)"
      >
        <path d="M0 0H3M0 1.5H3" stroke="#ffebcc" strokeWidth=".36" opacity=".14" />
        <path d="M1 0V3" stroke="#40261b" strokeWidth=".4" opacity=".18" />
      </pattern>
    </defs>
  );
}

function Hair({ r, p, back }: { r: Profile; p: Paint; back?: boolean }) {
  const cut = r.hair;
  if (!cut) return null;
  const fill = p('hair');
  if (back)
    return (
      <g fill={fill}>
        {cut === 2 || cut === 1 ? (
          <path
            d={
              cut === 1
                ? 'M56 105 Q39 67 75 38 Q133 -6 177 47 Q196 79 181 116 L174 104 H65Z'
                : 'M56 77 Q51 26 120 16 Q190 21 186 84 L191 146 Q123 159 50 146Z'
            }
          />
        ) : null}
        {cut === 3 || cut === 7 || cut === 8 ? (
          <path
            d={
              cut === 8
                ? 'M60 60 Q112 -15 177 50 C200 86 182 93 199 121 Q209 133 197 151 Q211 170 177 179 Q145 161 120 177 Q76 160 55 180 Q36 177 44 151 Q30 127 48 112Z'
                : 'M55 72 Q61 17 120 20 Q185 14 186 85 L193 172 Q155 196 64 174 L48 176Z'
            }
          />
        ) : null}
        {cut === 4 &&
          [63, 177].map((x) => (
            <g key={x} transform={r.hat === 1 ? undefined : 'translate(0 68)'}>
              <circle cx={x} cy="41" r="28" />
              <circle cx={x} cy="41" r="23" fill="none" stroke="#fff1" strokeWidth="3" />
            </g>
          ))}
        {cut === 5 && (
          <path
            d={
              r.hat === 1
                ? 'M142 44 C207 -17 204 74 210 128 Q214 148 194 149 Q186 129 166 108Z'
                : 'M147 101 Q205 81 198 152 Q181 164 164 132Z'
            }
          />
        )}
        {cut === 6 && r.hat === 1 && <ellipse cx="120" cy="25" rx="32" ry="24" />}
      </g>
    );
  const short = cut === 10;
  return (
    <g fill={fill}>
      <path
        d={
          cut === 2
            ? 'M54 113 Q38 17 118 17 Q202 15 184 122 L173 137 L167 70 L152 71 L149 53 L147 70 H124 L122 51 L119 70 H97 L96 59 L93 70 H74 L67 132Z'
            : short
              ? 'M58 103 Q45 72 55 60 L42 57 Q50 44 66 44 L55 36 Q85 23 100 30 Q124 5 151 22 L150 14 Q200 35 181 92 L163 61 C117 82 86 37 58 103Z'
              : cut === 1
                ? 'M57 112 C38 52 67 17 120 19 C162 12 199 49 182 119 L170 108 L163 59 Q139 84 78 74 L86 65 Q72 70 65 119Z'
                : cut === 7 || cut === 8 || cut === 9
                  ? 'M58 115 Q40 55 81 31 Q127 2 166 35 Q198 56 181 119 L170 108 Q172 77 123 49 Q100 71 76 77 L65 123Z'
                  : 'M58 106 C45 90 40 43 70 29 L62 27 Q105 5 134 20 Q159 16 170 26 L161 27 Q203 49 180 104 L168 78 L154 57 Q114 78 83 72 L100 59 Q72 64 58 106Z'
        }
      />
      <path
        d="M69 54 Q95 22 135 31 M90 47 Q113 29 143 36 M149 37 Q172 44 175 59"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".1"
        fill="none"
      />
      {cut === 9 &&
        [1, -1].map((side) => (
          <g key={side} transform={side < 0 ? 'translate(240) scale(-1 1)' : undefined}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse
                key={i}
                cx={63 - i * 2 + (i % 2) * 6}
                cy={119 + 10 * i}
                rx={12 - i}
                ry="11"
              />
            ))}
            <path d="M48 165 L38 176 L51 173 L62 181 L62 167Z" fill="#c84035" />
          </g>
        ))}
    </g>
  );
}

function Hat({ hat, p }: { hat: number; p: Paint }) {
  if (hat === 1) return null;
  if (hat === 4 || hat === 5)
    return (
      <g>
        <path
          d={
            hat === 4
              ? 'M53 72 Q53 10 120 9 Q187 10 187 72Z'
              : 'M52 74 Q65 8 162 11 Q197 13 202 58 L172 38 L185 70Z'
          }
          fill={hat === 4 ? p('coat') : p('heart')}
        />
        {hat === 4 &&
          [70, 92, 115, 138, 161].map((x) => (
            <path
              key={x}
              d={'M' + x + ' 61 Q' + x + ' 32 120 10'}
              fill="none"
              stroke="#fff4"
              strokeWidth="4"
            />
          ))}
        <circle cx={hat === 4 ? 120 : 201} cy={hat === 4 ? 13 : 60} r="13" fill={p('silk')} />
        <path
          d="M54 67 Q119 49 186 67"
          stroke={p('silk')}
          strokeWidth="21"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  if (hat === 3)
    return (
      <g>
        <path d="M53 59 L60 30 C69 7 173 7 180 30 L187 59Z" fill={p('coat')} />
        <path
          d="M54 54 Q120 40 186 54 L209 84 Q117 65 31 84Z"
          fill={p('coat')}
          stroke="#102a2d"
          strokeWidth="1"
        />
        <path
          d="M39 78 Q118 60 201 78 M45 71 Q122 54 195 71"
          fill="none"
          stroke="#fbdf99"
          strokeDasharray="2 2"
        />
        <path d="M120 27 L129 39 L120 44 L111 39Z" fill={p('gold')} />
      </g>
    );
  if (hat === 2)
    return (
      <g>
        <path d="M57 61 Q56 5 100 14 L137 15 Q182 6 183 61Z" fill={p('leaf')} />
        <path d="M59 41 Q119 29 181 41 L182 57 Q116 46 58 57Z" fill={p('coat')} />
        <path
          d="M21 89 Q41 43 120 48 Q199 43 219 89 Q125 65 21 89Z"
          fill={p('leaf')}
          stroke="#cf9e66"
        />
        <path
          d="M34 80 Q120 48 206 80 M44 72 Q120 43 196 72 M62 35 Q114 23 178 34"
          fill="none"
          stroke="#b07537"
          opacity=".4"
          strokeWidth="1.3"
        />
      </g>
    );
  const cone = 'M23 104 Q47 57 114 10 Q120 6 126 10 Q193 57 217 104 C190 47 50 47 23 104Z';
  return (
    <g>
      <path d={cone} fill={p('leaf')} stroke="#dcad78" strokeWidth="1" />
      <path d={cone} fill={p('weave')} />
      <g fill="none" stroke="#bb8f52" strokeWidth=".72" opacity=".4">
        {[44, 65, 88, 107, 120, 133, 152, 175, 196].map((x) => (
          <path key={x} d={'M120 9 L' + x + ' ' + (61 + (x - 120) ** 2 * 0.0035)} />
        ))}
        <path d="M94 25 Q120 19 146 25 M80 36 Q120 28 160 36 M65 49 Q120 36 175 49 M51 63 Q120 44 189 63" />
      </g>
      <path d="M23 104 C50 47 190 47 217 104" fill="none" stroke="#e4bd8e" strokeWidth="3" />
      <path d="M24 102 C52 45 188 45 216 102" fill="none" stroke="#fff4cb" strokeWidth="1.5" />
    </g>
  );
}

function Head({ r, p, pose }: { r: Profile; p: Paint; pose: Pose }) {
  const eyes =
    pose === 'sleep'
      ? 'M-8 0 Q0 10 8 0'
      : [
            'jump',
            'happy',
            'love',
            'star',
            'coffee',
            'banhmi',
            'pho',
            'lotus',
            'coconut',
            'guitar',
            'lantern',
            'kite',
          ].includes(pose)
        ? 'M-9 2 Q0 -10 9 2'
        : null;
  const glasses = r.accessory === 1 || r.accessory === 4;
  return (
    <g className={s.head}>
      {r.hat !== 1 && r.hat < 4 && (
        <ellipse
          cx="120"
          cy={r.hat === 0 ? 102 : 85}
          rx={r.hat === 3 ? 85 : 97}
          ry={r.hat === 0 ? 32 : 18}
          fill={p('under')}
          stroke="#d3ab7b"
          strokeWidth="2"
        />
      )}
      <Hair r={r} p={p} back />
      <ellipse cx="120" cy="85" rx="60" ry="55" fill={p('face')} />
      <ellipse cx="120" cy="85" rx="60" ry="55" fill={p('shade')} opacity={r.hat === 1 ? 0.3 : 1} />
      <g clipPath={r.hat === 1 ? undefined : 'inset(56px 0 0 0)'}>
        <Hair r={r} p={p} />
      </g>
      <g className={s.gaze}>
        {[91, 149].map((x) => (
          <g key={x} transform={'translate(' + x + ' 95)'}>
            {r.face !== 0 && (
              <ellipse
                cx={x < 120 ? -10 : 10}
                cy="14"
                rx="11"
                ry="5.5"
                opacity=".65"
                fill={cheeks[r.face]}
              />
            )}
            {eyes ? (
              <path d={eyes} fill="none" stroke="#261e19" strokeWidth="4.8" strokeLinecap="round" />
            ) : (
              <g className={s.eye}>
                <ellipse rx="6.9" ry="12.6" fill="#211b18" />
                <ellipse cx="-2" cy="-6" rx="1.8" ry="2.5" fill="#fff9e8" opacity=".84" />
              </g>
            )}
          </g>
        ))}
      </g>
      {glasses && (
        <g stroke="#332920" strokeWidth="3.6" fill={r.accessory === 1 ? '#e9fafc26' : '#24262a'}>
          {[91, 149].map((x) => (
            <g key={x}>
              <circle cx={x} cy="95" r="20" />
              <path
                d={'M' + (x - 13) + ' 93 q3 -10 12 -11'}
                stroke="#fff9"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          ))}
          <path d="M111 94 Q120 87 129 94 M71 91 L61 86 M169 91 L179 86" fill="none" />
        </g>
      )}
      <Hat hat={r.hat} p={p} />
      {r.accessory === 2 && (
        <g transform="translate(174 61)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cy="-11"
              rx="7.4"
              ry="10"
              transform={'rotate(' + a + ')'}
              fill={p('heart')}
            />
          ))}
          <circle r="7" fill={p('gold')} />
        </g>
      )}
    </g>
  );
}

function Embroidery({ p }: { p: Paint }) {
  // Twin roof, three arches and the river carried over from Thám Văn's tunic.
  return (
    <g stroke={p('gold')} strokeWidth="1.65" strokeLinejoin="round" fill="none">
      <path d="M119 249V227H156V249 M122 249V236 A4 4 0 0 1 130 236V246 M132 248V236 A5 5 0 0 1 142 236V247 M144 247V236 A4 4 0 0 1 152 236V246 M114 222 Q122 225 125 218H150 Q153 225 160 222 L157 226H118Z M126 218V209H149V218 M131 218V209 M137 218V209 M143 218V209 M122 205 Q128 207 132 201H143 Q147 207 153 205 Q152 210 122 208Z M137 201V196 M132 198H142" />
      <path d="M128 190H149 M135 186H149 Q147 177 142 182 Q138 178 135 186Z" fill={p('gold')} />
      {[0, 5, 10, 15].map((n) => (
        <path
          key={n}
          d={
            'M' +
            (81 + n) +
            ' 264 Q107 ' +
            (224 + n * 2.55) +
            ' ' +
            (132 - n) +
            ' 265 M' +
            (127 + n * 0.68) +
            ' 258 Q146 ' +
            (227 + n * 2) +
            ' ' +
            (159 - n * 0.45) +
            ' 252'
          }
        />
      ))}
      <path d="M91 243 Q103 230 117 242 M130 263 Q142 246 158 263 M137 264 Q144 256 151 264" />
    </g>
  );
}

function Body({ r, p }: { r: Profile; p: Paint }) {
  const n = r.outfit,
    gold = p('gold'),
    coat = p('coat');
  const short = [1, 5, 6].includes(n);
  const long =
    'M96 146 Q119 136 144 146 Q155 153 150 190 L163 265 Q120 272 77 265 L90 190 Q85 153 96 146Z';
  const robe = short
    ? 'M96 146 Q119 136 144 146 Q154 151 151 178 L157 222 Q120 229 83 222 L89 178 Q86 151 96 146Z'
    : long;
  return (
    <g>
      {!short && (
        <path
          d="M92 175 L61 263 L73 269 L91 213 L152 218 L167 269 L179 263 L148 175Z"
          fill={coat}
          stroke={gold}
          strokeWidth="1.4"
        />
      )}
      <path d={robe} fill={coat} />
      <path d={robe} fill={p('weave')} />
      <path
        d="M100 135 Q120 127 140 135 V147 L120 153 L100 147Z"
        fill={coat}
        stroke={gold}
        strokeWidth="1.5"
      />
      {n === 0 || n === 7 ? (
        <g>
          <path
            d="M101 137 Q117 141 120 151 Q99 153 90 190 L77 265 Q120 272 163 265 M120 151 Q125 140 139 137"
            stroke={gold}
            strokeWidth="1.7"
            fill="none"
          />
          <path
            d="M100 156 L110 162 M108 153 L115 156"
            stroke={gold}
            strokeWidth="3"
            strokeLinecap="round"
          />
          {n === 0 ? (
            <Embroidery p={p} />
          ) : (
            <g fill="#ffdfdb">
              {[
                [110, 182],
                [139, 206],
                [104, 232],
                [134, 248],
              ].map(([x, y]) => (
                <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
                  {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse key={a} transform={'rotate(' + a + ')'} rx="3.8" ry="6" cy="-5" />
                  ))}
                  <circle r="3" fill={gold} />
                </g>
              ))}
            </g>
          )}
        </g>
      ) : n === 1 || n === 5 ? (
        <g>
          {n === 5 && (
            <path
              d="M92 149 L102 138 L120 148 L138 138 L148 149 L136 163 L120 150 L104 163Z"
              fill={p('silk')}
            />
          )}
          <path
            d="M120 152 V225 M91 195 H110 V211 H91Z M130 195 H149 V211 H130Z"
            stroke="#fff7"
            fill="#fff1"
            strokeWidth="1.5"
          />
          {[164, 178, 192, 206].map((y) =>
            n === 1 ? (
              <path
                d={'M114 ' + y + 'h12'}
                stroke="#fceccb"
                strokeWidth="3"
                strokeLinecap="round"
                key={y}
              />
            ) : (
              <circle key={y} cx="125" cy={y} r="2" fill="#fdf2db" />
            ),
          )}
          {n === 5 && <path d="M83 218H157V227H83Z" fill="#55392c" stroke={gold} />}
        </g>
      ) : n === 6 ? (
        <g>
          <path d="M100 141 Q120 169 140 141" stroke={gold} strokeWidth="5" fill="none" />
          <path d="M120 166 L138 182 L120 196 L102 182Z" fill={gold} />
          <path
            d="M109 182L120 174L131 182M115 183L120 188L125 183"
            stroke={coat}
            fill="none"
            strokeWidth="3"
          />
        </g>
      ) : (
        <g>
          {n === 2 && (
            <path
              d="M101 139 L125 157 L140 139 L150 147 L136 187 L149 266 H94 L104 188 L90 147Z"
              fill="#b94734"
              stroke={gold}
              strokeWidth="4"
            />
          )}
          {n === 3 && (
            <g fill="none" stroke={gold}>
              {[21, 17, 13].map((rad) => (
                <circle cx="120" cy="182" r={rad} key={rad} strokeWidth="2" />
              ))}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <path
                  key={a}
                  d="M120 166L124 175L120 182L116 175Z"
                  transform={'rotate(' + a + ' 120 182)'}
                  fill={gold}
                />
              ))}
              <path
                d="M85 236L97 222L108 236L120 222L132 236L145 222L155 236 M80 258L120 233L160 258 M80 264L120 241L160 264"
                strokeWidth="3"
              />
            </g>
          )}
          {n !== 3 && (
            <>
              <path
                d="M96 145 L140 190 M144 145 L99 191"
                stroke={n === 9 ? '#249d97' : gold}
                strokeWidth="13"
              />
              <path d="M96 145 L140 190 M144 145 L99 191" stroke="#fff6cf" strokeWidth="2" />
              <path
                d="M86 190 Q120 196 154 190 M80 254 L158 254"
                stroke={n === 4 ? '#cf4934' : gold}
                strokeWidth="12"
                fill="none"
              />
              <path
                d="M82 245 L95 232 L107 245 L120 232 L133 245 L145 232 L157 245 M82 262H159"
                stroke={gold}
                strokeWidth="3"
                fill="none"
              />
              {n === 2 ? (
                <path
                  d="M119 193 Q82 165 93 202 L114 198 L101 246 L117 246 L121 203 L130 232 L143 226 L128 197 Q162 212 144 180Z"
                  fill={gold}
                />
              ) : (
                <>
                  <circle cx="120" cy="193" r="10" fill="#aa3929" stroke={gold} strokeWidth="4" />
                  {n === 8 ? (
                    <path d="M101 149 L77 260 M139 149 L163 260" stroke={gold} strokeWidth="10" />
                  ) : (
                    <path
                      d="M95 212H145 M93 221H147"
                      stroke="#fef2d2"
                      strokeWidth="3"
                      strokeDasharray={n === 9 ? '6 3' : '2 5'}
                    />
                  )}
                </>
              )}
            </>
          )}
        </g>
      )}
      {r.accessory === 3 && (
        <g>
          <path d="M95 147L155 216" stroke="#472a1d" strokeWidth="9" />
          <path d="M95 147L155 216" stroke="#b47843" strokeWidth="6" />
          <rect
            x="127"
            y="202"
            width="45"
            height="37"
            rx="9"
            fill="#74422f"
            stroke="#4e2d20"
            strokeWidth="2"
          />
          <path
            d="M127 215 Q150 229 172 215 V207 Q172 201 166 201H134Q127 201 127 207Z"
            fill="#b87742"
          />
          <rect x="146" y="217" width="8" height="9" rx="2" fill={gold} />
        </g>
      )}
    </g>
  );
}

// Isolate the existing embroidery for use as a material on the WebGL tunic.
export function Garment({profile:r}:{profile:Profile}){
  const id=useId().replace(/[^\w-]/g,'')+'-silk-';
  const short=[1,5,6].includes(r.outfit);
  return <svg aria-hidden width="320" height="448" viewBox={short?'84 139 72 85':'77 139 86 129'} preserveAspectRatio="none">
      <Materials id={id} r={r}/>
      <Body r={r} p={k=>'url(#'+id+k+')'}/>
    </svg>
}
function Keepsake({ p, n }: { p: Paint; n: number }) {
  // Attach at the wrist in the hand's local coordinate frame.
  const gold = p('gold');
  if (n === 1)
    return (
      <g>
        <path d="M0 4L-40 -22Q0 -73 40 -22Z" fill={p('leaf')} stroke={gold} strokeWidth="2" />
        {[-55, -33, -11, 11, 33, 55].map((a) => (
          <path
            key={a}
            d="M0 6V-42"
            stroke="#9b602e"
            transform={'rotate(' + a + ')'}
            strokeWidth="1.7"
          />
        ))}
        <path d="M-27 -14Q0 -47 27 -14" stroke={gold} fill="none" strokeWidth="4" />
      </g>
    );
  if (n === 2)
    return (
      <g>
        <path d="M0 0 H24 V17 M24 59V74" fill="none" stroke="#ab5322" strokeWidth="4" />
        <rect x="15" y="13" width="18" height="48" rx="3" fill={gold} />
        <ellipse cx="24" cy="37" rx="20" ry="21" fill={p('heart')} />
        <ellipse cx="24" cy="37" rx="10" ry="21" fill="none" stroke={gold} strokeWidth="2" />
      </g>
    );
  if (n === 3)
    return (
      <g>
        <path d="M0 16V-45" stroke="#b56e31" strokeWidth="5" />
        <path d="M-12 -15L0 -47L14 -15Z" fill="#dd5347" stroke={gold} strokeWidth="3" />
        <circle cy="-47" r="14" fill={p('leaf')} />
        <path d="M-14 -48 Q0 -63 14 -48 Q13 -70 0 -61 Q-13 -70 -14 -48" fill="#144c44" />
        <circle cy="-46" cx="-5" r="2" />
        <circle cx="5" cy="-46" r="2" />
      </g>
    );
  if (n === 4)
    return (
      <g>
        <path d="M0 17V-69" stroke="#9a5627" strokeWidth="4" />
        <path d="M1 -68L48 -52L1 -35Z" fill="#074439" stroke={gold} strokeWidth="2" />
        <circle cx="16" cy="-52" r="7" stroke={gold} fill="none" strokeWidth="3" />
      </g>
    );
  if (n === 5)
    return (
      <g>
        <rect
          x="-17"
          y="-24"
          width="48"
          height="30"
          rx="5"
          fill="#393738"
          stroke="#d8c6ad"
          strokeWidth="3"
        />
        <circle cx="8" cy="-9" r="13" fill="#163c3b" stroke="#d6d4cb" strokeWidth="4" />
        <circle cx="5" cy="-12" r="4" fill="#ebffff" />
      </g>
    );
  return null;
}

function Token({ pose, p }: { pose: Pose; p: Paint }) {
  switch (pose) {
    case 'map':
    case 'book':
      return (
        <g transform="translate(120 206)">
          <path
            d="M-40 -22L-12 -16 L14 -23 L40 -17 V21 L12 16 L-13 23 L-40 16Z"
            fill={pose === 'map' ? '#ffe3ac' : '#b64e40'}
            stroke="#b4783b"
            strokeWidth="2"
          />
          {pose === 'map' ? (
            <>
              <path
                d="M-29 6 Q-13 -16 -4 4 T23 0"
                stroke="#6c926b"
                strokeWidth="4"
                fill="none"
                strokeDasharray="5 3"
              />
              <path d="M15 4 Q-5 -20 15 -21 Q35 -20 15 4" fill="#df5940" />
              <circle cx="15" cy="-13" r="4" fill="white" />
            </>
          ) : (
            <path d="M0 -18V20 M-31 -8L-10 -4 M11 -5H31" stroke="#fff0c4" strokeWidth="3" />
          )}
        </g>
      );
    case 'love':
      return (
        <path
          d="M120 233 C107 220 65 193 94 176 Q107 168 120 184 Q133 168 146 176 C175 193 133 220 120 233Z"
          fill={p('heart')}
        />
      );
    case 'star':
      return (
        <path
          d="M120 163 L133 186 L159 190 L140 210 L144 236 L120 223 L96 236 L100 210 L81 190 L107 186Z"
          fill={p('gold')}
          stroke="#fbb13a"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      );
    case 'phone':
      return (
        <rect
          x="103"
          y="166"
          width="34"
          height="51"
          rx="7"
          fill="#185748"
          stroke="#928162"
          strokeWidth="2"
        />
      );
    case 'camera':
      return (
        <g transform="translate(111 191) scale(1.4)">
          <Keepsake n={5} p={p} />
        </g>
      );
    case 'coffee':
      return (
        <g transform="translate(120 202)">
          <path d="M-13 -15 L-10 20 Q0 24 10 20 L13 -15 Z" fill="#f7ead3" stroke="#6c4d39" strokeWidth="2" />
          <path d="M-11 -3 L-10 20 Q0 24 10 20 L11 -3 Z" fill="#4f2c1b" />
          <path d="M-10 10 L-9 20 Q0 24 9 20 L10 10 Z" fill="#efe2cc" opacity=".88" />
          <path d="M4 -27 L1 8" stroke="#c8d8dc" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'banhmi':
      return (
        <g transform="translate(120 202) rotate(-14)">
          <ellipse rx="24" ry="12" fill="#e5a75b" stroke="#96561c" strokeWidth="2" />
          <path d="M-14 -4 Q-8 -10 -2 -4 M0 -5 Q6 -11 12 -5 M-10 4 Q0 -1 12 4" stroke="#f7d598" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M-16 0 Q0 7 16 0" stroke="#47964d" strokeWidth="3" fill="none" />
        </g>
      );
    case 'pho':
      return (
        <g transform="translate(120 204)">
          <path d="M-24 -6 Q0 -10 24 -6 C24 16 14 24 0 24 C-14 24 -24 16 -24 -6 Z" fill="#fdf8ee" stroke="#2c5f78" strokeWidth="2" />
          <path d="M-19 2 Q0 8 19 2" stroke="#2c5f78" strokeWidth="2" fill="none" />
          <ellipse cy="-6" rx="22" ry="6" fill="#d9a156" />
          <path d="M-11 -6 Q-5 -11 0 -6 M3 -7 Q9 -11 14 -6" stroke="#3c8a47" strokeWidth="2.4" fill="none" />
          <path d="M-8 -19 Q-11 -25 -7 -30 M5 -19 Q2 -25 6 -30" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".8" />
        </g>
      );
    case 'lotus':
      return (
        <g transform="translate(120 198)">
          <path d="M0 -6 V30" stroke="#3c7a47" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M0 -30 C-10 -20 -12 -6 0 -4 C12 -6 10 -20 0 -30 Z" fill="#f792b2" stroke="#c9547b" strokeWidth="1.5" />
          <path d="M-16 -22 C-20 -10 -12 -3 0 -4 C-6 -12 -10 -18 -16 -22 Z" fill="#fbb6cc" stroke="#c9547b" strokeWidth="1.5" />
          <path d="M16 -22 C20 -10 12 -3 0 -4 C6 -12 10 -18 16 -22 Z" fill="#fbb6cc" stroke="#c9547b" strokeWidth="1.5" />
        </g>
      );
    case 'coconut':
      return (
        <g transform="translate(120 204)">
          <circle r="19" fill="#5da045" stroke="#346625" strokeWidth="2.2" />
          <ellipse cy="-12" rx="11" ry="4" fill="#f6f1e4" />
          <path d="M3 -13 L13 -31" stroke="#f0d27a" strokeWidth="3.2" strokeLinecap="round" />
        </g>
      );
    case 'guitar':
      return (
        <g transform="translate(120 203) rotate(-26)">
          <ellipse cx="-8" cy="2" rx="17" ry="15" fill="#c77838" stroke="#703812" strokeWidth="2" />
          <ellipse cx="7" cy="2" rx="12" ry="11" fill="#c77838" stroke="#703812" strokeWidth="2" />
          <circle cx="-6" cy="2" r="5" fill="#4f2710" />
          <rect x="14" y="-2" width="28" height="7" rx="2" fill="#5e3219" />
          <path d="M-24 -22 L-24 -34 L-16 -36 L-16 -24" stroke="#184e43" strokeWidth="2.4" fill="none" />
          <circle cx="-27" cy="-21" r="3" fill="#184e43" />
          <circle cx="-19" cy="-23" r="3" fill="#184e43" />
        </g>
      );
    case 'laptop':
      return (
        <g transform="translate(120 208)">
          <rect x="-24" y="-20" width="48" height="28" rx="4" fill="#d9dfe3" stroke="#53636c" strokeWidth="2" />
          <circle cx="0" cy="-6" r="3.5" fill="#0d5b49" />
          <path d="M-30 9 H30 L34 16 H-34 Z" fill="#adb8bf" stroke="#53636c" strokeWidth="2" />
        </g>
      );
    case 'kite':
      return (
        <g transform="translate(120 198)">
          <path d="M0 10 L-10 34" stroke="#785e43" strokeWidth="2" />
          <g transform="translate(18 -38) rotate(14)">
            <path d="M0 -24 L18 0 L0 24 L-18 0 Z" fill="#e85d44" stroke="#9e3222" strokeWidth="2" />
            <path d="M0 -24 L18 0 L0 0 Z" fill="#f7c845" />
            <path d="M-18 0 L0 0 L0 24 Z" fill="#328e8a" />
            <path d="M0 24 Q-8 38 6 48 T-2 68" stroke="#f7c845" strokeWidth="2.5" fill="none" />
          </g>
        </g>
      );
  }
}

function MascotArt({
  profile: r,
  pose = 'stand',
  crop = 'full',
  still = false,
}: {
  profile: Profile;
  pose?: Pose;
  crop?: 'head' | 'body' | 'full';
  still?: boolean;
}) {
  const id = useId().replace(/[^\w-]/g, '') + '-';
  const p: Paint = (k) => 'url(#' + id + k + ')';
  const moving = ['fly', 'jump', 'walk'].includes(pose);
  const holding = [
    'love',
    'camera',
    'star',
    'book',
    'map',
    'phone',
    'coffee',
    'banhmi',
    'pho',
    'lotus',
    'coconut',
    'guitar',
    'laptop',
    'kite',
  ].includes(pose);
  const busy = (side: number) => (side === 1 ? r.prop !== 0 : r.accessory === 5);
  const wide = ['jump', 'fly', 'happy'].includes(pose);
  const prop = r.prop || (pose === 'flag' ? 4 : pose === 'lantern' ? 2 : 0);
  const quiet = still || r.motion === 'still' || r.motion === 'hidden';
  const legs = [-1, 1].map((side) => {
    const angle = moving ? -side * (pose === 'walk' ? 14 : side < 0 ? 24 : 9) : 0;
    return (
      <g key={side} style={{ transform: 'rotate(' + angle + 'deg)' }} className={s.leg}>
        <g transform={side === 1 ? 'translate(240) scale(-1 1)' : undefined}>
          <path
            d="M113 268 Q82 265 79 293 Q80 303 116 299 Q120 289 113 268Z"
            fill={p('silk')}
            stroke="#93705a"
          />
          <path d="M79 292 Q101 297 117 292 V299 Q93 304 79 298Z" fill="#39271f" />
          <path
            d="M86 209L76 284Q94 288 120 286V209Z"
            fill={r.outfit === 5 ? '#333749' : r.outfit === 2 ? '#843e32' : p('silk')}
            stroke="#96725b"
            strokeWidth=".6"
          />
          {r.outfit === 6 && <path d="M84 217H120V249L81 247Z" fill="#b88c62" />}
        </g>
      </g>
    );
  });
  const arm = (side: number) => {
    const raised = side === -1 && pose === 'wave';
    const item = side === 1 && prop;
    const bag = side === -1 && (r.accessory === 5 || pose === 'travel');
    const tilt = bag
      ? 32
      : raised
        ? 122
        : item
          ? 45
          : side === 1 && pose === 'point'
            ? 94
            : wide
              ? pose === 'fly'
                ? 84
                : 108
              : pose === 'walk'
                ? side < 0
                  ? 46
                  : 13
                : 24;
    const x = 120 + side * 24;
    return (
      <g transform={'translate(' + x + ' 158)'}>
        <g className={s.arm} style={{ transform: 'rotate(' + -side * tilt + 'deg)' }}>
          <g className={raised && !bag ? s.wave : undefined}>
            <ellipse cy="70" rx="11" ry="14" fill={p('face')} />
            <path d="M-12 1Q0 -15 12 1L15 62Q0 66 -15 62Z" fill={p('coat')} stroke="#0c221b38" />
            <path
              d="M-15 59Q0 63 15 59 M-13 53Q-5 42 -3 49 Q0 39 4 49 Q8 42 13 53 Q0 49 -13 53Z"
              stroke={p('gold')}
              strokeWidth="1.5"
              fill="none"
            />
            {(item || bag) && (
              <g transform={'translate(0 72) rotate(' + side * tilt + ')'}>
                {item ? (
                  <Keepsake n={prop} p={p} />
                ) : (
                  <>
                    <path d="M-18 22Q0 -19 18 22" stroke="#875331" strokeWidth="4" fill="none" />
                    <rect
                      x="-24"
                      y="17"
                      width="48"
                      height="47"
                      rx="5"
                      fill={p('leaf')}
                      stroke="#ba8b51"
                      strokeWidth="2"
                    />
                    <path
                      d="M-16 38L0 28L16 38Z M-10 41V53M10 41V53M0 41V53 M-14 55H14"
                      fill="#ae7737"
                      stroke="#ae7737"
                      strokeWidth="3"
                    />
                  </>
                )}
              </g>
            )}
          </g>
        </g>
      </g>
    );
  };
  return (
    <svg
      className={s.art}
      aria-hidden="true"
      focusable="false"
      data-pose={pose}
      data-quiet={quiet}
      data-soft={r.motion === 'soft'}
      viewBox={
        crop === 'head' ? '15 0 210 154' : crop === 'body' ? '42 138 156 169' : '0 0 240 310'
      }
    >
      <Materials id={id} r={r} />
      {pose === 'fly' && (
        <g className={s.mist}>
          <path
            d="M36 290 C9 293 10 269 30 270 C24 250 56 242 65 262 C78 249 94 272 81 280 Q141 293 204 269 Q164 305 36 290Z"
            fill={p('silk')}
            stroke="#edcc93"
            strokeWidth="2"
          />
          <path
            d="M29 280 C14 266 58 263 47 278 Q38 284 38 275 M58 279 Q93 292 159 284"
            stroke="#c78b41"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )}
      <g className={s.spine}>
        {crop !== 'head' && (
          <>
            {legs}
            <Body r={r} p={p} />
          </>
        )}
        <Head r={r} pose={pose} p={p} />
        {r.accessory >= 6 && (
          <g
            stroke={['#ba3044', '#4385ad', '#e09a24'][r.accessory - 6]}
            strokeWidth="17"
            strokeLinecap="round"
            fill="none"
          >
            <path d="M88 140 Q120 157 152 140 M139 146 L154 190 M131 152 L137 177" />
            <path
              d="M87 142 Q120 158 153 142 M143 185 L159 180 M127 170 L144 168"
              stroke="#fff5da"
              strokeWidth="3"
              strokeDasharray="5 4"
            />
          </g>
        )}
        {crop !== 'head' && (
          <>
            {(!holding || busy(-1)) && arm(-1)}
            {(!holding || busy(1)) && arm(1)}
          </>
        )}
        {holding && crop !== 'head' && (
          <g>
            {[-1, 1].map((side) => (
              <g key={side} transform={'translate(' + (120 + side * 26) + ' 158)'}>
                {!busy(side) && (
                  <path
                    d={'M0 -5 q' + side * 26 + ' 12 ' + side * 20 + ' 54 l' + -side * 22 + ' -2 Z'}
                    fill={p('coat')}
                  />
                )}
              </g>
            ))}
            <Token pose={pose === 'camera' && prop === 5 ? 'star' : pose} p={p} />
            {[-1, 1].map((side) =>
              busy(side) ? null : (
                <g key={side} transform={'translate(' + (120 + side * 37) + ' 207)'}>
                  <ellipse rx="12" ry="14" fill={p('coat')} />
                  <ellipse cx={-side * 8} rx="11" ry="10" fill={p('face')} />
                </g>
              ),
            )}
          </g>
        )}
        {(pose === 'wave' || pose === 'happy' || pose === 'jump' || pose === 'fly') && (
          <g className={s.spark} fill={p('gold')}>
            <path d="M34 28Q35 42 45 43Q35 44 34 58Q33 44 23 43Q33 42 34 28 M198 7Q199 18 207 19Q199 20 198 31Q197 20 189 19Q197 18 198 7 M213 27L217 33L213 40L209 33Z" />
          </g>
        )}
        {pose === 'think' && (
          <text x="188" y="51" fontSize="51" fontWeight="800" fill="#10614e">
            ?
          </text>
        )}
        {pose === 'sleep' && (
          <text x="181" y="48" fontWeight="800" fontSize="26" fill="#427a8c">
            z Z
          </text>
        )}
      </g>
    </svg>
  );
}
export default memo(MascotArt);

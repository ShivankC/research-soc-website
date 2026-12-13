// Each path runs in writing order. Repeated letters share a stroke sequence.
const e = 'M0 0 C29 -11 23 -27 10 -17 C-5 -6 -4 24 30 -1'
const h = 'M0 2 C27 -20 49 -64 31 -53 C21 -47 10 -11 1 12 C15 -11 38 -33 29 -9 C22 9 21 20 44 -1'
const s = 'M0 0 Q11 -11 15 -22 C8 -13 26 -2 12 9 C3 16 -4 8 3 6 Q13 12 29 -1'
const strokes: [number, number, string][] = [
  [0, 62, 'M9 -32 C-2 -67 64 -31 77 -52'],
  [0, 62, 'M46 -45 C36 -27 32 16 14 12 Q5 10 10 2 Q16 -4 17 3'],
  [50, 62, h], [94, 61, e],
  [142, 61, 'M42 -46 Q32 -29 17 11'],
  [142, 61, 'M6 -25 C-3 -49 75 -69 69 -41 C66 -25 39 -18 29 -18 C58 -20 40 25 75 0'],
  [217, 61, e], [247, 60, s], [276, 59, e],
  [306, 58, 'M28 -15 C25 -32 -8 0 3 10 Q10 17 30 -19 Q11 31 42 0'],
  [348, 58, 'M0 0 Q11 -10 12 -19 L2 11 C11 -5 17 -21 25 -19 Q21 -9 33 -12'],
  [380, 58, 'M22 -12 C29 -34 -3 -13 2 6 Q7 19 35 -1'],
  [415, 57, h],
  [4, 144, 'M49 -51 Q39 -29 27 12'],
  [4, 144, 'M10 -29 C-1 -54 77 -80 81 -44 C86 1 11 29 9 7 C8 -3 34 -5 52 5 Q68 13 86 0'],
  [90, 144, e], [120, 143, s],
  [149, 142, 'M0 0 C29 -28 44 -65 28 -54 Q19 -48 0 12'],
  [149, 142, 'M6 -4 C24 -29 47 -23 12 -3 C29 -8 11 37 74 1'],
]

export function DeskTitle() {
  return (
    <h1 aria-label="The Research Desk">
      <svg className="desk-script" viewBox="0 0 466 168" aria-hidden="true">
        {strokes.map(([x, y, d], index) => (
          <g key={index} transform={`translate(${x} ${y})`}>
            {/* A slanted, broad nib leaves a wider line on the downstroke. */}
            {[-2, -1, 0, 1, 2].map(offset => (
              <path key={offset} data-nib={offset === 0 || undefined} transform={`translate(${offset} ${offset * -.45})`} d={d} pathLength="1" />
            ))}
          </g>
        ))}
      </svg>
    </h1>
  )
}

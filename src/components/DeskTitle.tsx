// The title is set in the display serif. The fountain pen inks the flourish beneath it on arrival:
// each <g> is one pen stroke, drawn in order (see FountainPen).
const strokes: [number, number, string][] = [
  // A long, slightly rising underline that starts under "Desk" and lifts into a small loop.
  [2, 14, 'M0 4 C38 9 92 6 150 1 C196 -3 236 -2 262 3 C282 7 286 15 274 15 C262 15 266 1 292 -3'],
  // A short second rule, as if the writer underlined it twice.
  [30, 22, 'M0 0 C40 3 90 2 132 -1'],
]

export function DeskTitle() {
  return (
    <>
      <h1 aria-label="The Research Desk"><span aria-hidden="true">The Research <br />Desk</span></h1>
      <svg className="desk-script desk-flourish" viewBox="0 0 300 30" aria-hidden="true">
        {strokes.map(([x, y, d], index) => (
          <g key={index} transform={`translate(${x} ${y})`}>
            {/* A slanted, broad nib leaves a wider line on the downstroke. */}
            {[-1, -.5, 0, .5, 1].map(offset => (
              <path key={offset} data-nib={offset === 0 || undefined} transform={`translate(${offset} ${offset * -.45})`} d={d} pathLength="1" />
            ))}
          </g>
        ))}
      </svg>
      <p className="paper-subtitle">A place to follow a question.</p>
    </>
  )
}

const range = n => Array.from({ length: n }, (_, i) => i);

const Lamp = ({ x }) => (
  <g transform={`translate(${x} 270)`}>
    <circle className="halo" cy="8" r="34" fill="url(#lamp)" />
    <path d="M-2 18h4v97h-4zM-7 115h14v7h-14zM-9 0h18l-4 18h-10zM-11 0l11-10 11 10z" fill="#05070d" />
    <path d="M-5 3h10l-2 12h-6z" fill="#ffd57e" />
  </g>
);

const Bridge = ({ x }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M0 320V190h8v-18l6-20 6 20h8v-30l8-22 8 22v30h8v-20l6 20v18h-4v130z" fill="#141c33" />
    {range(8).map(i => <rect key={i} className="win" style={{ '--i': i }} x={i % 2 ? 36 : 18} y={200 + Math.floor(i / 2) * 24} width="5" height="11" rx="2.5" fill="#ffd27a" />)}
  </g>
);

export default function London() {
  return (
    <div className="scene" aria-hidden="true">
      <div className="moon" />
      <svg className="city" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax meet">
        <defs><radialGradient id="lamp"><stop offset="0" stopColor="#ffcf70" stopOpacity=".8" /><stop offset="1" stopColor="#ffcf70" stopOpacity="0" /></radialGradient></defs>
        {/* distant rooftops and dome */}
        {[-1600, -800, 0, 800, 1600].map(x => <path key={x} transform={`translate(${x} 0)`} fill="#1d2747" d="M0 320V260h50v-20h40v35h50v-50h15v-12h8v12h15v50h90v-30h50v30h60v-25q35-55 70 0v25h80v-40h45v40h90v-30h60v30h70v-45h60v90z" />)}
        <g className="tower">
        {/* clock tower */}
        <path fill="#141c33" d="M235 320V150h-6v-55h6V70l8-8 12-50 12 50 8 8v25h6v55h-6v170z" />
        {range(5).map(i => <path key={i} d={`M${240 + i * 8} 158V315`} stroke="#c9a24a" strokeOpacity=".25" />)}
        <circle cx="255" cy="122" r="21" fill="#fff0bd" stroke="#c9a24a" strokeWidth="3" />
        <path d="M255 122V111" stroke="#241808" strokeWidth="3" />
        <path className="hand" d="M255 122V105" stroke="#241808" strokeWidth="1.8" />
        </g>
        <g className="bridge">
        <Bridge x={470} /><Bridge x={566} />
        <path d="M520 215h46M400 300q45-10 88-90M714 300q-65-10-104-90" stroke="#4c6a93" strokeWidth="4" fill="none" />
        </g>
        {/* embankment, bus, lamps */}
        <path fill="#0a0e1c" d="M-2000 318h4800v14h-4800z" />
        <Lamp x={215} /><Lamp x={420} /><Lamp x={600} />
        {/* river and reflections */}
        <path fill="#0b1530" d="M-2000 332h4800v88h-4800z" />
        {range(46).map(i => <path key={i} className="ripple" style={{ '--i': i }} d={`M${(i * 97) % 790} ${340 + (i * 31) % 75}h${10 + (i % 4) * 8}`} stroke={i % 3 ? '#c9a24a' : '#8fb0d8'} strokeWidth="2" />)}
      </svg>
      <div className="fog" /><div className="fog two" />
    </div>
  );
}
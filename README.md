# BEE Lab — Three-Phase Star/Delta Calculator and Simulator

Static HTML/CSS/JavaScript course-based project. No packages or backend required.

## Run locally
Double-click `index.html` to open the project in your browser. No Python, Node.js, or installation is needed. For localhost, optionally use the VS Code Live Server extension.

## Deploy to Vercel
Upload this directory to a Git repository and import it in Vercel. Choose Other as the framework preset, leave build command unset and use the repository root as the output (static files). No environment variables needed.

## Files
- index.html: page structure, theory, diagrams and simulator controls
- style.css: responsive visual design
- script.js: calculation engine, input validation, canvas animations

## Verification examples
415 V line voltage, 20 ohms per phase, 0.8 lagging PF:
- Star: phase voltage 239.60 V, line/phase current 11.98 A, active power 6.889 kW.
- Delta: phase voltage 415 V, phase current 20.75 A, line current 35.94 A, active power 20.667 kW.
- Leading load reverses reactive power sign.

The model assumes balanced sinusoidal steady-state loads and positive RYB sequence. Phasor and waveform lengths are normalized for clarity; actual RMS magnitudes appear in the results. Animation speed is deliberately slowed. This is an educational calculator, not a transient solver.

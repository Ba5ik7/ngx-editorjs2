// Figma layer order and bounds relative to the illustration frame. The light
// and dark exports share geometry, so the full composition scales as a unit.
interface Layer {
  file: string;
  inset: string;
  rotate?: string;
}

export const illustrations: Record<'academy' | 'rewind', Layer[]> = {
  academy: [
    { file: 'flight-trail', inset: '13.04% 47.052% 53.242% 17.742%' },
    { file: 'lower-hardcover', inset: '63.097% 11.937% 7.019% 14.177%' },
    { file: 'upper-hardcover', inset: '56.798% 10.038% 12.899% 11.768%' },
    { file: 'open-book-binding', inset: '51.39% 12.445% 19.304% 11.065%' },
    { file: 'left-page', inset: '47.209% 50.571% 25.069% 11.951%' },
    { file: 'right-page', inset: '47.619% 13.849% 25.069% 49.189%' },
    { file: 'lifting-page', inset: '30.077% 33.648% 26.377% 49.198%' },
    { file: 'paper-airplane', inset: '12.656% 16.582% 58.956% 41.412%' },
  ],
  rewind: [
    { file: 'surrounding-lightning', inset: '7.609% 73.102% 58.049% 9.822%' },
    { file: 'checkerboard-patch', inset: '11.252% 9.548% 63.42% 70.541%', rotate: '14deg' },
    { file: 'memphis-accents', inset: '4.775% 3.454% 8.088% 3.373%' },
    { file: 'stars', inset: '4.028% 3.363% 17.498% 4.913%' },
    { file: 'computer-foot', inset: '62.198% 35.067% 26.278% 37.347%', rotate: '-8deg' },
    { file: 'computer-case', inset: '12.475% 26.698% 32.305% 26.408%', rotate: '-8deg' },
    { file: 'screen', inset: '18.783% 39.207% 50.563% 29.587%', rotate: '-8deg' },
    { file: 'front-controls', inset: '51.921% 38.049% 42.637% 32.044%', rotate: '-8deg' },
    { file: 'keyboard-cable', inset: '64.783% 29.588% 23.913% 57.418%' },
    { file: 'keyboard', inset: '72.221% 32.484% 11.251% 21.484%', rotate: '-8deg' },
    { file: 'floppy-disk', inset: '58.256% 11.046% 14.346% 68.086%', rotate: '13deg' },
    { file: 'foreground-sparkles', inset: '58.694% 34.993% 2.824% 19.738%' },
  ],
};

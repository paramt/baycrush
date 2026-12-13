const paths = {
  play: 'M3 1h3v2h3v2h3v2h3v2h-3v2H9v2H6v2H3z',
  pause: 'M3 2h4v12H3zm7 0h4v12h-4z',
  sound:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v6h-2zm2-3h2v2h-2zm2 2h2v8h-2zm-2 8h2v2h-2z',
  muted:'M1 6h3V4h2V2h2v12H6v-2H4v-2H1zm9-1h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
  settings:'M6 0h4v2h2V1h2v1h1v2h-1v2h2v4h-2v2h1v2h-1v1h-2v-1h-2v2H6v-2H4v1H2v-1H1v-2h1v-2H0V6h2V4H1V2h1V1h2v1h2zM6 5h4v1h1v4h-1v1H6v-1H5V6h1z',
  close:'M2 1h2v2h2v2h4V3h2V1h2v1h1v2h-2v2h-2v4h2v2h2v2h-1v1h-2v-2h-2v-2H6v2H4v2H2v-1H1v-2h2v-2h2V6H3V4H1V2h1z',
  gamepad:'M2 3h2V2h5v1h4V2h5v1h2v3h1v4h1v4h-4v-1h-2v-2H6v2H4v1H0v-4h1V6h1zM5 4v2H3v2h2v2h2V8h2V6H7V4zm9 3v2h2V7zm3-2v2h2V5z',
  home:'M7 1h2v1h2v2h2v2h2v2h-2v7H9v-5H7v5H3V8H1V6h2V4h2V2h2z',
  retry:'M1 2h2v3h1V3h2V2h6v1h2v2h1v7h-2v2h-2v1H5v-2H3v-2h3v1h5v-1h1V6h-1V5H7v1H5v1h3v2H1Z',
  fullscreen:'M1 2h6v2H3v3H1zm8 0h6v5h-2V4H9zM1 9h2v3h4v2H1zm12 0h2v5H9v-2h4z',
  pin:'M5 1h6v1h2v2h1v6h-2v2h-2v2H9v2H7v-2H6v-2H4v-2H2V4h1V2h2zM6 5h4v4H6z',
  check:'M1 7h2v2h2v2h2V9h2V7h2V5h2V3h2v4h-2v2h-2v2H9v2H7v2H5v-2H3v-2H1z'
}
export const icon = name => '<svg aria-hidden="true" viewBox="0 0 '+(name==='gamepad'?'22':'16')+' 16"><path fill="currentColor" fill-rule="evenodd" d="'+paths[name]+'"/></svg>'

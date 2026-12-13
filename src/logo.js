// Hand-drawn block lettering with worn corners and a shallow extruded edge.
const letters = {
  B:'M0 0H8V1H9V5H8V6H9V10H8V11H0Z M3.2 2.4V4.3H5.8V2.4Z M3.2 6.7V8.6H5.8V6.7Z',
  A:'M0 11V2H1V1H2V0H7V1H8V2H9V11H5.8V8H3.2V11Z M3.2 3V5.4H5.8V3Z',
  Y:'M0 0H3.3V4H5.7V0H9V5H8V6H7V7H6.15V11H2.85V7H2V6H1V5H0Z',
  C:'M1 0H8V1H9V4H5.8V2.8H3.2V8.2H5.8V7H9V10H8V11H1V10H0V1H1Z',
  R:'M0 0H8V1H9V6H7.8V7H8.6V8.7H9.5V11H5.8V9.1H5V7.4H3.2V11H0Z M3.2 2.6V4.9H5.8V2.6Z',
  U:'M0 0H3.2V8.2H5.8V0H9V10H8V11H1V10H0Z',
  S:'M1 0H9V2.7H3.2V4H8V5H9V10H8V11H0V8.25H5.8V6.88H1V5.9H0V1H1Z',
  H:'M0 0H3.2V4H5.8V0H9V11H5.8V7H3.2V11H0Z'
}

export function logo() {
  const word = Array.from('BAYCRUSH', (c,i)=>
    '<path d="'+letters[c]+'" transform="translate('+(i*9.92)+' 0)"/>').join('')
  return `<svg viewBox="-.2 -.2 79 12.8" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd">
    <defs><g id="face">${word}</g></defs>
    <g fill="#382e27">
      <use href="#face" y="1.33"/>
      <use href="#face" y="1"/>
    </g>
    <g fill="#a68564">
      <use href="#face" y=".98"/>
      <use href="#face" y=".55"/>
    </g>
    <use href="#face" y=".15" fill="#e3cfaa"/>
    <use href="#face" fill="#fff4d9"/>
    <path fill="#e7d6b9" d="M2 9h1v2H2zm8 0h1v1h-1zM27 1h.9v.8H27zm5 8h1v1.9h-1zM50 0h1v1h-1zm17 6h1v1h-1zM76 10h1v1h-1z"/>
  </svg>`
}

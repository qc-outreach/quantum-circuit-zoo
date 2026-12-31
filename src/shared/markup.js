'use strict';
// Shared text and SVG notation. The rules directory loads the equation renderer.
const INK = '#163f40';
const XML = 'http://www.w3.org/2000/svg';
function esc(s) {
  return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
// Keep powers readable in plain-text descriptions and raise the whole
// exponent in SVG. Allow a grouped numerator such as (p−1)/2.
const circuitPower=/\^\(((?:[^()]|\([^()]*\))+)\)/g;
// Apply only to text nodes containing mathematical notation.
function inlineNotation(value){
  if(typeof zooMath!=='undefined'&&String(value).includes('[['))return zooMath.html(String(value));
  return esc(value).replace(circuitPower,'<sup>$1</sup>')
    .replace(/𝔽_d\b/gu,'𝔽<sub>d</sub>')
    .replace(/\ba_([yz])(?=[YZ]|\b)/g,'a<sub>$1</sub>');
}

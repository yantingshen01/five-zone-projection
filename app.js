'use strict';
const $=id=>document.getElementById(id), each=(query,fn)=>document.querySelectorAll(query).forEach(fn);
const paths={
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 cloud:'M6 18.5a4.6 4.6 0 0 1-.4-9.2A6.6 6.6 0 0 1 18.4 9a4.8 4.8 0 0 1-.4 9.5Z',
 external:'M9 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-4M14 3h7v7M21 3 11 13',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M9 9a3 3 0 0 1 6 0c0 2.8-3 2.5-3 5m0 3v.25',
 import:'M12 15V2m-5 5 5-5 5 5M3 14v5q0 2 2 2h14q2 0 2-2v-5',
 star:'M12 2 15.1 8.5 22.2 9.4 17 14.5 18.3 21.6 12 18.2 5.7 21.6 7 14.5 1.8 9.4 8.9 8.5Z',
 shuffle:'M3 5h2c6 0 8 14 14 14h2m-3-3 3 3-3 3M3 19h2c2.3 0 4-2.3 5.4-4.6M14 8c1.6-2.2 3.2-3 5-3h2m-3-3 3 3-3 3',
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 mouse:'M5 9a7 7 0 1 1 14 0v6a7 7 0 0 1-14 0zM12 6v4',
 tilt:'M21 19H3L15 3M12 19a9 9 0 0 0-3.6-7.2',
 dots:'M5 12h.1m6.9 0h.1m6.9 0h.1',
 undo:'M9 5 3 11l6 6m-6-6h12a6 6 0 0 1 6 6v2',
 photos:'M5 17V4q0-1 1-1h15q1 0 1 1v12q0 1-1 1ZM2 7v12q0 2 2 2h13M6 15l5-5 3 3 3-3 4 4M15 7h.35',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 save:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 share:'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 map:'M5 3.8Q12 -.6 19 3.8Q12 5.6 5 3.8ZM3.5 5.2Q12 7.2 20.5 5.2Q21.6 6.5 22.2 8Q12 10 1.8 8Q2.4 6.5 3.5 5.2ZM1.3 9.6Q12 11.6 22.7 9.6Q23.4 12 22.7 14.4Q12 12.4 1.3 14.4Q.6 12 1.3 9.6ZM3.5 18.8Q12 16.8 20.5 18.8Q21.6 17.5 22.2 16Q12 14 1.8 16Q2.4 17.5 3.5 18.8ZM5 20.2Q12 24.6 19 20.2Q12 18.4 5 20.2Z',
 globe:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2c-6 4-6 16 0 20 6-4 6-16 0-20Z',
 lens:'M2 12Q12 -4 22 12Q12 28 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 image:'M4 4H20Q22 4 22 6V18Q22 20 20 20H4Q2 20 2 18V6Q2 4 4 4ZM3 18L9 12L13 16L17 11L22 16M8 8v.8',
 play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',pause:'M5 4h4v16H5zM15 4h4v16h-4z',
 reset:'M3 4v6h6M4 9a9 9 0 1 1 0 7',
 prev:'M15 5L8 12 15 19',next:'M9 5L16 12 9 19',
 options:'M3 7h4m6 0h8M3 17h8m6 0h4M13 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M17 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
 shrink:'M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6',
 zone:'M2 4H22V20H2ZM2 5Q12 14 22 5M2 19Q12 10 22 19',
 grid:'M3 3H21V21H3ZM9 3V21M15 3V21M3 9H21M3 15H21',
 pin:'M20 10Q20 16 12 22Q4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6',
 tiles:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 close:'M5 5 19 19M19 5 5 19',check:'M4 12 9 17 20 6'
};
function icon(k){
 const style=k==='map'?'fill="currentColor" stroke="none"':['play','pause'].includes(k)?'fill="currentColor"':'fill="none"';
 return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'" '+style+'/></svg>';
}
each('[data-icon]',b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
// Draw the shape choices from the same five-zone geometry as the main view.
const miniature=shape=>shape===100?"<svg viewBox=\"0 0 64 38\" aria-hidden=\"true\" stroke=\"currentColor\" fill=\"none\" stroke-linejoin=\"round\"><path d=\"M32.00 2.00L36.24 2.00L40.64 2.00L43.99 2.00L47.00 2.00L50.90 2.00L55.22 2.00L59.31 2.00L62.00 2.00L62.00 3.51L62.00 5.24L62.00 6.74L62.00 8.04L62.00 9.19L62.00 10.25L62.00 11.24L62.00 12.19L62.00 13.10L62.00 13.98L62.00 14.85L62.00 15.69L62.00 16.53L62.00 17.36L62.00 18.18L62.00 19.00L62.00 19.82L62.00 20.64L62.00 21.47L62.00 22.31L62.00 23.15L62.00 24.02L62.00 24.90L62.00 25.81L62.00 26.76L62.00 27.75L62.00 28.81L62.00 29.96L62.00 31.26L62.00 32.76L62.00 34.49L62.00 36.00L59.31 36.00L55.22 36.00L50.90 36.00L47.00 36.00L43.99 36.00L40.64 36.00L36.24 36.00L32.00 36.00L32.00 36.00L27.76 36.00L23.36 36.00L20.01 36.00L17.00 36.00L13.10 36.00L8.78 36.00L4.69 36.00L2.00 36.00L2.00 34.49L2.00 32.76L2.00 31.26L2.00 29.96L2.00 28.81L2.00 27.75L2.00 26.76L2.00 25.81L2.00 24.90L2.00 24.02L2.00 23.15L2.00 22.31L2.00 21.47L2.00 20.64L2.00 19.82L2.00 19.00L2.00 18.18L2.00 17.36L2.00 16.53L2.00 15.69L2.00 14.85L2.00 13.98L2.00 13.10L2.00 12.19L2.00 11.24L2.00 10.25L2.00 9.19L2.00 8.04L2.00 6.74L2.00 5.24L2.00 3.51L2.00 2.00L4.69 2.00L8.78 2.00L13.10 2.00L17.00 2.00L20.01 2.00L23.36 2.00L27.76 2.00L32.00 2.00Z\" stroke-width=\"1.6\" fill=\"currentColor\" fill-opacity=\".06\"/><path d=\"M32.00 32.58L30.68 32.82L29.24 32.92L27.73 32.90L26.22 32.73L24.77 32.46L23.40 32.08L22.20 31.64L21.04 31.10L19.92 30.48L18.88 29.79L17.94 29.05L17.11 28.28L16.42 27.50L15.85 26.73L15.38 25.97L14.99 25.22L14.67 24.45L14.41 23.69L14.19 22.91L14.02 22.13L13.89 21.35L13.80 20.57L13.75 19.78L13.74 19.00L13.75 18.22L13.80 17.43L13.89 16.65L14.02 15.87L14.19 15.09L14.41 14.31L14.67 13.55L14.99 12.78L15.38 12.03L15.85 11.27L16.42 10.50L17.11 9.72L17.94 8.95L18.88 8.21L19.92 7.52L21.04 6.90L22.20 6.36L23.40 5.92L24.77 5.54L26.22 5.27L27.73 5.10L29.24 5.08L30.68 5.18L32.00 5.42M32.00 32.58L30.82 32.26L29.78 31.85L28.88 31.40L28.10 30.90L27.45 30.37L26.92 29.81L26.48 29.26L26.09 28.72L25.75 28.21L25.44 27.70L25.17 27.20L24.92 26.68L24.62 25.99L24.35 25.29L24.12 24.61L23.92 23.95L23.76 23.31L23.62 22.67L23.51 22.05L23.42 21.43L23.35 20.82L23.30 20.21L23.27 19.60L23.26 19.00L23.27 18.40L23.30 17.79L23.35 17.18L23.42 16.57L23.51 15.95L23.62 15.33L23.76 14.69L23.92 14.05L24.12 13.39L24.35 12.71L24.62 12.01L24.92 11.32L25.17 10.80L25.44 10.30L25.75 9.79L26.09 9.28L26.48 8.74L26.92 8.19L27.45 7.63L28.10 7.10L28.88 6.60L29.78 6.15L30.82 5.74L32.00 5.42M32.00 32.58L32.00 32.02L32.00 31.45L32.00 30.88L32.00 30.31L32.00 29.74L32.00 29.17L32.00 28.65L32.00 28.16L32.00 27.67L32.00 27.19L32.00 26.72L32.00 26.24L32.00 25.59L32.00 24.92L32.00 24.27L32.00 23.64L32.00 23.03L32.00 22.44L32.00 21.85L32.00 21.27L32.00 20.70L32.00 20.13L32.00 19.56L32.00 19.00L32.00 18.44L32.00 17.87L32.00 17.30L32.00 16.73L32.00 16.15L32.00 15.56L32.00 14.97L32.00 14.36L32.00 13.73L32.00 13.08L32.00 12.41L32.00 11.76L32.00 11.28L32.00 10.81L32.00 10.33L32.00 9.84L32.00 9.35L32.00 8.83L32.00 8.26L32.00 7.69L32.00 7.12L32.00 6.55L32.00 5.98L32.00 5.42M32.00 32.58L33.18 32.26L34.22 31.85L35.12 31.40L35.90 30.90L36.55 30.37L37.08 29.81L37.52 29.26L37.91 28.72L38.25 28.21L38.56 27.70L38.83 27.20L39.08 26.68L39.38 25.99L39.65 25.29L39.88 24.61L40.08 23.95L40.24 23.31L40.38 22.67L40.49 22.05L40.58 21.43L40.65 20.82L40.70 20.21L40.73 19.60L40.74 19.00L40.73 18.40L40.70 17.79L40.65 17.18L40.58 16.57L40.49 15.95L40.38 15.33L40.24 14.69L40.08 14.05L39.88 13.39L39.65 12.71L39.38 12.01L39.08 11.32L38.83 10.80L38.56 10.30L38.25 9.79L37.91 9.28L37.52 8.74L37.08 8.19L36.55 7.63L35.90 7.10L35.12 6.60L34.22 6.15L33.18 5.74L32.00 5.42M32.00 32.58L33.32 32.82L34.76 32.92L36.27 32.90L37.78 32.73L39.23 32.46L40.60 32.08L41.80 31.64L42.96 31.10L44.08 30.48L45.12 29.79L46.06 29.05L46.89 28.28L47.58 27.50L48.15 26.73L48.62 25.97L49.01 25.22L49.33 24.45L49.59 23.69L49.81 22.91L49.98 22.13L50.11 21.35L50.20 20.57L50.25 19.78L50.26 19.00L50.25 18.22L50.20 17.43L50.11 16.65L49.98 15.87L49.81 15.09L49.59 14.31L49.33 13.55L49.01 12.78L48.62 12.03L48.15 11.27L47.58 10.50L46.89 9.72L46.06 8.95L45.12 8.21L44.08 7.52L42.96 6.90L41.80 6.36L40.60 5.92L39.23 5.54L37.78 5.27L36.27 5.10L34.76 5.08L33.32 5.18L32.00 5.42M32.00 36.00L27.42 35.49L25.81 34.98L24.79 34.49L24.07 33.98L23.61 33.47L23.37 32.98L23.31 32.52L23.40 32.08L23.62 31.68L23.95 31.30L24.35 30.97L24.81 30.67L25.30 30.41L25.82 30.18L26.36 29.99L26.92 29.81L27.49 29.67L28.07 29.54L28.67 29.43L29.29 29.34L29.93 29.27L30.60 29.21L31.29 29.18L32.00 29.17L32.71 29.18L33.40 29.21L34.07 29.27L34.71 29.34L35.33 29.43L35.93 29.54L36.51 29.67L37.08 29.81L37.64 29.99L38.18 30.18L38.70 30.41L39.19 30.67L39.65 30.97L40.05 31.30L40.38 31.68L40.60 32.08L40.69 32.52L40.63 32.98L40.39 33.47L39.93 33.98L39.21 34.49L38.19 34.98L36.58 35.49L32.00 36.00M2.00 36.00L6.43 32.94L8.84 31.58L10.60 30.71L12.11 30.04L13.50 29.49L14.78 29.02L15.98 28.62L17.11 28.28L18.20 27.98L19.24 27.71L20.24 27.48L21.22 27.28L22.17 27.10L23.10 26.94L24.02 26.80L24.92 26.68L25.81 26.58L26.69 26.49L27.57 26.41L28.45 26.35L29.33 26.31L30.21 26.27L31.11 26.25L32.00 26.24L32.89 26.25L33.79 26.27L34.67 26.31L35.55 26.35L36.43 26.41L37.31 26.49L38.19 26.58L39.08 26.68L39.98 26.80L40.90 26.94L41.83 27.10L42.78 27.28L43.76 27.48L44.76 27.71L45.80 27.98L46.89 28.28L48.02 28.62L49.22 29.02L50.50 29.49L51.89 30.04L53.40 30.71L55.16 31.58L57.57 32.94L62.00 36.00M2.00 19.00L3.56 19.00L5.11 19.00L6.63 19.00L8.13 19.00L9.59 19.00L11.01 19.00L12.40 19.00L13.74 19.00L15.03 19.00L16.29 19.00L17.51 19.00L18.70 19.00L19.86 19.00L21.01 19.00L22.14 19.00L23.26 19.00L24.37 19.00L25.47 19.00L26.56 19.00L27.66 19.00L28.75 19.00L29.83 19.00L30.92 19.00L32.00 19.00L33.08 19.00L34.17 19.00L35.25 19.00L36.34 19.00L37.44 19.00L38.53 19.00L39.63 19.00L40.74 19.00L41.86 19.00L42.99 19.00L44.14 19.00L45.30 19.00L46.49 19.00L47.71 19.00L48.97 19.00L50.26 19.00L51.60 19.00L52.99 19.00L54.41 19.00L55.87 19.00L57.37 19.00L58.89 19.00L60.44 19.00L62.00 19.00M2.00 2.00L6.43 5.06L8.84 6.42L10.60 7.29L12.11 7.96L13.50 8.51L14.78 8.98L15.98 9.38L17.11 9.72L18.20 10.02L19.24 10.29L20.24 10.52L21.22 10.72L22.17 10.90L23.10 11.06L24.02 11.20L24.92 11.32L25.81 11.42L26.69 11.51L27.57 11.59L28.45 11.65L29.33 11.69L30.21 11.73L31.11 11.75L32.00 11.76L32.89 11.75L33.79 11.73L34.67 11.69L35.55 11.65L36.43 11.59L37.31 11.51L38.19 11.42L39.08 11.32L39.98 11.20L40.90 11.06L41.83 10.90L42.78 10.72L43.76 10.52L44.76 10.29L45.80 10.02L46.89 9.72L48.02 9.38L49.22 8.98L50.50 8.51L51.89 7.96L53.40 7.29L55.16 6.42L57.57 5.06L62.00 2.00M32.00 2.00L27.42 2.51L25.81 3.02L24.79 3.51L24.07 4.02L23.61 4.53L23.37 5.02L23.31 5.48L23.40 5.92L23.62 6.32L23.95 6.70L24.35 7.03L24.81 7.33L25.30 7.59L25.82 7.82L26.36 8.01L26.92 8.19L27.49 8.33L28.07 8.46L28.67 8.57L29.29 8.66L29.93 8.73L30.60 8.79L31.29 8.82L32.00 8.83L32.71 8.82L33.40 8.79L34.07 8.73L34.71 8.66L35.33 8.57L35.93 8.46L36.51 8.33L37.08 8.19L37.64 8.01L38.18 7.82L38.70 7.59L39.19 7.33L39.65 7.03L40.05 6.70L40.38 6.32L40.60 5.92L40.69 5.48L40.63 5.02L40.39 4.53L39.93 4.02L39.21 3.51L38.19 3.02L36.58 2.51L32.00 2.00\" stroke-width=\"1.05\" opacity=\".85\"/></svg>":"<svg viewBox=\"0 0 64 38\" aria-hidden=\"true\" stroke=\"currentColor\" fill=\"none\" stroke-linejoin=\"round\"><path d=\"M32.00 2.00L38.46 2.24L42.62 2.74L44.98 3.18L46.85 3.63L48.82 4.21L50.73 4.90L52.69 5.76L54.30 6.62L55.35 7.27L56.08 7.77L56.79 8.31L57.50 8.91L58.18 9.56L58.84 10.26L59.47 11.03L60.02 11.81L60.45 12.52L60.86 13.33L61.24 14.24L61.58 15.34L61.79 16.27L61.92 17.23L61.98 18.12L62.00 19.00L61.98 19.88L61.92 20.77L61.79 21.73L61.58 22.66L61.24 23.76L60.86 24.67L60.45 25.48L60.02 26.19L59.47 26.97L58.84 27.74L58.18 28.44L57.50 29.09L56.79 29.69L56.08 30.23L55.35 30.73L54.30 31.38L52.69 32.24L50.73 33.10L48.82 33.79L46.85 34.37L44.98 34.82L42.62 35.26L38.46 35.76L32.00 36.00L32.00 36.00L25.54 35.76L21.38 35.26L19.02 34.82L17.15 34.37L15.18 33.79L13.27 33.10L11.31 32.24L9.70 31.38L8.65 30.73L7.92 30.23L7.21 29.69L6.50 29.09L5.82 28.44L5.16 27.74L4.53 26.97L3.98 26.19L3.55 25.48L3.14 24.67L2.76 23.76L2.42 22.66L2.21 21.73L2.08 20.77L2.02 19.88L2.00 19.00L2.02 18.12L2.08 17.23L2.21 16.27L2.42 15.34L2.76 14.24L3.14 13.33L3.55 12.52L3.98 11.81L4.53 11.03L5.16 10.26L5.82 9.56L6.50 8.91L7.21 8.31L7.92 7.77L8.65 7.27L9.70 6.62L11.31 5.76L13.27 4.90L15.18 4.21L17.15 3.63L19.02 3.18L21.38 2.74L25.54 2.24L32.00 2.00Z\" stroke-width=\"1.6\" fill=\"currentColor\" fill-opacity=\".06\"/><path d=\"M32.00 32.58L30.68 32.82L29.24 32.92L27.73 32.90L26.22 32.73L24.77 32.46L23.40 32.08L22.22 31.61L21.10 31.03L20.01 30.42L18.98 29.76L18.02 29.04L17.17 28.28L16.46 27.51L15.87 26.74L15.38 25.98L14.97 25.22L14.64 24.45L14.38 23.69L14.16 22.91L13.98 22.13L13.85 21.35L13.77 20.57L13.74 19.78L13.74 19.00L13.74 18.22L13.77 17.43L13.85 16.65L13.98 15.87L14.16 15.09L14.38 14.31L14.64 13.55L14.97 12.78L15.38 12.02L15.87 11.26L16.46 10.49L17.17 9.72L18.02 8.96L18.98 8.24L20.01 7.58L21.10 6.97L22.22 6.39L23.40 5.92L24.77 5.54L26.22 5.27L27.73 5.10L29.24 5.08L30.68 5.18L32.00 5.42M32.00 32.58L30.82 32.26L29.78 31.85L28.88 31.40L28.10 30.90L27.45 30.37L26.92 29.81L26.48 29.26L26.09 28.73L25.76 28.21L25.46 27.70L25.17 27.17L24.90 26.60L24.63 25.97L24.37 25.30L24.14 24.62L23.93 23.95L23.76 23.31L23.62 22.67L23.51 22.05L23.42 21.43L23.35 20.82L23.30 20.21L23.27 19.60L23.26 19.00L23.27 18.40L23.30 17.79L23.35 17.18L23.42 16.57L23.51 15.95L23.62 15.33L23.76 14.69L23.93 14.05L24.14 13.38L24.37 12.70L24.63 12.03L24.90 11.40L25.17 10.83L25.46 10.30L25.76 9.79L26.09 9.27L26.48 8.74L26.92 8.19L27.45 7.63L28.10 7.10L28.88 6.60L29.78 6.15L30.82 5.74L32.00 5.42M32.00 32.58L32.00 32.02L32.00 31.45L32.00 30.88L32.00 30.31L32.00 29.74L32.00 29.17L32.00 28.65L32.00 28.16L32.00 27.67L32.00 27.19L32.00 26.69L32.00 26.15L32.00 25.56L32.00 24.93L32.00 24.28L32.00 23.65L32.00 23.03L32.00 22.44L32.00 21.85L32.00 21.27L32.00 20.70L32.00 20.13L32.00 19.56L32.00 19.00L32.00 18.44L32.00 17.87L32.00 17.30L32.00 16.73L32.00 16.15L32.00 15.56L32.00 14.97L32.00 14.35L32.00 13.72L32.00 13.07L32.00 12.44L32.00 11.85L32.00 11.31L32.00 10.81L32.00 10.33L32.00 9.84L32.00 9.35L32.00 8.83L32.00 8.26L32.00 7.69L32.00 7.12L32.00 6.55L32.00 5.98L32.00 5.42M32.00 32.58L33.18 32.26L34.22 31.85L35.12 31.40L35.90 30.90L36.55 30.37L37.08 29.81L37.52 29.26L37.91 28.73L38.24 28.21L38.54 27.70L38.83 27.17L39.10 26.60L39.37 25.97L39.63 25.30L39.86 24.62L40.07 23.95L40.24 23.31L40.38 22.67L40.49 22.05L40.58 21.43L40.65 20.82L40.70 20.21L40.73 19.60L40.74 19.00L40.73 18.40L40.70 17.79L40.65 17.18L40.58 16.57L40.49 15.95L40.38 15.33L40.24 14.69L40.07 14.05L39.86 13.38L39.63 12.70L39.37 12.03L39.10 11.40L38.83 10.83L38.54 10.30L38.24 9.79L37.91 9.27L37.52 8.74L37.08 8.19L36.55 7.63L35.90 7.10L35.12 6.60L34.22 6.15L33.18 5.74L32.00 5.42M32.00 32.58L33.32 32.82L34.76 32.92L36.27 32.90L37.78 32.73L39.23 32.46L40.60 32.08L41.78 31.61L42.90 31.03L43.99 30.42L45.02 29.76L45.98 29.04L46.83 28.28L47.54 27.51L48.13 26.74L48.62 25.98L49.03 25.22L49.36 24.45L49.62 23.69L49.84 22.91L50.02 22.13L50.15 21.35L50.23 20.57L50.26 19.78L50.26 19.00L50.26 18.22L50.23 17.43L50.15 16.65L50.02 15.87L49.84 15.09L49.62 14.31L49.36 13.55L49.03 12.78L48.62 12.02L48.13 11.26L47.54 10.49L46.83 9.72L45.98 8.96L45.02 8.24L43.99 7.58L42.90 6.97L41.78 6.39L40.60 5.92L39.23 5.54L37.78 5.27L36.27 5.10L34.76 5.08L33.32 5.18L32.00 5.42M32.00 36.00L27.42 35.49L25.81 34.98L24.79 34.49L24.07 33.98L23.61 33.47L23.37 32.98L23.31 32.52L23.40 32.08L23.62 31.68L23.95 31.30L24.35 30.97L24.81 30.67L25.30 30.41L25.82 30.18L26.36 29.99L26.92 29.81L27.49 29.67L28.07 29.54L28.67 29.43L29.29 29.34L29.93 29.27L30.60 29.21L31.29 29.18L32.00 29.17L32.71 29.18L33.40 29.21L34.07 29.27L34.71 29.34L35.33 29.43L35.93 29.54L36.51 29.67L37.08 29.81L37.64 29.99L38.18 30.18L38.70 30.41L39.19 30.67L39.65 30.97L40.05 31.30L40.38 31.68L40.60 32.08L40.69 32.52L40.63 32.98L40.39 33.47L39.93 33.98L39.21 34.49L38.19 34.98L36.58 35.49L32.00 36.00M9.70 31.38L10.58 30.87L11.48 30.43L12.37 30.02L13.28 29.64L14.21 29.27L15.16 28.92L16.15 28.59L17.17 28.28L18.18 27.98L19.18 27.71L20.17 27.46L21.15 27.24L22.11 27.05L23.06 26.88L23.99 26.73L24.90 26.60L25.79 26.49L26.68 26.39L27.55 26.32L28.43 26.26L29.32 26.21L30.21 26.18L31.10 26.16L32.00 26.15L32.90 26.16L33.79 26.18L34.68 26.21L35.57 26.26L36.45 26.32L37.32 26.39L38.21 26.49L39.10 26.60L40.01 26.73L40.94 26.88L41.89 27.05L42.85 27.24L43.83 27.46L44.82 27.71L45.82 27.98L46.83 28.28L47.85 28.59L48.84 28.92L49.79 29.27L50.72 29.64L51.63 30.02L52.52 30.43L53.42 30.87L54.30 31.38M2.00 19.00L3.56 19.00L5.11 19.00L6.63 19.00L8.13 19.00L9.59 19.00L11.01 19.00L12.40 19.00L13.74 19.00L15.03 19.00L16.29 19.00L17.51 19.00L18.70 19.00L19.86 19.00L21.01 19.00L22.14 19.00L23.26 19.00L24.37 19.00L25.47 19.00L26.56 19.00L27.66 19.00L28.75 19.00L29.83 19.00L30.92 19.00L32.00 19.00L33.08 19.00L34.17 19.00L35.25 19.00L36.34 19.00L37.44 19.00L38.53 19.00L39.63 19.00L40.74 19.00L41.86 19.00L42.99 19.00L44.14 19.00L45.30 19.00L46.49 19.00L47.71 19.00L48.97 19.00L50.26 19.00L51.60 19.00L52.99 19.00L54.41 19.00L55.87 19.00L57.37 19.00L58.89 19.00L60.44 19.00L62.00 19.00M9.70 6.62L10.58 7.13L11.48 7.57L12.37 7.98L13.28 8.36L14.21 8.73L15.16 9.08L16.15 9.41L17.17 9.72L18.18 10.02L19.18 10.29L20.17 10.54L21.15 10.76L22.11 10.95L23.06 11.12L23.99 11.27L24.90 11.40L25.79 11.51L26.68 11.61L27.55 11.68L28.43 11.74L29.32 11.79L30.21 11.82L31.10 11.84L32.00 11.85L32.90 11.84L33.79 11.82L34.68 11.79L35.57 11.74L36.45 11.68L37.32 11.61L38.21 11.51L39.10 11.40L40.01 11.27L40.94 11.12L41.89 10.95L42.85 10.76L43.83 10.54L44.82 10.29L45.82 10.02L46.83 9.72L47.85 9.41L48.84 9.08L49.79 8.73L50.72 8.36L51.63 7.98L52.52 7.57L53.42 7.13L54.30 6.62M32.00 2.00L27.42 2.51L25.81 3.02L24.79 3.51L24.07 4.02L23.61 4.53L23.37 5.02L23.31 5.48L23.40 5.92L23.62 6.32L23.95 6.70L24.35 7.03L24.81 7.33L25.30 7.59L25.82 7.82L26.36 8.01L26.92 8.19L27.49 8.33L28.07 8.46L28.67 8.57L29.29 8.66L29.93 8.73L30.60 8.79L31.29 8.82L32.00 8.83L32.71 8.82L33.40 8.79L34.07 8.73L34.71 8.66L35.33 8.57L35.93 8.46L36.51 8.33L37.08 8.19L37.64 8.01L38.18 7.82L38.70 7.59L39.19 7.33L39.65 7.03L40.05 6.70L40.38 6.32L40.60 5.92L40.69 5.48L40.63 5.02L40.39 4.53L39.93 4.02L39.21 3.51L38.19 3.02L36.58 2.51L32.00 2.00\" stroke-width=\"1.05\" opacity=\".85\"/></svg>";
each('[data-shape]',b=>b.insertAdjacentHTML('afterbegin',miniature(+b.dataset.shape)));
const on=(id,fn)=>$(id).onclick=fn;
let timer;
function dismissToast(){clearTimeout(timer);$('toast').hidden=true}
function toast(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(dismissToast,2500)}
const view=$('view'),port=$('port'),body=document.body;
const st={photo:'world',shape:0,front:143.287,tilt:0,yaw:143.287,pitch:0,fov:72,rect:false,names:false,grid:true,zones:true,wire:false,travel:null};
const fileURL=key=>window.embedded?.[key]||key;
let gpu,photo,mode=0,autoplay=false,raf=0,lastFrame=0,sequence=0,exporting=false;
const home=id=>id==='world'?143.287:initialFront(id);
function fresh(){leveling=null;st.front=st.yaw=home(st.photo);st.pitch=st.tilt=0;st.fov=72;stopJourney();clearZoom();updateHint();invalidate()}
function setMesh(){st.rect=st.shape===100}
function invalidate(){if(!raf)raf=requestAnimationFrame(draw)}
// Keep temporary visibility out of the persistent layer switches, practice
// snapshots and exports. A new drag can reverse a fade before it finishes.
const fadeMs=300,restMs=90;
function makeLineFade(){
 let from=1,to=1,stamp=0,duration=fadeMs;
 function sample(time){
  if(from===to)return to;
  const t=clamp((time-stamp)/duration,0,1);
  if(t===1)return to;
  return from+(to-from)*curve(t);
 }
 return (time,next,since=time,span=fadeMs)=>{
  if(next!==to){
   from=sample(since);to=next;stamp=since;duration=span;
  }
  const value=sample(time);
  if(value!==to)invalidate();
  return value;
 };
}
const zoneFade=makeLineFade(),gridFade=makeLineFade();
let lastLineMove=-Infinity;
const oneDecimal=Object.fromEntries(['en','zh-CN','ja','es'].map(lang=>[lang,new Intl.NumberFormat(lang,{minimumFractionDigits:1,maximumFractionDigits:1})]));
const decimal=n=>oneDecimal[uiLang].format(n);
function draw(time){
 raf=0;
 if(!photo||!gpu)return;
 dragIntro.advance(time);
 advanceLevel(time);
 advanceJourney(time);
 if(autoplay){
  const step=10*clamp((time-lastFrame)/1000,0,.08);
  if(mode===0)st.front=turn(st.front+step);
  if(mode!==0||st.travel)st.yaw=turn(st.yaw+step);
  invalidate();
 }
 lastFrame=time;
 const width=port.clientWidth,height=port.clientHeight;
 if(!width||!height)return;
 const ratio=mode===0&&!st.travel?16/9:mode===2?2:width/height;
 // Give diagonal hairlines more than one sample on a standard-density
 // display. Keep the original pixel budget for photos and for the roll.
 const density=st.wire&&mode===0&&!st.travel?Math.max(1.6,devicePixelRatio):devicePixelRatio;
 const w=Math.round(Math.min(width*Math.min(2.5,density*zoom),1600,1600*ratio)),h=Math.round(w/ratio);
 if(view.width!==w||view.height!==h){view.width=w;view.height=h}
 setMesh();
 const dragging=!st.wire&&(dragIntro.dragging||start?.moved||pinch?.moved);
 const lineOpacity=zoneFade(time,dragging?0:1);
 // Allow brief gaps between pointer events, including on slow touch screens.
 // Include that grace period in the 300 ms from last movement to clear.
 const held=dragging&&!dragIntro.dragging;
 const restStart=lastLineMove+restMs;
 const resting=held&&time>=restStart;
 const gridLineOpacity=resting?gridFade(time,0,restStart,fadeMs-restMs):gridFade(time,dragging ? .5 : 1);
 if(held&&!resting&&st.grid)invalidate();
 gpu.render(view,mode,{...st,lineOpacity,gridLineOpacity});
 dragIntro.position();
 const [a,b]=mode===0?chartToWorld(0,0,st.travel?{front:st.travel.yaw,tilt:st.travel.pitch}:st):chartToWorld(0,0,{front:st.yaw,tilt:st.pitch});
 const angle=st.photo==='world'?msg(a<0?'west':'east',{n:decimal(Math.abs(a))}):msg('heading',{n:decimal(Math.round((a+360)*10)%3600/10)});
 const bearing=mode===2?'2 : 1':angle;
 const pitch=mode===2?Math.round(100*zoom)+'%':msg('tilt',{n:Math.round(b)});
 if($('bearing').textContent!==bearing)$('bearing').textContent=bearing;
 if($('angle').textContent!==pitch)$('angle').textContent=pitch;
 const shift='calc(50% - '+((a*3.2)%48).toFixed(2)+'px) bottom';
 document.querySelector('.scale').style.backgroundPosition=shift+', '+shift;
 $('less').disabled=mode===2?zoom<=1:mode===0&&!journey.active&&zoom<=1;
 $('more').disabled=mode===2?zoom>=4:mode===1&&st.fov<=25.01;
}
function updateHint(){
 const touch=matchMedia('(pointer:coarse)').matches;
 const short=msg(mode===1?(touch?'tapUnfold':'unfold'):(touch?'tapLook':'look'));
 const gesture=msg(touch?'pinch':'wheel');
 $('guide').textContent=(mode===3?msg('drag'):mode===2?gesture:msg('drag')+' · '+gesture)+' · '+short;
 $('shortGuide').textContent=short;
}
let previousLabels=null;
function hasLabels(){
 return st.grid||st.zones||(st.photo==='world'&&mode===0&&st.names);
}
function labelControl(){
 const button=$('guides'),visible=hasLabels();
 button.hidden=st.wire;
 button.textContent=visible?msg('hideLabels'):msg('showLabels');
 button.title=button.textContent+' (G)';
 button.setAttribute('aria-label',button.textContent);
}
on('guides',()=>{
 if(st.wire||mode===2||mode===3)return;
 if(hasLabels()){
  previousLabels={grid:st.grid,zones:st.zones,names:st.names};
  Object.assign(st,{zones:false,grid:false,names:false});
 }else{
  const labels=previousLabels||{grid:true,zones:true,names:false};
  if(!labels.grid&&!labels.zones&&(mode!==0||st.photo!=='world'))Object.assign(st,{grid:true,zones:true,names:labels.names});
  else Object.assign(st,labels);
  previousLabels=null;
 }
 sync();
});
function play(v){
 autoplay=v&&mode!==2;
 lastFrame=performance.now();invalidate();
}
let displayedScene;
function sync(){
 window.mapUsage?.refresh();
 body.dataset.view=mode;
 const world=st.photo==='world', camera=mode===1||mode===3;
 each('[data-mode]',b=>{b.hidden=!world&&b.dataset.mode==='3';b.setAttribute('aria-pressed',+b.dataset.mode===mode)});
 $('outlineControls').hidden=mode!==0&&mode!==1;
 $('shapeControls').hidden=mode!==0;
 $('names').hidden=!world||mode!==0;
 $('rawControls').hidden=mode!==2;
 $('cameraControls').hidden=!camera;
 $('return').hidden=!mode;
 $('centerText').textContent=world?msg('centerWorld'):msg('centerScene');
 $('up').textContent=world?msg('north'):msg('up');$('flat').textContent=world?msg('equator'):msg('level');$('down').textContent=world?msg('south'):msg('down');
 $('less').hidden=$('more').hidden=document.querySelector('.actions .line').hidden=mode===3;
 $('panelTitle').textContent=[msg('panelMap'),msg('panelView'),msg('panelImage'),msg('panelGlobe')][mode];
 favoriteState();
 updateHint();
 labelControl();practice.observe('view');
 $('view').setAttribute('aria-label',catalogue[st.photo].title+' · '+[msg('modeMap'),msg('modeView'),msg('modeImage'),msg('modeGlobe')][mode]);
 for(const id of ['grid','zones','wire','names'])$(id).setAttribute('aria-pressed',st[id]);
 for(const id of ['grid','zones','names'])$(id).disabled=st.wire;
 each('[data-shape]',b=>{const active=st.shape===+b.dataset.shape;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)});
 if(displayedScene!==st.photo){
  $('name').textContent=$('name').title=catalogue[st.photo].title;
  each('[data-id]',b=>b.setAttribute('aria-pressed',b.dataset.id===st.photo));
  displayedScene=st.photo;
 }
 invalidate();
}
function switchMode(next,aim){
 leveling=null;
 if(next===3&&st.photo!=='world')next=0;
 play(false);clearZoom();
 if(aim){[st.yaw,st.pitch]=aim;st.fov=72}
 else if((next===1||next===3)&&(mode===0||mode===2)&&!st.travel){
  if(next===1){st.yaw=st.front;st.pitch=st.tilt;st.fov=72}
  else [st.yaw,st.pitch]=chartToWorld(0,0,st);
 }
 if(next===0&&(mode===3||mode===1)&&!journey.active){st.front=st.yaw;st.tilt=0}
 mode=next;stopJourney();sync();
}
each('[data-mode]',b=>b.onclick=()=>switchMode(+b.dataset.mode));
function shapeTo(n){st.shape=n===100?100:0;setMesh();sync()}
each('[data-shape]',b=>b.onclick=()=>shapeTo(+b.dataset.shape));
for(const id of ['grid','zones','wire','names'])on(id,()=>{
 if(['grid','zones','names'].includes(id))previousLabels=null;
 st[id]=!st[id];setMesh();sync();
});
for(const [id,angle] of [['up',90],['flat',0],['down',-90]])on(id,()=>{leveling=null;play(false);st.pitch=angle;invalidate()});
on('reverse',()=>{play(false);st.yaw=turn(st.yaw+180);invalidate()});
on('center',()=>{st.front=st.yaw;st.tilt=0;switchMode(0)});on('enter',()=>switchMode(1));on('return',()=>switchMode(0));
on('shufflePhoto',()=>shufflePhoto());
function show(id){play(false);dismissToast();$(id).showModal()}
on('info',practice.help);on('help',()=>{$('settings').close();practice.help()});on('options',()=>show('settings'));
each('.close',b=>b.onclick=()=>b.closest('dialog').close());
each('dialog',d=>d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)d.close()}));
// Keep one canonical order for the reel, the full album and keyboard navigation.
const featured=['world',library.register('sepulchral_chapel_rotunda'),'chapel'];
const priority=['venice','shanghai_bund','umhlanga_sunrise','alps_field'];
const order=[...new Set([...featured,...priority,...Object.keys(catalogue)])];
function placeAfterFeatured(list,node){
 const anchor=list.querySelector('[data-id="'+featured.at(-1)+'"]');
 (anchor.closest('.scene-item')||anchor).after(node);
}
function insertScene(id){
 if(featured.includes(id))return;
 const existing=order.indexOf(id);
 if(existing>0)order.splice(existing,1);
 order.splice(featured.length,0,id);
}
const groups={
 '全部':null,
 '自然':['rainforest_trail','umhlanga_sunrise','snowy_forest_path_01','alps_field','blue_grotto','autumn_forest_04','rogland_clear_night'],
 '城市':['shanghai_bund','venice','xiequ_yuan','cobblestone_street_night','canary_wharf','quattro_canti'],
 '室内':[featured[1],'chapel','small_cathedral','market'],
 '收藏':null
};
const favKey='fivezone.favorites.v1';
library.restore();
function storedFavorites(){
 try{
  const stored=JSON.parse(localStorage.getItem(favKey)||'[]');
  return Array.isArray(stored)?stored.filter(id=>typeof id==='string'&&id!=='local'):[];
 }catch{return null}
}
let favorites=new Set((storedFavorites()||[]).filter(id=>order.includes(id))),memoryOnly=false;
const galleries={strip:{filters:'filters',category:'全部'},collection:{filters:'albumFilters',category:'全部'}};
let albumMatches=null;
function matches(id,target){
 const key=galleries[target].category;
 const group=groups[key];
 if(id==='rainforest_trail'&&!favorites.has(id)&&!(target==='collection'&&albumMatches))return false;
 return (key==='收藏'?favorites.has(id):!group||group.includes(id))&&
  (target!=='collection'||!albumMatches||albumMatches.has(id));
}
function filterGallery(target,resetScroll=false){
 const {filters,category}=galleries[target],list=$(target);
 if(target==='collection'){
  // Resolve a compound query once per input, independently of tile count.
  const query=$('search').value.trim().toLowerCase();
  albumMatches=query?new Set(library.search(query).map(library.asId)):null;
  if(query)for(const id of order){
   const entry=catalogue[id];
   const aliases=id==='world'?'地球仪 世界地图 世界地図 地球儀 earth world map globe mapa mapamundi mundo tierra globo':id==='local'?'本地 自己导入 local import importar foto パノラマ 端末':'';
   if((entry.title+' '+(entry.source||'')+' '+aliases).toLowerCase().includes(query))albumMatches.add(id);
  }
 }
 each('#'+filters+' button',b=>b.setAttribute('aria-pressed',b.dataset.category===category));
 let n=0;
 for(const b of list.querySelectorAll('button[data-id]')){
  const id=b.dataset.id;
  const included=matches(id,target);
  if(target==='strip'&&id==='world')b.toggleAttribute('data-shortcut',!included);
  b.hidden=!included&&!(target==='strip'&&id==='world');
  if(target==='strip')b.querySelector('.heart').hidden=!favorites.has(id);
  else{
   b.parentElement.hidden=!included;
   if(b.nextElementSibling)markBookmark(b.nextElementSibling,id,catalogue[id].title);
  }
  if(included)n++;
 }
 const empty=list.querySelector('.empty');empty.hidden=!!n;
 empty.textContent=category==='收藏'&&!favorites.size?msg('noFavorites'):msg('noScene');
 if(target==='strip'){
  $('count').textContent=n;
  $('prev').disabled=$('next').disabled=!n||(n===1&&matches(st.photo,'strip'));
 }else{
  $('searchOnline').hidden=!!n||!$('search').value.trim();
  if(resetScroll)$('album').scrollTop=0;
 }
}
function favoriteState(){
 const liked=favorites.has(st.photo),b=$('favorite');
 b.hidden=st.photo==='local';
 b.setAttribute('aria-pressed',liked);
 b.title=liked?msg('removeFavorite'):msg('addFavorite');b.setAttribute('aria-label',b.title);
}
function applyFavorites(ids){
 const next=new Set();
 for(const id of ids){
  if(!order.includes(id)){
   if(!library.restoreFavorite(id))continue;
   addSceneTile(id,true);
  }
  next.add(id);
 }
 favorites=next;
 favoriteState();filterGallery('strip');filterGallery('collection');
}
function toggleFavorite(id){
 if(id==='local')return;
 // Merge the current action into the latest list if another tab saved a photo.
 const next=new Set(memoryOnly?favorites:storedFavorites()||favorites);
 if(favorites.has(id))next.delete(id);else{next.add(id);window.mapUsage?.star?.(id)}
 applyFavorites(next);
 if(favorites.has(id)&&id!=='world'){bringForward(id);$('sceneRail').scrollLeft=0}
 try{localStorage.setItem(favKey,JSON.stringify([...favorites]));memoryOnly=false}
 catch{memoryOnly=true;toast(msg('sessionOnly'))}
}
window.addEventListener('storage',e=>{
 if(memoryOnly||(e.key!==favKey&&e.key!==null))return;
 const ids=storedFavorites();
 if(ids)applyFavorites(ids);
});
on('favorite',()=>toggleFavorite(st.photo));
for(const [name,settings] of Object.entries(galleries)){
 for(const key of Object.keys(groups)){
  const b=document.createElement('button');b.dataset.category=key;
  b.innerHTML=(key==='收藏'?icon('star'):'')+categoryLabel(key);
  b.onclick=()=>{
   settings.category=key;filterGallery(name,true);
   if(name==='strip'){$('sceneRail').scrollLeft=0;revealSelected()}
  };
  $(settings.filters).append(b);
 }
}
$('search').oninput=()=>filterGallery('collection',true);
on('all',()=>{
 galleries.collection.category='全部';$('search').value='';
 filterGallery('collection');show('album');$('album').scrollTop=0;
});
const thumbnailObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
 for(const {target, isIntersecting} of entries)if(isIntersecting&&target.dataset.src){
  thumbnailObserver.unobserve(target);target.src=target.dataset.src;delete target.dataset.src;
 }
},{rootMargin:'64px'}):null;
function galleryTile(id,title,src,prepare=false){
 const b=document.createElement('button'),im=new Image(),name=document.createElement('span');
 b.dataset.id=id;im.alt='';im.loading=prepare?'eager':'lazy';im.draggable=false;im.referrerPolicy='no-referrer';
 if(prepare)im.fetchPriority='low';
 if(!prepare&&/^https:/.test(src)&&'IntersectionObserver' in window){
  im.fetchPriority='low';im.dataset.src=src;thumbnailObserver.observe(im);
 }else im.src=src;
 name.textContent=title;b.title=title;b.append(im,name);
 b.insertAdjacentHTML('beforeend',icon('check')+'<i class="heart">'+icon('star')+'</i>');
 b.setAttribute('aria-pressed',id===st.photo);
 b.querySelector('.heart').hidden=!favorites.has(id);
 return b;
}
function markBookmark(button,id,title){
 const liked=favorites.has(id);
 const action=msg(liked?'removeFavorite':'addFavorite');
 if(button.getAttribute('aria-pressed')===String(liked)&&button.title===action&&button.getAttribute('aria-label')===action+' '+title)return;
 button.title=action;
 button.setAttribute('aria-pressed',liked);
 button.setAttribute('aria-label',button.title+' '+title);
}
function withBookmark(tile,toggle){
 const wrapper=document.createElement('div');
 wrapper.className='scene-item';tile.querySelector('.heart').remove();
 wrapper.append(tile);
 if(toggle){
  const bookmark=document.createElement('button');
  bookmark.className='bookmark';bookmark.innerHTML=icon('star');bookmark.onclick=toggle;
  wrapper.append(bookmark);
 }
 return wrapper;
}
function sceneButton(id,album=false){
 const b=galleryTile(id,catalogue[id].title,catalogue[id].thumb||fileURL('thumbs/'+id+'.jpg'),!album&&queuedPhotos.has(catalogue[id].source));
 b.querySelector('img').onerror=()=>b.classList.add('unavailable');
 b.onclick=()=>{if($('album').open)$('album').close();select(id)};
 return album?withBookmark(b,id==='local'?null:()=>toggleFavorite(id)):b;
}
// Rank public panoramas, never a visitor's imported image. A page keeps
// its six discoveries stable while the visitor scrolls or changes language.
const publicPhotos=new Set(panoramaIndex.map(r=>r[0]).filter(id=>id!=='rainforest_trail'&&id!=='ushaka_sea_world_aquarium'));
const suggestions=[],queuedPhotos=new Set(),lastRandom=[];
let topPhotos=[],railTouched=false;
function bringForward(id){
 if(!order.includes(id)||featured.includes(id))return;
 insertScene(id);
 for(const target of ['sceneRail','collection']){
  const list=$(target),tile=[...list.querySelectorAll('button[data-id]')].find(b=>b.dataset.id===id);
  if(!tile)continue;
  placeAfterFeatured(list,target==='collection'?tile.parentElement:tile);
 }
}
function organizeScenes(){
 const rank=new Map(topPhotos.map((slug,i)=>[slug,i]));
 const fav=[...favorites].reverse();
 const score=id=>featured.includes(id)?-11000+featured.indexOf(id):id==='local'?-9999:favorites.has(id)?-9000+fav.indexOf(id):
  catalogue[id]?.source===suggestions[0]?-1:(rank.get(catalogue[id]?.source)??(suggestions.includes(catalogue[id]?.source)?2000:1000));
 order.sort((a,b)=>score(a)-score(b));
 $('sceneRail').classList.add('organizing');
 for(const key of ['sceneRail','collection']){
  const list=$(key),nodes=new Map([...list.querySelectorAll('button[data-id]')].map(b=>[b.dataset.id,key==='collection'?b.parentElement:b]));
  const frag=document.createDocumentFragment();
  for(const id of order)if(nodes.has(id))frag.append(nodes.get(id));
  list.prepend(frag);
 }
 filterGallery('strip');filterGallery('collection');
 if(st.photo==='world')$('sceneRail').scrollLeft=0;
 else revealSelected();
 requestAnimationFrame(()=>{ $('sceneRail').classList.remove('organizing'); });
}
function randomItem(items){return items[Math.floor(Math.random()*items.length)]}
function shufflePhoto(attempt=0){
 // Never substitute a bundled scene or navigate away on a download error.
 if(!navigator.onLine){toast(msg('offlineError'));return}
 const seen=new Set(order.map(id=>catalogue[id]?.source));
 const candidates=[...publicPhotos].filter(slug=>!library.available(slug)&&
  library.asId(slug)!==st.photo&&library.asId(slug)!==pendingScene&&!lastRandom.includes(slug));
 const freshPhotos=candidates.filter(slug=>!seen.has(slug));
 // These six were sampled from the online collection before adding their thumbnails.
 const prepared=candidates.filter(slug=>queuedPhotos.has(slug));
 const key=randomItem(prepared.length?prepared:freshPhotos.length?freshPhotos:candidates);
 if(!key){toast(msg('remoteError'));return}
 queuedPhotos.delete(key);
 lastRandom.unshift(key);lastRandom.length=Math.min(lastRandom.length,12);
 railTouched=true;
 if(mode!==0)switchMode(0);
 return select(library.register(key),null,{random:true,attempt});
}
function attachSuggestion(slug){
 if(!publicPhotos.has(slug))return;
 const id=library.register(slug);
 if(order.includes(id))return;
 library.addToScenes(id);
 addSceneTile(id,true);
}
function startSuggestions(){
 if(!photo||!gpu)return;
 const cached='fivezone.photoOrder.v1';
 const valid=ids=>Array.isArray(ids)?[...new Set(ids.filter(key=>publicPhotos.has(key)))].slice(0,48):[];
 try{const data=JSON.parse(localStorage.getItem(cached));if(data&&Date.now()-data.at<86400000)topPhotos=valid(data.ids)}catch{}
 const include=slug=>(navigator.onLine&&!navigator.connection?.saveData&&!window.embedded)||library.available(slug);
 const promote=()=>topPhotos.filter(include).slice(0,8).forEach(attachSuggestion);
 promote();
 const pool=[...publicPhotos].filter(slug=>include(slug)&&!library.available(slug)&&!order.includes(library.asId(slug)));
 while(pool.length&&suggestions.length<6){
  const [slug]=pool.splice(Math.floor(Math.random()*pool.length),1);
  suggestions.push(slug);queuedPhotos.add(slug);attachSuggestion(slug);
 }
 organizeScenes();
 for(const name of ['strip','online','album'])for(const ev of ['pointerdown','keydown','wheel'])$(name).addEventListener(ev,()=>{railTouched=true},{once:true,passive:true});
 if(!navigator.onLine||location.protocol==='file:'||window.embedded||!window.AbortSignal?.timeout)return;
 const hub=location.origin==='https://yantingshen01.github.io'||location.hostname==='thefan123-five-zone-projection.static.hf.space'?'https://five-zone-panorama-l7mw.subtleflair32.chatgpt.site':'';
 fetch(hub+'/api/recommendations',{credentials:'omit',referrerPolicy:'no-referrer',priority:'low',signal:AbortSignal.timeout(4500)})
 .then(r=>{if(!r.ok)throw Error('offline');return r.json()}).then(data=>{
  topPhotos=valid(data);
  try{localStorage.setItem(cached,JSON.stringify({ids:topPhotos,at:Date.now()}))}catch{}
  if(topPhotos.length&&!railTouched&&!pendingScene&&!document.querySelector('#album[open],#online[open]')&&!$('sceneRail').scrollLeft){
   promote();organizeScenes();
  }
 }).catch(()=>{});
}
function buildGallery(){
 const home=sceneButton('world');
 home.title=msg('pinnedWorld');
 home.setAttribute('aria-description',msg('pinDescription'));
 home.insertAdjacentHTML('beforeend','<i class="pinned" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m14 3 7 7-3 1-4 5v3L5 10h3l5-4zM9.5 14.5 3 21"/></svg></i>');
 $('strip').prepend(home);
 for(const target of Object.keys(galleries)){
  const list=target==='strip'?$('sceneRail'):$(target);
  const tiles=document.createDocumentFragment();
  for(const id of order){
   if(target==='strip'&&id==='world')continue;
   tiles.append(sceneButton(id,target==='collection'));
  }
  list.prepend(tiles);
  filterGallery(target);
 }
}
function addSceneTile(id,background=false){
 // Only touch the new tile. Rebuilding a long gallery would reset keyboard focus
 // and request all visible thumbnails again.
 if(id==='local')each('[data-id="local"]',el=>(el.closest('.scene-item')||el).remove());
 placeAfterFeatured($('sceneRail'),sceneButton(id));
 placeAfterFeatured($('collection'),sceneButton(id,true));
 if(!background){
  $('sceneRail').scrollLeft=0;
  filterGallery('collection');
 }
}
function revealSelected(){
 const list=$('sceneRail'),b=list.querySelector('[aria-pressed="true"]:not([hidden])');
 if(!b)return;
 if(b.offsetLeft<list.scrollLeft-1||b.offsetLeft+b.offsetWidth>list.scrollLeft+list.clientWidth+1)
  list.scrollLeft=b.offsetLeft-(list.clientWidth-b.offsetWidth)/2;
}
$('strip').addEventListener('wheel',e=>{
 const list=$('sceneRail');
 const horizontal=Math.abs(e.deltaX)>=Math.abs(e.deltaY);
 if(e.ctrlKey||(horizontal&&list.contains(e.target)))return;
 const dx=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode===1?30:e.deltaMode===2?list.clientWidth:1);
 if(dx<0?list.scrollLeft<=0:list.scrollLeft+list.clientWidth>=list.scrollWidth-1)return;
 e.preventDefault();list.scrollLeft+=dx;
},{passive:false});
function stepScene(step){
 const visible=order.filter(id=>matches(id,'strip'));
 if(!visible.length)return;
 const i=visible.indexOf(pendingScene||st.photo);
 select(visible[(i<0?(step<0?visible.length-1:0):(i+step+visible.length)%visible.length)]);
}
function credits(){
 $('credits').innerHTML=msg('creditText',{
  earth:'<a target="_blank" rel="noopener" href="https://www.naturalearthdata.com/">Natural Earth</a>',
  haven:'<a target="_blank" rel="noopener" href="https://polyhaven.com/">Poly Haven</a>'
 });
 if(!['world','local'].includes(st.photo))$('credits').innerHTML+=' <a target="_blank" rel="noopener" href="https://polyhaven.com/a/'+catalogue[st.photo].source+'">'+msg('creditSource')+'</a>';
}
on('sceneDetails',()=>{
 if(!photo||pendingScene)return;
 const entry=catalogue[st.photo],world=st.photo==='world',local=st.photo==='local';
 const published=!world&&!local;
 const canvas=$('scenePreview');canvas.width=900;canvas.height=450;
 canvas.getContext('2d').drawImage(photo,0,0,canvas.width,canvas.height);
 $('sceneTitle').textContent=entry.title;
 $('originalTitle').textContent=published?library.sourceName(entry.source):'';
 $('originalTitle').hidden=!$('originalTitle').textContent||$('originalTitle').textContent===entry.title;
 const kind=local?msg('localPhoto'):world?msg('builtinMap'):library.available(entry.source)?msg('builtinPhoto'):msg('onlinePhoto');
 $('imageStats').textContent=kind+'  ·  '+photo.width+' × '+photo.height+' '+msg('pixels');
 $('aboutImage').textContent=local?msg('privacy'):world?
  msg('terrain'):
  msg('cc0');
 $('sourceActions').hidden=!published;
 if(published)$('openSource').href='https://polyhaven.com/a/'+entry.source;
 else $('openSource').removeAttribute('href');
 $('copyStatus').textContent='';$('manualCopy').hidden=true;$('manualCopy').value='';
 show('detailsSheet');
 $('detailsSheet').scrollTop=0;
});
$('detailsSheet').onclose=()=>{
 if(!$('detailsSheet').open)$('scenePreview').width=$('scenePreview').height=1;
};
on('copySource',async()=>{
 const url=$('openSource').href;
 if(!url)return;
 try{
  await navigator.clipboard.writeText(url);
  if($('openSource').href===url)$('copyStatus').textContent=msg('copied');
 }catch{
  if(!$('detailsSheet').open||$('openSource').href!==url)return;
  const field=$('manualCopy');field.value=url;field.hidden=false;field.focus();field.select();
  $('copyStatus').textContent=msg('copyManually');
 }
});
async function decodePhoto(src){
 const im=new Image();
 // A relative URL can redirect to a CDN. Request a canvas-safe texture
 // before assigning src so WebGL and high-resolution export both work.
 if(/^https?:$/.test(location.protocol)&&!src.startsWith('blob:')&&!src.startsWith('data:')){
  im.crossOrigin='anonymous';
 }
 im.src=src;await im.decode();return im;
}
let requestController,pendingScene,activeIssue,loadingHD=false;
function dismissIssue(){
 activeIssue=null;
 $('loadError').hidden=true;
 $('retry').onclick=$('another').onclick=$('original').onclick=null;
}
on('dismissError',dismissIssue);
function photoIssue(id,options,err){
 activeIssue={id,options,err};
 const {upgrade,forceHD}=options;
 const remote=catalogue[id]?.online;
 const offline=!navigator.onLine;
 const local=id==='local';
 let message;
 if(local){
  message=err.size?msg('ratioError',{size:err.size}):msg('localError');
 }else if(remote&&offline){
  message=msg('offlineError');
 }else if(upgrade||forceHD){
  message=err.message==='Image too large'?msg('hdLimit'):msg('hdError');
 }else message=remote?msg('remoteError'):msg('loadError');
 $('loading').hidden=true;
 $('problem').textContent=message;
 $('retry').lastChild.textContent=local?msg('chooseAgain'):msg('retry');
 $('retry').onclick=()=>{
  if(local){dismissIssue();$('file').click()}
  else select(id,null,options);
 };
 $('another').onclick=()=>{dismissIssue();library.open('')};
 $('original').hidden=!remote||upgrade||forceHD||offline;
 $('original').onclick=()=>requestHD(id,{forceHD:true});
 $('loadError').hidden=false;
}
on('cancelLoad',()=>requestController?.abort());
let hdAcknowledged=false;
function requestHD(id,options){
 if(hdAcknowledged||(!matchMedia('(pointer:coarse)').matches&&!navigator.connection?.saveData)){
  select(id,null,options);return;
 }
 $('startHD').onclick=()=>{
  hdAcknowledged=true;
  $('confirmHD').close();
  select(id,null,options);
 };
 show('confirmHD');
}
on('skipHD',()=>$('confirmHD').close());
on('hd',()=>requestHD(st.photo,{upgrade:true}));
async function select(id,file,options={}){
 const {upgrade=false,forceHD=false,frame}=options;
 let upgraded=false;
 if(practice.active)practice.end();
 requestController?.abort();
 dismissToast();dismissIssue();
 if(!gpu){$('loading').hidden=false;$('loading').textContent=msg('webgl');return}
 requestController=new AbortController();
 pendingScene=id;
 const {signal}=requestController;
 const seq=++sequence;
 const remote=catalogue[id]?.online;
 const hd=upgrade||forceHD;
 loadingHD=hd;
 play(false);$('loading').hidden=false;$('loading').textContent=hd?msg('hdLoading'):msg('loading');$('save').disabled=true;
 $('stage').setAttribute('aria-busy','true');
 const progress=(loaded,total)=>{
  if(seq!==sequence||!hd||signal.aborted)return;
  const mb=bytes=>decimal(bytes/1000000);
  $('loading').textContent=loaded===total?msg('processing'):msg('hdProgress')+' · '+mb(loaded)+(total?' / '+mb(total):'')+' MB';
 };
 $('cancelLoad').hidden=!remote;$('hd').disabled=$('sceneDetails').disabled=true;
 if(remote&&!body.classList.contains('focus')&&view.getBoundingClientRect().top<0)$('stage').scrollIntoView({block:'start'});
 const url=file?URL.createObjectURL(file):null;
 try{
  let im;
  if(st.photo===id&&photo&&!file&&!hd)im=photo;
  else if(id==='local'&&!file){im=catalogue.local.image}
  else if(remote)im=await library.load(catalogue[id].source,signal,hd,progress);
  else im=await decodePhoto(url||fileURL('full/'+id+'.jpg'));
  if(seq!==sequence)return;
  if(signal.aborted)throw new DOMException('Cancelled','AbortError');
  if(Math.abs(im.width/im.height-2)>.025)throw Object.assign(Error('Invalid panorama ratio'),{size:im.width+' × '+im.height});
  if(im.width>4096){
   const scaled=document.createElement('canvas');scaled.width=4096;scaled.height=2048;
   scaled.getContext('2d').drawImage(im,0,0,4096,2048);im=scaled;
  }
  gpu.setPhoto(im);
  $('resolution').textContent=im.width+' × '+im.height;
  $('hd').hidden=!remote||im.width>=Math.min(4096,gpu.limit)||hd;
  if(upgrade){
   photo=im;upgraded=true;$('loading').hidden=true;invalidate();
   if(!frame)toast(msg('hdReady')+' · '+$('resolution').textContent);
   return;
  }
  if(remote){
   queuedPhotos.delete(catalogue[id].source);
   if(!order.includes(id)){library.addToScenes(id);addSceneTile(id)}
   library.remember(id);
  }
  if(file){
   const c=document.createElement('canvas');c.width=360;c.height=180;c.getContext('2d').drawImage(im,0,0,360,180);
   catalogue.local={title:sceneLabel('local'),yaw:0,image:im,thumb:c.toDataURL('image/jpeg',.8)};
   insertScene(id);addSceneTile(id);
  }
  photo=im;st.photo=id;st.wire=false;
  window.mapUsage?.scene(id,!!options.initial);
  if(mode===3&&id!=='world')mode=0;
  if(options.random){bringForward(id);$('sceneRail').scrollLeft=0}
  if(id!=='world'&&!matches(id,'strip'))galleries.strip.category='全部';
  filterGallery('strip');
  fresh();
  if(options.initial&&new URL(location.href).searchParams.get('wire')==='1'){
    st.wire=true;st.front=st.yaw=initialFront(id);
  }
  sync();credits();revealSelected();$('loading').hidden=true;
  if(!body.classList.contains('focus')&&view.getBoundingClientRect().top<0)
   $('stage').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }catch(err){
  if(seq!==sequence)return;
  if(signal.aborted){$('loading').hidden=true;toast(msg('cancelled'))}
  else if(options.random&&remote&&options.attempt<2&&navigator.onLine){
   return shufflePhoto(options.attempt+1);
  }else photoIssue(id,options,err);
  if(photo){try{gpu.setPhoto(photo);invalidate()}catch{}}
 }finally{
  if(url)URL.revokeObjectURL(url);
  if(seq===sequence){
   $('stage').removeAttribute('aria-busy');
   $('save').disabled=!photo||exporting;$('cancelLoad').hidden=true;$('hd').disabled=false;
   $('sceneDetails').disabled=!photo;
   requestController=null;pendingScene=null;
   if($('helpSheet').open)practice.refresh();
   if(upgraded&&frame&&st.photo===id&&!document.querySelector('dialog[open]'))renderExport(frame);
  }
 }
}
for(const [id,step] of [['prev',-1],['next',1]])on(id,()=>stepScene(step));
on('import',()=>$('file').click());on('change',()=>{$('settings').close();$('file').click()});
$('file').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)select('local',file)};

// Focus uses the page itself so that it works in iPhone Safari as well.
const landscape=matchMedia('(orientation:landscape) and (max-height:569px)');
function focusView(on){
 if(practice.active)practice.end();
 body.classList.toggle('focus',on);body.classList.remove('quiet');
 document.querySelector(on?'.actions':'.view-actions').append($('focus'));
 focusLabel(on);
 clearZoom();invalidate();
}
function focusLabel(on){
 const text=msg(on?'leaveFocus':'enterFocus');
 $('focus').title=text+' (F)';
 $('focus').innerHTML=icon(on?'shrink':'expand');
 $('focus').setAttribute('aria-label',text);
}
on('focus',()=>{focusView(!body.classList.contains('focus'));if(body.classList.contains('focus'))toast(msg('focusHint'))});
landscape.addEventListener('change',()=>{
 if(!practice.active)focusView(landscape.matches);
});
function magnify(direction){
 if(!photo||mode===3)return;
 if(mode===0&&zoom>1&&direction<0){zoom=Math.max(1,zoom/1.25);transform();invalidate();return}
 if(mode===2){zoom=clamp(zoom*Math.pow(1.25,direction),1,4);transform();invalidate()}
 else wheelTravel({deltaMode:0,deltaY:-100*direction});
}
on('more',()=>magnify(1));on('less',()=>magnify(-1));
on('defaults',()=>{
 play(false);
 previousLabels=null;
 if(mode===0||mode===1)Object.assign(st,{wire:false,names:false,grid:true,zones:true});
 if(mode===0)shapeTo(0);
 else fresh();
 sync();toast(msg('reset'));
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]')||e.target.matches('input,textarea,select,[contenteditable]'))return;
 const key=e.key.toLowerCase();
 if(practice.active){
  if(key==='escape'){e.preventDefault();practice.end()}
  else if(key==='enter'&&e.target===view){e.preventDefault();$('showMove').click()}
  return;
 }
 if(key==='escape'&&pendingScene)requestController?.abort();
 else if(key==='escape'&&!$('loadError').hidden)dismissIssue();
 else if(key==='escape'&&body.classList.contains('focus'))focusView(false);
 else if(key==='f'&&!e.repeat)$('focus').click();
 else if(key==='g'&&!e.repeat)$('guides').click();
 else if(key==='r'){play(false);fresh();window.mapUsage?.action('reset')}
 else if(key===' '&&!e.target.matches('button,a')){if(!e.repeat&&mode!==2){play(!autoplay);window.mapUsage?.action('play')}}
 else if(key==='arrowright'||key==='arrowleft')stepScene(key==='arrowright'?1:-1);
 else if(key==='+'||key==='='||key==='-')magnify(key==='-'?-1:1);
 else return;
 if(e.isTrusted)window.mapUsage?.engage();
 e.preventDefault();
});
// Transfer a catalogue identity, not the low-resolution preview. The only
// remote hosts used for pixels are those already supported by the gallery.
const onlineDialog=$('online'),photoDrop=$('photoDrop');

function dragActive(active){
 photoDrop.classList.toggle('accepting',active);
 if(!active)$('dropCue').hidden=true;
}
function receiveDrop(data,allowFile=true){
 const urls=['text/uri-list','text/plain','text/x-moz-url'].flatMap(t=>data.getData(t).split(/[\r\n]+/));
 // Read URL attributes only. Never mount or execute transferred markup.
 const html=data.getData('text/html').slice(0,16384);
 for(const m of html.matchAll(/\b(?:src|href)\s*=\s*["'](https?:\/\/[^"'\s<>]+)["']/gi))urls.push(m[1]);
 for(const url of urls)if(url&&!url.startsWith('#')&&library.openLink(url.trim()))return true;
 if(!allowFile)return false;
 const file=data.files[0];
 if(file?.type.startsWith('image/')){
  if(onlineDialog.open)onlineDialog.close();
  select('local',file);return true;
 }
 return false;
}
function canDrop(){return !practice.active&&!document.querySelector('dialog[open]:not(#online)')}
window.addEventListener('dragover',e=>{
 if(!e.dataTransfer||!canDrop())return;
 const file=e.dataTransfer.types.includes('Files');
 if(!file&&!e.dataTransfer.types.some(t=>t.startsWith('text/')))return;
 if(e.target.closest?.('input')&&!file&&!onlineDialog.open)return;
 e.preventDefault();e.dataTransfer.dropEffect='copy';
 if(onlineDialog.open){dragActive(true);return}
 $('dropLabel').textContent=file?msg('dropFile'):msg('dropLink');
 $('dropType').textContent=file?msg('fileType'):msg('linkType');
 $('dropCue').hidden=false;
});
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)dragActive(false)});
window.addEventListener('dragend',()=>dragActive(false));
window.addEventListener('drop',e=>{
 dragActive(false);
 if(e.target.closest?.('input')&&!e.dataTransfer.files.length&&!onlineDialog.open)return;
 e.preventDefault();
 if(!canDrop())return;
 if(!receiveDrop(e.dataTransfer)){
  if(onlineDialog.open)library.badLink();
  else toast(msg('invalidDrop'));
 }
});
onlineDialog.addEventListener('close',()=>dragActive(false));
let zoom=1,offsetX=0,offsetY=0;
function transform(){
 const maxX=port.clientWidth*(zoom-1)/2,maxY=port.clientHeight*(zoom-1)/2;
 offsetX=clamp(offsetX,-maxX,maxX);offsetY=clamp(offsetY,-maxY,maxY);
 view.style.transform='translate('+offsetX+'px,'+offsetY+'px) scale('+zoom+')';
}
function clearZoom(){zoom=1;offsetX=offsetY=0;transform()}
const contacts=new Map();
let start=null,pinch=null,previousTap=null;
function pinchInfo(){
 const [a,b]=[...contacts.values()];
 const r=port.getBoundingClientRect();
 return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x-r.left-r.right)/2,y:(a.y+b.y-r.top-r.bottom)/2};
}
function atPoint(u,v){
 if(mode===0){
  return trialPick(u,v,st,view.width/view.height);
 }
 if(mode===3)return globePoint(u,v,view.width/view.height,st.yaw,st.pitch);
 if(mode===2)return [(u-.5)*360,(.5-v)*180];
 return null;
}
// One continuous wheel coordinate. The first five normal wheel notches
// rectify the chart. Beyond that, the angular field of view keeps narrowing.
const journey={active:false,value:0,goal:0,entry:72,stamp:0,from:0,fromChart:true};
const curve=t=>t*t*(3-2*t);
function stopJourney(){
 journey.active=false;journey.stamp=0;
 journey.value=journey.goal=mode===1?1:0;
 st.travel=null;
 port.style.removeProperty('height');port.style.removeProperty('width');port.style.removeProperty('border-radius');
}
function startJourney(){
 // Keep the current central ray in both views, even when a user turned
 // after entering the sphere. The wheel never aims at a screen coordinate.
 if(mode===1){st.front=st.yaw;st.tilt=st.pitch}
 if(journey.active)return;
 journey.active=true;journey.fromChart=mode===0;
 if(mode===0){
  if(zoom>1){
   // A panned, pinched overview can have a different visible centre.
   const r=view.getBoundingClientRect();
   const centre=atPoint(.5-offsetX/r.width,.5-offsetY/r.height);
   if(centre)[st.front,st.tilt]=centre;
  }
  st.yaw=st.front;st.pitch=st.tilt;
  clearZoom();journey.value=0;journey.entry=72;
 }else{
  journey.entry=Math.max(72,st.fov);
  journey.value=1+Math.log(journey.entry/st.fov)/.72;
 }
 journey.goal=journey.value;
}
function foldFrame(t,entry,aspect,shape=0){
 const wrap=curve(Math.min(t/.76,1));
 // Give the back of a rectangular chart a head start. Its outside
 // columns roll over successively instead of all turning edge-on at once.
 const lead=.5*curve(shape/100)*curve(clamp((t-.16)/.34,0,1));
 const eye=.31*wrap+.69*curve(clamp((t-.76)/.24,0,1));
 const radius=(.83+.17*t)/Math.tan(entry*D/2);
 const rear=.36*(1-curve(clamp((t-.41)/.35,0,1)));
 // The far end of the 67.5° parallel is the vertical extreme while
 // the cut first curls inward. Reserve both ends for two 100–120 unit
 // wheel steps. Ease off the constraint as the third step begins.
 const u=clamp((t-.43)/.10,0,1);
 const s=Math.min(t,.43)+.10*u*(1-u/2);
 const q=curve(s/.76),r=(.83+.17*s)/Math.tan(36*D);
 const top=(1-q+q*r*Math.sin(67.5*D))/(1-.31*q*(1+Math.cos(67.5*D)));
 const margin=.04*curve(Math.min(t/.2,1));
 const framing=Math.min(aspect*9/16,1/(top+margin));
 const fit=framing+(1-framing)*curve(clamp((t-.48)/.52,0,1));
 const scale=1-wrap+wrap*radius*H/.89;
 return {wrap,eye,radius,rear,scale,fit,t,lead};
}
function frameJourney(t){
 // Add space below the picture, moving the controls with it. Stop
 // growing the frame at notch two; subsequent zoom stays inside it.
 const focus=body.classList.contains('focus');
 const stage=$('stage'),frame=$('frame'),width=frame.clientWidth;
 const wide=matchMedia('(min-width:1000px)').matches;
 const available=$('frameSizer').getBoundingClientRect().height;
 const startW=Math.min(width,(focus?stage.clientHeight:available)*16/9);
 const startH=startW*9/16;
 const standard=focus?stage.clientHeight:wide?available:clamp(innerHeight*.4,268,520);
 const space=innerHeight-Math.max(0,frame.getBoundingClientRect().top)-document.querySelector('.toolrow').offsetHeight-8;
 const cap=focus?standard:clamp(space,startH,Math.max(startH*1.44,standard));
 const q=curve(Math.min(t/.4,1));
 const back=journey.fromChart?0:curve(clamp((t-.48)/.52,0,1));
 port.style.width=(startW+(width-startW)*(focus?q:curve(clamp((t-.48)/.52,0,1))))+'px';
 port.style.height=(startH+(cap-startH)*q+(standard-cap)*back)+'px';
 port.style.borderRadius=focus?'0':(14*curve(t))+'px';
}
function advanceJourney(time){
 if(!journey.active)return;
 const j=journey;
 if(j.stamp){
  const elapsed=clamp((time-j.stamp)/180,0,1);
  j.value=j.from+(j.goal-j.from)*(1-Math.pow(1-elapsed,3));
  if(elapsed===1){j.value=j.goal;j.stamp=0}else invalidate();
 }
 const last=mode,hadPath=!!st.travel;
 const t=clamp(j.value,0,1);
 mode=t>=1?1:0;
 st.fov=j.entry*Math.exp(-.72*Math.max(0,j.value-1));
 if(t>0)frameJourney(t);
 if(t>0&&t<1){
  const frame=foldFrame(t,j.entry,port.clientWidth/port.clientHeight,st.shape);
  if(body.classList.contains('focus')&&!body.classList.contains('quiet')){
   // The floating controls sit on the image in landscape.
   const room=Math.max(.55,1-144/port.clientHeight);
   frame.fit*=1-(1-room)*curve(Math.min(1,t/.18))*(1-curve(clamp((t-.48)/.42,0,1)));
  }
  const aim=1-(1-t)*(1-t);
  st.travel={...frame,aim,
   yaw:turn(st.front+turn(st.yaw-st.front)*aim),pitch:st.tilt+(st.pitch-st.tilt)*aim};
 }else{
  st.travel=null;
  if(t===0&&!j.stamp){stopJourney();st.yaw=st.front;st.pitch=st.tilt;st.fov=72}
 }
 if(last!==mode)sync();
 else if(hadPath!==!!st.travel)updateHint();
}
function wheelTravel(e){
 const lines=e.deltaMode===1?32:e.deltaMode===2?400:1;
 const delta=clamp(-e.deltaY*lines,-500,500);
 if(!delta||(!journey.active&&mode===0&&delta<0))return;
 leveling=null;if(autoplay)play(false);
 previousTap=null;
 startJourney();
 const j=journey;
 const goal=clamp(j.goal+delta/500,0,1+Math.log(j.entry/25)/.72);
 j.goal=goal<1e-6?0:Math.abs(goal-1)<1e-6?1:goal;
 j.from=j.value;j.stamp=performance.now();invalidate();
}
function tap(x,y){
 const t=performance.now(),last=previousTap;previousTap={x,y,t};
 if(last&&t-last.t<325&&Math.hypot(x-last.x,y-last.y)<34){
  window.mapUsage?.action('doubleTap');
   previousTap=null;body.classList.remove('quiet');
   if(mode===1){switchMode(0);return}
   const r=view.getBoundingClientRect(),aim=atPoint((x-r.left)/r.width,(y-r.top)/r.height);
   if(aim)switchMode(1,aim);
 }else if(body.classList.contains('focus'))body.classList.toggle('quiet');
}
// Small residual pitch after a drag glides to the horizon. This is
// independent of yaw and FOV, so no scene or camera reset is involved.
let leveling=null;
const levelGain=3.375,levelWindow=5*levelGain;
// A smooth magnetic detent. Keep a separate, unsnapped drag coordinate:
// pixel-sized moves can leave the detent, and holding still never drifts.
// Scale both sides of the pull-in curve together, so a wider level hold
// does not introduce a sharp jump when the user intentionally tilts.
// Keep the original hold in the unfolded overview. At full zoom the
// capture and release bands are both 35% of their initial width.
function snapScale(){return mode===1 ? .35 : mode===0 ? 1-.65*(st.travel?.aim||0) : 1}
function levelBands(){
 const width=1.7*levelGain*snapScale();
 return {lockBand:3.5*width,freeBand:10*width};
}
function magneticPitch(raw){
 const {lockBand,freeBand}=levelBands();
 const a=Math.abs(raw);
 if(a<=lockBand)return 0;
 if(a>=freeBand)return raw;
 const span=freeBand-lockBand,t=(a-lockBand)/span;
 // Hermite segment: horizontal at lock, unit slope on the free side.
 return Math.sign(raw)*t*t*(freeBand*(3-2*t)-span*(1-t));
}
function dragOrigin(pitch){
 const {lockBand,freeBand}=levelBands();
 if(!pitch||Math.abs(pitch)>=freeBand)return pitch;
 let lo=lockBand,hi=freeBand;
 for(let i=0;i<22;i++){
  const m=(lo+hi)/2;
  if(magneticPitch(m)<Math.abs(pitch))lo=m;else hi=m;
 }
 return Math.sign(pitch)*(lo+hi)/2;
}
function attractLevel(){
 if((mode!==0&&mode!==1)||zoom>1||journey.stamp)return;
 const pitch=mode===1?st.pitch:st.travel?.pitch??st.tilt;
 if(!pitch||Math.abs(pitch)>levelWindow*snapScale())return;
 const both=!!st.travel;
 leveling={time:performance.now(),tilt:st.tilt,pitch:st.pitch,
  toTilt:mode===1?st.tilt:both?clamp(st.tilt-pitch,-90,90):0,
  toPitch:mode===1?0:both?clamp(st.pitch-pitch,-90,90):st.pitch};
 invalidate();
}
function advanceLevel(time){
 const l=leveling;if(!l)return;
 const q=matchMedia('(prefers-reduced-motion: reduce)').matches?1:clamp((time-l.time)/155,0,1);
 const k=1-curve(q);
 st.tilt=l.toTilt+(l.tilt-l.toTilt)*k;st.pitch=l.toPitch+(l.pitch-l.toPitch)*k;
 if(q===1)leveling=null;else invalidate();
}
view.onpointerdown=e=>{
 if(e.button!==0||!photo)return;
 dismissIssue();
 leveling=null;
 play(false);view.setPointerCapture(e.pointerId);
 const x=e.clientX,y=e.clientY;
 contacts.set(e.pointerId,{x,y});
 if(contacts.size>=2){
  const moved=start?.moved||pinch?.moved;
  start=null;previousTap=null;pinch={...pinchInfo(),zoom,offsetX,offsetY,fov:st.fov,moved};return;
 }
 const r=view.getBoundingClientRect(),u=(x-r.left)/r.width,v=(y-r.top)/r.height;
 const degrees=mode===0?trialDegreesPerPixel(st,r):0;
 const elevation=mode===0?st.travel?.pitch??st.tilt:st.pitch;
 start={x,y,r,front:st.front,tilt:st.tilt,yaw:st.yaw,pitch:st.pitch,origin:dragOrigin(elevation),degrees,offsetX,offsetY,time:performance.now(),moved:false};
};
// Consume drag beyond a pole instead of accumulating invisible movement.
// On reversal even the first pixel moves the camera back from the stop.
function dragElevation(y,delta,overview){
 const raw=mode===3?start.pitch+delta:magneticPitch(start.origin+delta);
 const angle=clamp(raw,-90,90);
 if(overview&&st.travel){
  // Keep the displayed angle exact, including when one endpoint hits a pole.
  const a=st.travel.aim,span=start.pitch-start.tilt;
  st.tilt=clamp(angle-a*span,-90,90);
  st.pitch=clamp(angle+(1-a)*span,-90,90);
  if(a>0&&Math.abs(st.tilt)===90)st.pitch=clamp((angle-(1-a)*st.tilt)/a,-90,90);
  else if(a<1&&Math.abs(st.pitch)===90)st.tilt=clamp((angle-a*st.pitch)/(1-a),-90,90);
 }else if(overview)st.tilt=angle;
 else st.pitch=angle;
 if(Math.abs(raw)>=90){
  start.y=y;start.tilt=st.tilt;start.pitch=st.pitch;
  start.atStop=true;start.origin=angle;
 }
}
view.onpointermove=e=>{
 const previous=contacts.get(e.pointerId);
 if(!previous)return;
 const x=e.clientX,y=e.clientY;
 // Ignore pressure-only events and subpixel tremor without losing slow drags.
 const anchorX=previous.anchorX??previous.x,anchorY=previous.anchorY??previous.y;
 if(Math.hypot(x-anchorX,y-anchorY)>=.65){
  lastLineMove=performance.now();
  contacts.set(e.pointerId,{x,y});
 }else contacts.set(e.pointerId,{x,y,anchorX,anchorY});
 if(contacts.size===2&&pinch){
  const p=pinchInfo();
  if(Math.abs(p.dist-pinch.dist)>3||Math.hypot(p.x-pinch.x,p.y-pinch.y)>3)pinch.moved=true;
  if(mode===1){stopJourney();st.fov=clamp(pinch.fov*pinch.dist/p.dist,25,110)}
  else if(mode!==3){
   zoom=clamp(pinch.zoom*p.dist/pinch.dist,1,4);
   offsetX=p.x-(pinch.x-pinch.offsetX)*zoom/pinch.zoom;
   offsetY=p.y-(pinch.y-pinch.offsetY)*zoom/pinch.zoom;transform();
  }
  invalidate();return;
 }
 if(!start||contacts.size!==1)return;
 const dx=x-start.x,dy=y-start.y,r=start.r;
 if(!start.moved&&Math.hypot(dx,dy)<4&&Math.abs(mode===0?start.tilt:start.pitch)<90)return;
 start.moved=true;previousTap=null;
 if(zoom>1){
  offsetX=start.offsetX+dx;offsetY=start.offsetY+dy;transform();
 }else if(mode===0){
  const travel=st.travel;
  const da=Math.abs(dx)<3?0:-dx*start.degrees;
  const db=Math.abs(dy)<3&&!start.atStop&&Math.abs(start.tilt)<90?0:-dy*start.degrees;
  st.front=turn(start.front+da);
  dragElevation(y,db,true);
  if(travel)st.yaw=turn(start.yaw+da);
 }
 else if(mode===1||mode===3){
  const factor=mode===3?150:st.fov;
  st.yaw=turn(start.yaw-dx*factor/r.height);
  dragElevation(y,(mode===1?-dy:dy)*factor/r.height,false);
 }
 invalidate();
};
function finish(e){
 if(!contacts.delete(e.pointerId))return;
 if(e.isTrusted&&e.type==='pointerup'){
  if(pinch?.moved)window.mapUsage?.action('pinch');
  else if(start?.moved)window.mapUsage?.action('drag');
 }
 if(start&&!start.moved&&e.type==='pointerup'&&performance.now()-start.time<460)tap(e.clientX,e.clientY);
 else if(start?.moved&&e.type==='pointerup'){attractLevel();practice.observe('drag')}
 start=null;pinch=null;
 invalidate();
}
view.onpointerup=view.onpointercancel=view.onlostpointercapture=finish;
function cancelDrag(){
 if(!contacts.size)return;
 contacts.clear();start=null;pinch=null;previousTap=null;invalidate();
}
window.addEventListener('blur',cancelDrag);
view.addEventListener('wheel',e=>{
 if(mode===3||!photo)return;e.preventDefault();
 if(e.isTrusted)window.mapUsage?.wheel();
 if(mode===2){zoom=clamp(zoom*Math.exp(-e.deltaY*.0018),1,4);transform();invalidate()}
 else wheelTravel(e);
},{passive:false});
new ResizeObserver(()=>{transform();invalidate()}).observe(port);
window.addEventListener('resize',invalidate);
let exportURL=null,shareFile=null,exportFrame=null;
function release(){
 if($('result').open)return;
 if(exportURL)URL.revokeObjectURL(exportURL);
 exportFrame=exportURL=shareFile=null;$('output').removeAttribute('src');$('download').removeAttribute('href');
}
$('result').onclose=release;
on('exportHD',()=>{
 // Use the framing of the preview, even if the user rotates the phone or drags
 // the scene while the higher-resolution image is loading.
 const frame=exportFrame;
 if(!frame||frame.state.photo!==st.photo)return;
 hdAcknowledged=true;
 $('result').close();
 select(st.photo,null,{upgrade:true,frame});
});
on('save',()=>{
 const aspect=mode===0&&!st.travel?16/9:mode===2?2:view.width/view.height;
 renderExport({viewMode:mode,aspect,state:{...st,travel:st.travel?{...st.travel}:null}});
});
async function renderExport(frame){
 if(!photo||exporting||pendingScene)return;
 dismissIssue();
 const token=sequence;
 exporting=true;play(false);$('save').disabled=true;
 $('save').setAttribute('aria-busy','true');
 const out=document.createElement('canvas'),{viewMode,aspect,state}=frame;
 const fmt=viewMode===0?'png':'jpeg',name=msg('brand')+'-'+catalogue[state.photo].title.replace(/[\\/:*?"<>|]/g,'-')+'.'+(fmt==='png'?'png':'jpg');
 try{
  const side=3840;
  out.width=Math.round(side*Math.min(1,aspect));out.height=Math.round(side/Math.max(1,aspect));
  gpu.render(out,viewMode,state);
  const blob=await new Promise(resolve=>out.toBlob(resolve,'image/'+fmt,.95));
  if(token!==sequence||document.querySelector('dialog[open]'))return;
  if(!blob)throw Error('Export failed');
  exportFrame=frame;
  exportURL=URL.createObjectURL(blob);$('output').src=exportURL;$('download').href=exportURL;$('download').download=name;
  shareFile=new File([blob],name,{type:blob.type});
  $('share').hidden=!navigator.canShare?.({files:[shareFile]});
  const size=blob.size<1000000?Math.round(blob.size/1000)+' KB':decimal(blob.size/1000000)+' MB';
  $('size').textContent=out.width+' × '+out.height+'  ·  '+fmt.toUpperCase()+'  ·  '+size;
  $('qualityNote').hidden=$('hd').hidden||state.wire;
  $('saveTip').hidden=!matchMedia('(pointer:coarse)').matches;
  show('result');
  window.mapUsage?.exported();
 }catch{toast(msg('exportFailed'))}
 finally{
  out.width=out.height=1;gpu.surface.width=gpu.surface.height=1;invalidate();
  $('save').disabled=!!pendingScene;$('save').removeAttribute('aria-busy');exporting=false;
  if($('helpSheet').open)practice.refresh();
 }
}
on('share',async()=>{try{await navigator.share({files:[shareFile]})}catch(e){if(e.name!=='AbortError')$('size').textContent=msg('saveHint')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelDrag();play(false)}else invalidate()});
function init(){
 try{
  gpu=graphics();
  gpu.surface.addEventListener('webglcontextlost',e=>{e.preventDefault();play(false);$('loading').textContent=msg('restoring');$('loading').hidden=false});
  gpu.surface.addEventListener('webglcontextrestored',()=>{init();if(photo){gpu.setPhoto(photo);$('loading').hidden=true;invalidate()}});
 }catch(error){$('loading').textContent=msg('webgl');return}
}
// Language changes never reload the page: keep the in-memory photo, camera,
// zoom, active scene and all identifiers used by favorites and recent scenes.
function refreshUiLanguage(){
 dismissToast();
 library.refreshLanguage();
 each('[data-category]',b=>{
  const key=b.dataset.category;
  b.innerHTML=(key==='收藏'?icon('star'):'')+categoryLabel(key);
 });
 each('#strip button[data-id], #collection button[data-id]',tile=>{
  const entry=catalogue[tile.dataset.id];
  tile.querySelector('span').textContent=entry.title;
  tile.title=entry.title;
 });
 const homeTile=$('strip').querySelector('[data-id="world"]');
 homeTile.title=msg('pinnedWorld');
 homeTile.setAttribute('aria-description',msg('pinDescription'));
 filterGallery('strip');filterGallery('collection');
 displayedScene=null;
 focusLabel(body.classList.contains('focus'));
 if(activeIssue)photoIssue(activeIssue.id,activeIssue.options,activeIssue.err);
 if(!gpu)$('loading').textContent=msg('webgl');
 else if(pendingScene)$('loading').textContent=msg(loadingHD?'hdLoading':'loading');
 if(practice.active)practice.refreshLanguage();
 credits();play(autoplay);sync();
}
practice.init();library.init();buildGallery();init();setMesh();play(false);sync();
if(landscape.matches)focusView(true);
dragIntro.init();
if(gpu){
 const firstScene=library.entryScene(new URL(location.href).searchParams.get('scene'));
 if(new URL(location.href).searchParams.get('shape')==='rect')shapeTo(100);
 else if(firstScene!=='world'){st.grid=false;st.zones=false}
 select(firstScene,null,{initial:true}).then(dragIntro.ready).finally(()=>requestAnimationFrame(()=>requestAnimationFrame(startSuggestions)));
}
const usageChoice=document.querySelector('.usage-choice');
if(usageChoice){
 usageChoice.hidden=!gpu||!window.mapUsage||!!window.embedded||location.protocol==='file:';
 if(!usageChoice.hidden)try{window.mapUsage.init(()=>({five:mode===0,ready:!!photo&&!st.wire&&!st.travel&&!pendingScene,guided:practice.active}))}catch{usageChoice.hidden=true}
}

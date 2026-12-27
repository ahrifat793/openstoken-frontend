import localFont from 'next/font/local';

// All fonts are served from our own server
const dmSans = localFont({
    src: '../../node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2',
    weight: '100 1000',
    variable: '--font-dm-sans',
});

const manrope = localFont({
    src: '../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2',
    weight: '200 800',
    variable: '--font-manrope',
});

const dmMono = localFont({
    src: [
        { path: '../../node_modules/@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2', weight: '400' },
        { path: '../../node_modules/@fontsource/dm-mono/files/dm-mono-latin-500-normal.woff2', weight: '500' },
    ],
    variable: '--font-dm-mono',
    adjustFontFallback: false,
});

// The browser only loads the Bangla font when there is Bangla text on the page
const bangla = localFont({
    src: '../../node_modules/@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2',
    weight: '100 900',
    variable: '--font-bangla',
    preload: false,
    adjustFontFallback: false,
    declarations: [{ prop: 'unicode-range', value: 'U+0951-0952, U+0964-0965, U+0980-09FE, U+200C-200D, U+20B9, U+25CC' }],
});

// The same font, a little bigger: buttons and labels are 11 to 12px, too small for Bangla
const banglaLabel = localFont({
    src: '../../node_modules/@fontsource-variable/noto-sans-bengali/files/noto-sans-bengali-bengali-wght-normal.woff2',
    weight: '100 900',
    variable: '--font-bangla-label',
    preload: false,
    adjustFontFallback: false,
    declarations: [
        { prop: 'unicode-range', value: 'U+0951-0952, U+0964-0965, U+0980-09FE, U+200C-200D, U+20B9, U+25CC' },
        { prop: 'size-adjust', value: '115%' },
    ],
});

export const fontVariables = [dmSans, manrope, dmMono, bangla, banglaLabel].map((font) => font.variable).join(' ');

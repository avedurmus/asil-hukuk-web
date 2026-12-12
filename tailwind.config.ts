import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        // Blog ve SSS içerikleri data/ altında HTML dizesi olarak tutuluyor;
        // bu dosyalar taranmazsa içerikteki yardımcı sınıflar üretilmez.
        "./data/**/*.{js,ts}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
                serif: ['var(--font-playfair)', 'serif'],
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic":
                    "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
            },
            colors: {
                // Gece laciverti — eski tonlara göre daha doygun ve derin; koyu bölümler
                // daha "kurumsal", açık zeminde metinler daha net görünür.
                primary: {
                    50: '#f2f5fa',
                    100: '#e2e8f2',
                    200: '#c3d0e4',
                    300: '#95abcd',
                    400: '#6584b3',
                    500: '#43669b',
                    600: '#32517e',
                    700: '#274167',
                    800: '#1c3153',
                    900: '#13233e', // Ana lacivert
                    950: '#0a1529',
                },
                // Pirinç altını — eski mat altından biraz daha sıcak ve canlı;
                // fildişi zeminde 700 tonu metin için WCAG AA kontrastını korur.
                gold: {
                    50: '#fbf7ee',
                    100: '#f5ead1',
                    200: '#ebd4a4',
                    300: '#dfba75',
                    400: '#d2a456',
                    500: '#bf8d3d', // Vurgu altını
                    600: '#a1732f',
                    700: '#805a27',
                    800: '#664725',
                    900: '#543b21',
                    950: '#2e1f10',
                },
                // Sıcak fildişi zeminler (kâğıt dokusu hissi)
                ivory: {
                    50: '#fdfbf6',
                    100: '#f8f4eb',
                    200: '#efe8d9',
                    300: '#e3d9c4',
                },
                // In-between slate shades used across the site for finer
                // light/dark contrast steps than Tailwind's default scale.
                slate: {
                    150: '#eaeef4',
                    250: '#d6dee8',
                    350: '#b0bccc',
                    450: '#7c8ca2',
                    // Varsayılan #64748b açık zeminde (ivory) WCAG AA eşiğinin (4.5:1) altında kalıyordu.
                    500: '#5b6a80',
                    550: '#56647a',
                    650: '#3d4b5f',
                    750: '#283548',
                    850: '#162032',
                }
            },
            boxShadow: {
                // Kartların hover'da kazandığı yumuşak, markaya uygun derinlik
                'card': '0 1px 2px 0 rgb(15 23 42 / 0.04), 0 1px 3px 0 rgb(15 23 42 / 0.06)',
                'card-hover': '0 18px 40px -12px rgb(19 35 62 / 0.24), 0 4px 10px -4px rgb(15 23 42 / 0.10)',
                'gold-glow': '0 0 0 1px rgb(191 141 61 / 0.35), 0 12px 32px -12px rgb(191 141 61 / 0.45)',
                'elegant': '0 30px 60px -20px rgb(10 21 41 / 0.28), 0 12px 24px -12px rgb(10 21 41 / 0.12)',
            },
            keyframes: {
                // Hero ve bölüm arkalarındaki yumuşak gradyan kütleleri
                blob: {
                    '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
                    '33%': { transform: 'translate(28px, -38px) scale(1.08)' },
                    '66%': { transform: 'translate(-22px, 22px) scale(0.94)' },
                },
                'fade-up': {
                    '0%': { opacity: '0', transform: 'translateY(18px)' },
                    '100%': { opacity: '1', transform: 'none' },
                },
                'soft-pulse': {
                    '0%': { boxShadow: '0 0 0 0 rgb(34 197 94 / 0.45)' },
                    '70%': { boxShadow: '0 0 0 14px rgb(34 197 94 / 0)' },
                    '100%': { boxShadow: '0 0 0 0 rgb(34 197 94 / 0)' },
                },
                'gold-sweep': {
                    '0%': { backgroundPosition: '200% 0' },
                    '100%': { backgroundPosition: '-200% 0' },
                },
            },
            animation: {
                blob: 'blob 18s ease-in-out infinite',
                'fade-up': 'fade-up 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
                'gold-sweep': 'gold-sweep 6s linear infinite',
                'soft-pulse': 'soft-pulse 2.4s ease-out infinite',
            },
        },
    },
    plugins: [],
};
export default config;

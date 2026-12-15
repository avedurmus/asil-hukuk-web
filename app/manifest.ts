import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: 'Asil Hukuk | Av. Emre Durmuş',
        short_name: 'Asil Hukuk',
        description: 'İstanbul Kartal Hukuk Bürosu',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#13233e',
        lang: 'tr',
        icons: [
            {
                src: '/icon.png',
                sizes: '512x512',
                type: 'image/png',
            },
            {
                src: '/icon-192.png',
                sizes: '192x192',
                type: 'image/png',
            },
            {
                src: '/apple-icon.png',
                sizes: '180x180',
                type: 'image/png',
            },
        ],
    }
}

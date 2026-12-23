import { getAdminFirestore } from "../firebase/firebaseAdmin";
import { PostType } from "../firebase/types";
import { hasEdition, listEditionDates } from "../lib/weeklyEditions";
import type { AlbumType } from "./account/editAlbum";

const DEFAULT_SITE_URL = 'https://www.roorkee.org';

function toIsoDate(timestamp?: number) {
        if (!timestamp) return undefined;
        try {
                return new Date(timestamp).toISOString();
        } catch {
                return undefined;
        }
}

// Slugs, categories and IDs are written by users, so they're escaped before
// going into the XML.
function escapeXml(value: string) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function generateSiteMap(siteUrl: string, posts: PostType[], albums: AlbumType[]) {
    return `<?xml version="1.0" encoding="UTF-8"?>
   <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
         <url>
             <loc>${siteUrl}/</loc>
             <changefreq>weekly</changefreq>
             <priority>1.0</priority>
         </url>
     <url>
             <loc>${siteUrl}/disclaimer</loc>
             <changefreq>yearly</changefreq>
             <priority>0.3</priority>
     </url>
     <url>
             <loc>${siteUrl}/privacy</loc>
             <changefreq>yearly</changefreq>
             <priority>0.3</priority>
     </url>
     <url>
             <loc>${siteUrl}/contact</loc>
             <changefreq>yearly</changefreq>
             <priority>0.3</priority>
     </url>
     <url>
             <loc>${siteUrl}/weather/roorkee-in</loc>
             <changefreq>daily</changefreq>
             <priority>0.8</priority>
     </url>
         <url>
             <loc>${siteUrl}/news/1</loc>
             <changefreq>daily</changefreq>
             <priority>0.8</priority>
         </url>
         <url>
             <loc>${siteUrl}/albums</loc>
             <changefreq>weekly</changefreq>
             <priority>0.8</priority>
         </url>
         <url>
             <loc>${siteUrl}/events</loc>
             <changefreq>daily</changefreq>
             <priority>0.8</priority>
         </url>
     ${listEditionDates()
                        .flatMap((date) => [`/weekly/${date}`, ...(hasEdition(date, 'hi') ? [`/weekly/hi/${date}`] : [])])
                        .map((path) => `
            <url>
                                <loc>${siteUrl}${escapeXml(path)}</loc>
                                <changefreq>weekly</changefreq>
                                <priority>0.7</priority>
            </url>
            `)
                        .join('')}
     ${posts
                        .map(({ category, slug, updateDate }) => {
                                const lastmod = toIsoDate(updateDate);
                return `
            <url>
                                <loc>${siteUrl}/post/${escapeXml(category)}/${escapeXml(slug)}</loc>
                                ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
                                <changefreq>monthly</changefreq>
                                <priority>0.7</priority>
            </url>
            `;
            })
            .join('')}
         ${albums
                        .map(({ id, updateDate }) => {
                                const lastmod = toIsoDate(updateDate);
                return `
            <url>
                                <loc>${siteUrl}/album/${escapeXml(id)}</loc>
                                ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
                                <changefreq>monthly</changefreq>
                                <priority>0.6</priority>
            </url>
            `;
            })
            .join('')}
   </urlset>
 `;
}

function SiteMap() {
    // getServerSideProps will do the heavy lifting
}

export async function getServerSideProps({ res }) {
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');
    const db = getAdminFirestore();
    const [postsSnap, albumsSnap] = await Promise.all([
        db.collection('posts').where('public', '==', true).get(),
        db.collection('albums').where('public', '==', true).where('approved', '==', true).get(),
    ]);
    const posts = postsSnap.docs.map(d => ({ ...(d.data() as PostType), id: d.id }));
    // Stored album documents can hold an empty `id` field, so the document ID must win.
    const albums = albumsSnap.docs.map(d => ({ ...(d.data() as AlbumType), id: d.id }));

    // We generate the XML sitemap with the posts data
    const sitemap = generateSiteMap(siteUrl, posts, albums);

    res.setHeader('Content-Type', 'text/xml');
    // Cache at the Vercel edge so crawler hits don't each read every post and album.
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    res.statusCode = 200;
    // we send the XML to the browser
    res.write(sitemap);
    res.end();

    return {
        props: {},
    };
}

export default SiteMap;
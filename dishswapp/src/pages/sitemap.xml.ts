import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { supabase } from '../lib/supabase';

export const prerender = false;

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const origin = site?.origin ?? 'https://dishswapp.pgmja.com';
  const urls = new Map<string, string | undefined>([
    ['/', undefined],
    ['/about/', undefined],
    ['/donate/', undefined],
    ['/recipes/', undefined],
  ]);
  const cuisines = new Set<string>();
  const pageSize = 1000;
  let offset = 0;

  while (true) {
    const { data, error } = await supabase
      .from('recipes')
      .select('slug, updated_at, tags')
      .eq('status', 'live')
      .order('slug', { ascending: true })
      .range(offset, offset + pageSize - 1);

    if (error) throw new Error(`Failed to load live recipes for sitemap: ${error.message}`);

    const recipes = data ?? [];
    for (const recipe of recipes) {
      urls.set(`/recipes/${encodeURIComponent(recipe.slug)}/`, recipe.updated_at);
      for (const tag of recipe.tags ?? []) cuisines.add(tag);
    }

    if (recipes.length < pageSize) break;
    offset += recipes.length;
  }

  for (const cuisine of cuisines) {
    urls.set(`/cuisine/${encodeURIComponent(cuisine)}/`, undefined);
  }

  const posts = await getCollection('posts');
  for (const post of posts) {
    const postPath = post.id.split('/').map(encodeURIComponent).join('/');
    urls.set(`/posts/${postPath}/`, undefined);
  }

  const entries = [...urls].map(([path, lastModified]) => {
    const lastmod = lastModified ? `<lastmod>${escapeXml(new Date(lastModified).toISOString())}</lastmod>` : '';
    return `<url><loc>${escapeXml(new URL(path, origin).href)}</loc>${lastmod}</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
};

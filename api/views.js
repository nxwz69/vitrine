// api/views.js — Vercel Serverless Function
// Utilise Vercel KV (Redis) pour stocker le compteur
// Setup : vercel env add KV_REST_API_URL + KV_REST_API_TOKEN
// via : vercel.com > ton projet > Storage > Connect KV Database (gratuit jusqu'à 30k req/mois)

export const config = { runtime: "edge" };

export default async function handler(req) {
  const origin = req.headers.get("origin") || "*";

  const corsHeaders = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const KV_URL   = process.env.KV_REST_API_URL;
  const KV_TOKEN = process.env.KV_REST_API_TOKEN;

  if (!KV_URL || !KV_TOKEN) {
    return new Response(JSON.stringify({ error: "KV not configured", count: 0 }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // INCR atomique : incrémente et retourne la nouvelle valeur
    const res = await fetch(`${KV_URL}/incr/pageviews`, {
      headers: { Authorization: `Bearer ${KV_TOKEN}` },
    });
    const data = await res.json();
    const count = data.result ?? 0;

    return new Response(JSON.stringify({ count }), {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message, count: 0 }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
}

module.exports = function handler(req,res) {
 const url=process.env.SUPABASE_URL, key=process.env.SUPABASE_PUBLISHABLE_KEY;
 if (!url || !key?.startsWith('sb_publishable_')) return res.status(503).json({error:'Falta configurar Supabase en Vercel.'});
 return res.status(200).json({url:url.replace(/\/$/,''),key});
};

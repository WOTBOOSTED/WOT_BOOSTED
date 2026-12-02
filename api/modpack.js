// Дані останнього релізу модпака WB для сторінки «Модпак».
// Читає останній реліз на GitHub і віддає версію, клієнт, дату та розмір файлу.
// Відповідь кешується на Vercel на 5 хвилин — новий реліз з'являється на сайті сам.
const REPO = 'WOTBOOSTED/WOT_BOOSTED';
const ASSET = 'WB_26.exe';

module.exports = async (req, res) => {
  try {
    const r = await fetch('https://api.github.com/repos/' + REPO + '/releases/latest', {
      headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'wotboosted.com' }
    });
    if (!r.ok) throw new Error('github ' + r.status);
    const rel = await r.json();
    const ver = /modpack-v(\d+)/.exec(rel.tag_name || '');
    const client = /клієнт[^0-9]*(\d+(?:\.\d+){1,3})/i.exec(rel.body || '');
    const asset = (rel.assets || []).find(a => a.name === ASSET);
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    res.status(200).json({
      version: ver ? Number(ver[1]) : null,
      client: client ? client[1] : null,
      date: rel.published_at || null,
      size: asset ? asset.size : null
    });
  } catch (e) {
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    res.status(200).json({ version: null, client: null, date: null, size: null });
  }
};

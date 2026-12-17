// AI grader for the labour & trade-union law exam.
// Deploy: cd workers/grader && npx wrangler deploy
// URL: https://mostashar-grader.elmostashar-official.workers.dev/grade
// The site blocks POST at the edge (every POST to elmostashar.pages.dev returns 405),
// so this endpoint has to live on a Worker, not a Pages Function.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'content-type'
};
const j = (o, s) => new Response(JSON.stringify(o), {
  status: s,
  headers: { 'content-type': 'application/json; charset=utf-8', ...CORS }
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (request.method === 'GET') return j({ ok: true, service: 'mostashar-grader' }, 200);
    if (request.method !== 'POST') return j({ ok: false, error: 'method not allowed' }, 405);
    if (url.pathname !== '/grade' && url.pathname !== '/') return j({ ok: false, error: 'not found' }, 404);
    let stage = 'start';
    try {
      stage = 'parse';
      const body = await request.json();
      const prompt = String(body.prompt || '');
      const answer = String(body.answer || '');
      const modelAnswer = String(body.modelAnswer || '');
      const elements = Array.isArray(body.elements) ? body.elements.map(String) : [];
      if (!prompt || !answer) return j({ ok: false, error: 'prompt and answer required' }, 400);
      stage = 'binding';
      if (!env || !env.AI) return j({ ok: false, stage, error: 'AI binding missing' }, 500);
      stage = 'prompt';
      const sys = 'أنت مصحح امتحانات في كلية الحقوق المصرية، مادة قانون العمل والقانون النقابي (قانون العمل 14 لسنة 2025 وقانون المنظمات النقابية 213 لسنة 2017). بتصحح إجابة طالب مقالية على سؤال واحد. متضيفش معلومة من عندك ومتخمنش. رجّع JSON فقط.';
      const list = elements.map((e, i) => (i + 1) + '. ' + e).join('\n');
      const user = 'السؤال:\n' + prompt + '\n\nعناصر الإجابة المطلوبة:\n' + list +
        '\n\nنموذج الإجابة:\n' + modelAnswer + '\n\nإجابة الطالب:\n' + answer +
        '\n\nرجّع JSON بالشكل ده بالحرف:\n' +
        '{"verdict":"صحيحة|ناقصة|ضعيفة|خارج الموضوع","matched":[أرقام العناصر اللي ذكرها الطالب],"missing":[أرقام العناصر الناقصة],"extra":["معلومات مش من عناصر الإجابة"],"strengths":["نقاط قوة حقيقية"],"errors":["أخطاء قانونية أو أرقام غلط"],"score":0,"comment":"سطرين بالمصري"}';
      stage = 'run';
      const out = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [{ role: 'system', content: sys }, { role: 'user', content: user }],
        max_tokens: 600,
        temperature: 0.2
      });
      stage = 'parse_out';
      const raw = (out && (out.response !== undefined ? out.response : (out.result !== undefined ? out.result : out))) || '';
      const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
      let grade = null;
      try { const m = text.match(/\{[\s\S]*\}/); grade = m ? JSON.parse(m[0]) : null; } catch (e) {}
      return j({ ok: true, grade, raw: text.slice(0, 800) }, 200);
    } catch (e) {
      return j({ ok: false, stage, error: String((e && e.stack) || e) }, 500);
    }
  }
};

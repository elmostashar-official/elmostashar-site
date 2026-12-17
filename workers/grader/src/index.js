export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "content-type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return j({ ok: true, service: "mostashar-grader", version: 2 }, 200, cors);

    let body;
    try { body = await request.json(); } catch (e) { return j({ ok: false, error: "bad json" }, 400, cors); }

    const prompt = String(body.prompt || "");
    const answer = String(body.answer || "");
    const modelAnswer = String(body.modelAnswer || "");
    const elements = Array.isArray(body.elements) ? body.elements.map(String) : [];
    if (!prompt || !answer) return j({ ok: false, error: "prompt and answer required" }, 400, cors);

    const total = elements.length;

    const sys = [
      "أنت مصحح امتحانات في كلية الحقوق، مادة قانون العمل والقانون النقابي (قانون العمل 14 لسنة 2025 وقانون المنظمات النقابية 213 لسنة 2017).",
      "بتصحح إجابة طالب مقالية على سؤال واحد، ومهمتك تعرف الطالب ذكر أنهي عناصر من عناصر الإجابة المطلوبة.",
      "قواعد إلزامية:",
      "١. ممنوع ترجع حقل score أو أي درجة أو نسبة. الدرجة بتتحسب برة البرنامج من matched و missing.",
      "٢. matched = أرقام العناصر اللي الطالب ذكر معناها، حتى لو بصياغة مختلفة أو بترتيب مختلف. missing = أرقام كل العناصر اللي مذكرهاش.",
      "٣. كل رقم يظهر مرة واحدة بس في القوائم، ومجموع matched + missing لازم يساوي عدد العناصر بالظبط.",
      "٤. errors = أخطاء فعلية بس، يعني: رقم أو مدة أو مادة غلط، أو قاعدة تخالف نموذج الإجابة صراحةً. ممنوع تحسب عنصر ناقص أو صياغة مختلفة أو معلومة زيادة أو نقص في التفاصيل كخطأ. لو مفيش أخطاء فعلية ارجع [].",
      "٥. extra = معلومات في إجابة الطالب مش موجودة في عناصر الإجابة ومش غلط.",
      "٦. verdict: صحيحة لو matched كل العناصر؛ ناقصة لو الطالب ذكر نص العناصر أو أكتر؛ ضعيفة لو أقل من النص بس الإجابة في موضوع السؤال؛ خارج الموضوع لو الإجابة مش بتجاوب على السؤال.",
      "٧. strengths = نقاط قوة حقيقية بس، ولو مفيش ارجع [].",
      "٨. comment = سطرين بالمصري: إيه اللي ناقص وإيه اللي يظبطه.",
      "متضيفش معلومة من عندك ومتخمنش. رجّع JSON فقط من غير أي كلام قبله أو بعده."
    ].join("\n");

    const list = elements.map(function (e, i) { return (i + 1) + ". " + e; }).join("\n");
    const user = "السؤال:\n" + prompt +
      "\n\nعناصر الإجابة المطلوبة (" + total + " عنصر):\n" + list +
      "\n\nنموذج الإجابة:\n" + modelAnswer +
      "\n\nإجابة الطالب:\n" + answer +
      "\n\nرجّع JSON بالشكل ده بالحرف، من غير أي حقل زيادة:\n" +
      '{"verdict":"صحيحة|ناقصة|ضعيفة|خارج الموضوع","matched":[],"missing":[],"extra":[],"strengths":[],"errors":[],"comment":""}';

    let out, text = "", err = null;
    try {
      out = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
        messages: [{ role: "system", content: sys }, { role: "user", content: user }],
        max_tokens: 700,
        temperature: 0.1
      });
      const rawOut = (out && (out.response !== undefined ? out.response : (out.result !== undefined ? out.result : out)));
      text = typeof rawOut === "string" ? rawOut : JSON.stringify(rawOut || "");
    } catch (e) { err = String(e && e.message || e); }

    let parsed = null;
    try { if (typeof text !== "string") text = String(text); const m = text.match(/\{[\s\S]*\}/); parsed = m ? JSON.parse(m[0]) : null; } catch (e) {}

    const grade = normalize(parsed, total);
    return j({ ok: !err, error: err, grade: grade, raw: text.slice(0, 1500) }, err ? 500 : 200, cors);
  }
};

// الدرجة بتتحسب هنا من matched/missing، مش من الموديل.
function normalize(g, total) {
  if (!g || typeof g !== "object") return null;
  const clean = function (arr) {
    if (!Array.isArray(arr)) return [];
    const seen = {};
    const out = [];
    arr.forEach(function (v) {
      const n = parseInt(String(v).replace(/[^\d]/g, ""), 10);
      if (!isFinite(n) || n < 1 || n > total || seen[n]) return;
      seen[n] = 1; out.push(n);
    });
    return out.sort(function (a, b) { return a - b; });
  };
  const matched = clean(g.matched);
  const missingModel = clean(g.missing);
  const missing = [];
  for (let i = 1; i <= total; i++) if (matched.indexOf(i) === -1) missing.push(i);
  const score = total ? Math.round((matched.length / total) * 100) : 0;

  let verdict = String(g.verdict || "").trim();
  const allowed = ["صحيحة", "ناقصة", "ضعيفة", "خارج الموضوع"];
  if (allowed.indexOf(verdict) === -1) verdict = "";
  if (!verdict) {
    const r = total ? matched.length / total : 0;
    verdict = r === 1 ? "صحيحة" : r >= 0.5 ? "ناقصة" : matched.length ? "ضعيفة" : "خارج الموضوع";
  }
  if (verdict === "صحيحة" && matched.length < total) verdict = matched.length / total >= 0.5 ? "ناقصة" : "ضعيفة";

  return {
    verdict: verdict,
    matched: matched,
    missing: missing,
    extra: Array.isArray(g.extra) ? g.extra.map(String).slice(0, 10) : [],
    strengths: Array.isArray(g.strengths) ? g.strengths.map(String).slice(0, 10) : [],
    errors: Array.isArray(g.errors) ? g.errors.map(String).slice(0, 10) : [],
    score: score,
    comment: String(g.comment || "")
  };
}

function j(o, s, cors) {
  return new Response(JSON.stringify(o), { status: s, headers: Object.assign({ "content-type": "application/json; charset=utf-8" }, cors) });
}

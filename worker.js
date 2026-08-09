const HTML = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>محاسبه‌گر وام | Loan Calculator</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css" rel="stylesheet">
  <style>
    body { font-family: 'Vazirmatn', system-ui, sans-serif; }
    .glass {
      background: rgba(255, 255, 255, 0.75);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.5);
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .fade-in { animation: fadeIn 0.4s ease-out; }
    .dir-ltr { direction: ltr; text-align: left; }
    input[type=number]::-webkit-inner-spin-button,
    input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  </style>
</head>
<body class="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 min-h-screen">
  <div id="app"></div>
  <script>
    var state = { page: 'home', rate: 18, result: null };

    async function loadRate() {
      try {
        var r = await fetch('/api/rate');
        var d = await r.json();
        state.rate = d.rate;
      } catch(e) {}
      render();
    }

    async function calc(ev) {
      ev.preventDefault();
      var f = ev.target;
      var data = {
        amount: parseFloat(f.amount.value),
        months: parseFloat(f.months.value),
        checks: parseFloat(f.checks.value)
      };
      if(!data.amount || !data.months || !data.checks) return;
      try {
        var r = await fetch('/api/calculate', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify(data)
        });
        var d = await r.json();
        if(d.error) { alert(d.error); return; }
        state.result = d;
        render();
      } catch(e) { alert('خطا در محاسبه'); }
    }

    async function setRate(ev) {
      ev.preventDefault();
      var f = ev.target;
      var body = {
        rate: parseFloat(f.rate.value),
        password: f.password.value
      };
      try {
        var r = await fetch('/api/rate', {
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify(body)
        });
        var d = await r.json();
        if(d.error) { alert(d.error === 'Unauthorized' ? 'رمز عبور اشتباه است' : 'خطا'); return; }
        alert('نرخ سود بروزرسانی شد');
        state.rate = body.rate;
        render();
      } catch(e) { alert('خطا'); }
    }

    function fmt(n) { return n.toLocaleString('fa-IR') + ' تومان'; }
    function nav(p) { state.page = p; render(); }

    function render() {
      var app = document.getElementById('app');
      if(state.page === 'admin') { app.innerHTML = renderAdmin(); return; }
      app.innerHTML = renderHome();
    }

    function renderHome() {
      var res = state.result ? renderRes() : '';
      return '<div class="min-h-screen flex items-center justify-center p-4">' +
        '<div class="w-full max-w-md">' +
          '<div class="text-center mb-8 fade-in">' +
            '<h1 class="text-3xl font-bold text-indigo-900 mb-2">محاسبه‌گر وام</h1>' +
            '<p class="text-indigo-600">محاسبه سود و اقساط به صورت آنی</p>' +
          '</div>' +
          '<div class="glass rounded-2xl shadow-xl p-6 mb-6 fade-in">' +
            '<form onsubmit="calc(event)" class="space-y-4">' +
              '<div><label class="block text-sm font-medium text-gray-700 mb-1">مبلغ وام (تومان)</label>' +
              '<input type="number" name="amount" required min="1" class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition dir-ltr" placeholder="100000000"></div>' +
              '<div><label class="block text-sm font-medium text-gray-700 mb-1">مدت بازپرداخت (ماه)</label>' +
              '<input type="number" name="months" required min="1" class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition dir-ltr" placeholder="12"></div>' +
              '<div><label class="block text-sm font-medium text-gray-700 mb-1">تعداد چک</label>' +
              '<input type="number" name="checks" required min="1" class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition dir-ltr" placeholder="4"></div>' +
              '<button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-indigo-200">محاسبه</button>' +
            '</form>' +
          '</div>' +
          res +
          '<div class="text-center mt-6"><button onclick="nav(\'admin\')" class="text-sm text-gray-500 hover:text-indigo-600 transition">پنل مدیریت ←</button></div>' +
        '</div>' +
      '</div>';
    }

    function renderRes() {
      var r = state.result;
      return '<div class="glass rounded-2xl shadow-xl p-6 fade-in border-r-4 border-indigo-500">' +
        '<h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center"><span class="w-2 h-2 bg-green-500 rounded-full ml-2"></span>نتایج محاسبه</h3>' +
        '<div class="space-y-3">' +
          '<div class="flex justify-between p-3 bg-white/50 rounded-lg"><span class="text-gray-600">نرخ سود سالانه</span><span class="font-bold text-indigo-700">' + r.rate + '%</span></div>' +
          '<div class="flex justify-between p-3 bg-white/50 rounded-lg"><span class="text-gray-600">اصل وام</span><span class="font-bold text-gray-800">' + fmt(r.principal) + '</span></div>' +
          '<div class="flex justify-between p-3 bg-amber-50 rounded-lg border border-amber-100"><span class="text-amber-700">مبلغ سود</span><span class="font-bold text-amber-600">' + fmt(r.interest) + '</span></div>' +
          '<div class="flex justify-between p-3 bg-indigo-50 rounded-lg border border-indigo-100"><span class="text-indigo-700">کل بدهی</span><span class="font-bold text-indigo-700 text-lg">' + fmt(r.total) + '</span></div>' +
          '<div class="flex justify-between p-3 bg-green-50 rounded-lg border border-green-100"><span class="text-green-700">مبلغ هر چک</span><span class="font-bold text-green-700 text-lg">' + fmt(r.checkAmount) + '</span></div>' +
        '</div>' +
        '<div class="mt-4 text-xs text-gray-500 text-center">' + r.checks.toLocaleString('fa-IR') + ' چک در ' + r.months.toLocaleString('fa-IR') + ' ماه</div>' +
      '</div>';
    }

    function renderAdmin() {
      return '<div class="min-h-screen flex items-center justify-center p-4">' +
        '<div class="w-full max-w-md">' +
          '<div class="text-center mb-8 fade-in">' +
            '<h1 class="text-3xl font-bold text-indigo-900 mb-2">پنل مدیریت</h1>' +
            '<p class="text-indigo-600">تنظیم نرخ سود سالانه</p>' +
          '</div>' +
          '<div class="glass rounded-2xl shadow-xl p-6 fade-in">' +
            '<div class="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-100">' +
              '<div class="text-sm text-indigo-600 mb-1">نرخ سود فعلی</div>' +
              '<div class="text-2xl font-bold text-indigo-800">' + state.rate + '%</div>' +
              '<div class="text-xs text-gray-500 mt-1">سالانه</div>' +
            '</div>' +
            '<form onsubmit="setRate(event)" class="space-y-4">' +
              '<div><label class="block text-sm font-medium text-gray-700 mb-1">رمز عبور ادمین</label>' +
              '<input type="password" name="password" required class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition dir-ltr" placeholder="رمز عبور"></div>' +
              '<div><label class="block text-sm font-medium text-gray-700 mb-1">نرخ سود جدید (% سالانه)</label>' +
              '<input type="number" name="rate" required min="0" max="100" step="0.1" value="' + state.rate + '" class="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition dir-ltr" placeholder="18"></div>' +
              '<button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-indigo-200">بروزرسانی نرخ سود</button>' +
            '</form>' +
          '</div>' +
          '<div class="text-center mt-6"><button onclick="nav(\'home\')" class="text-sm text-gray-500 hover:text-indigo-600 transition">→ بازگشت به صفحه اصلی</button></div>' +
        '</div>' +
      '</div>';
    }

    loadRate();
  </script>
</body>
</html>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    };

    if (method === 'OPTIONS') return new Response(null, { headers: cors });

    if (path === '/api/rate' && method === 'GET') {
      const rate = await env.LOAN_KV?.get('interest_rate') || '18';
      return json({ rate: parseFloat(rate) }, cors);
    }

    if (path === '/api/rate' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const { rate, password } = body;
      const adminPass = env.ADMIN_PASSWORD || 'admin123';

      if (password !== adminPass) {
        return json({ error: 'Unauthorized' }, cors, 401);
      }
      if (rate === undefined || isNaN(rate)) {
        return json({ error: 'Invalid rate' }, cors, 400);
      }
      await env.LOAN_KV?.put('interest_rate', rate.toString());
      return json({ success: true, rate }, cors);
    }

    if (path === '/api/calculate' && method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const { amount, months, checks } = body;

      if (!amount || !months || !checks || amount <= 0 || months <= 0 || checks <= 0) {
        return json({ error: 'Invalid input' }, cors, 400);
      }

      const rateStr = await env.LOAN_KV?.get('interest_rate') || '18';
      const rate = parseFloat(rateStr);
      const interest = amount * (rate / 100) * (months / 12);
      const total = amount + interest;
      const checkAmount = total / checks;

      return json({
        principal: amount,
        months: months,
        checks: checks,
        rate: rate,
        interest: Math.round(interest),
        total: Math.round(total),
        checkAmount: Math.round(checkAmount)
      }, cors);
    }

    return new Response(HTML, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
};

function json(data, cors, status = 200) {
  return new Response(JSON.stringify(data), {
    status: status,
    headers: { ...cors, 'Content-Type': 'application/json' }
  });
}

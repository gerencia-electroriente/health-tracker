// ============================================
// VitalQuest v2 - AI-Powered Health Tracker
// ============================================

// ---- STORE ----
const DB = 'vitalquest_v2';
const getStore = () => JSON.parse(localStorage.getItem(DB) || 'null') || defaultStore();
const save = () => localStorage.setItem(DB, JSON.stringify(S));

function defaultStore() {
    return {
        profile: { name: '', level: 1, xp: 0, totalXp: 0, streak: 0, bestStreak: 0, days: 0, lastDate: null },
        goals: { cal: 2000, prot: 150, water: 8, steps: 10000, weightGoal: null },
        apiKey: '',
        food: {},       // { 'YYYY-MM-DD': [ { meal, name, qty, unit, cal, prot, carbs, fats, fiber, sodium, time } ] }
        water: {},      // { 'YYYY-MM-DD': n }
        exercise: {},   // { 'YYYY-MM-DD': [ { type, duration, cal, distance, hr, notes, time } ] }
        vitals: {},     // { 'YYYY-MM-DD': { weight, bpSys, bpDia, hr, sleep, glucose, steps } }
        mood: {},       // { 'YYYY-MM-DD': [ { mood, note, time } ] }
        market: [],     // [ { name, qty, unit, price, category, date } ]
        achievements: {},
        customFoods: [],
        chatHistory: [],
        importLog: []
    };
}

let S = getStore();
let viewDate = today();

// ---- FOOD DATABASE (per 100g/ml) ----
const FOODS = [
    // Frutas
    {n:'Banano',c:89,p:1.1,cb:23,f:0.3,fb:2.6,s:1},{n:'Manzana',c:52,p:0.3,cb:14,f:0.2,fb:2.4,s:1},
    {n:'Fresa',c:32,p:0.7,cb:7.7,f:0.3,fb:2,s:1},{n:'Mango',c:60,p:0.8,cb:15,f:0.4,fb:1.6,s:2},
    {n:'Papaya',c:43,p:0.5,cb:11,f:0.3,fb:1.7,s:8},{n:'Naranja',c:47,p:0.9,cb:12,f:0.1,fb:2.4,s:0},
    {n:'Piña',c:50,p:0.5,cb:13,f:0.1,fb:1.4,s:1},{n:'Sandia',c:30,p:0.6,cb:7.6,f:0.2,fb:0.4,s:1},
    {n:'Aguacate',c:160,p:2,cb:8.5,f:15,fb:6.7,s:7},{n:'Uvas',c:69,p:0.7,cb:18,f:0.2,fb:0.9,s:2},
    {n:'Guanabana',c:66,p:1,cb:17,f:0.3,fb:3.3,s:14},{n:'Lulo',c:25,p:0.6,cb:5.7,f:0.1,fb:1.1,s:4},
    {n:'Maracuya',c:97,p:2.2,cb:23,f:0.7,fb:10,s:28},{n:'Mandarina',c:53,p:0.8,cb:13,f:0.3,fb:1.8,s:2},
    // Verduras
    {n:'Tomate',c:18,p:0.9,cb:3.9,f:0.2,fb:1.2,s:5},{n:'Cebolla',c:40,p:1.1,cb:9.3,f:0.1,fb:1.7,s:4},
    {n:'Zanahoria',c:41,p:0.9,cb:10,f:0.2,fb:2.8,s:69},{n:'Brocoli',c:34,p:2.8,cb:7,f:0.4,fb:2.6,s:33},
    {n:'Espinaca',c:23,p:2.9,cb:3.6,f:0.4,fb:2.2,s:79},{n:'Lechuga',c:15,p:1.4,cb:2.9,f:0.2,fb:1.3,s:28},
    {n:'Papa',c:77,p:2,cb:17,f:0.1,fb:2.2,s:6},{n:'Yuca',c:160,p:1.4,cb:38,f:0.3,fb:1.8,s:14},
    {n:'Platano verde',c:122,p:1.3,cb:32,f:0.4,fb:2.3,s:4},{n:'Pepino',c:15,p:0.7,cb:3.6,f:0.1,fb:0.5,s:2},
    {n:'Pimenton',c:26,p:1,cb:6,f:0.3,fb:2,s:4},
    // Proteinas
    {n:'Pechuga de pollo',c:165,p:31,cb:0,f:3.6,fb:0,s:74},{n:'Carne molida res',c:250,p:26,cb:0,f:15,fb:0,s:75},
    {n:'Salmon',c:208,p:20,cb:0,f:13,fb:0,s:59},{n:'Atun en lata',c:116,p:26,cb:0,f:0.8,fb:0,s:338},
    {n:'Huevo (1 und ~50g)',c:78,p:6.3,cb:0.6,f:5.3,fb:0,s:62,sv:50},{n:'Cerdo lomo',c:143,p:26,cb:0,f:3.5,fb:0,s:53},
    {n:'Tilapia',c:96,p:20,cb:0,f:1.7,fb:0,s:52},{n:'Tofu',c:76,p:8,cb:1.9,f:4.8,fb:0.3,s:7},
    {n:'Lentejas cocidas',c:116,p:9,cb:20,f:0.4,fb:7.9,s:2},{n:'Frijoles cocidos',c:127,p:8.7,cb:22,f:0.5,fb:6.4,s:2},
    {n:'Garbanzos cocidos',c:164,p:8.9,cb:27,f:2.6,fb:7.6,s:7},
    // Lacteos
    {n:'Leche entera',c:61,p:3.2,cb:4.8,f:3.3,fb:0,s:43},{n:'Leche descremada',c:34,p:3.4,cb:5,f:0.1,fb:0,s:42},
    {n:'Yogur natural',c:61,p:3.5,cb:4.7,f:3.3,fb:0,s:46},{n:'Yogur griego',c:97,p:9,cb:3.6,f:5,fb:0,s:35},
    {n:'Queso campesino',c:300,p:20,cb:2,f:24,fb:0,s:600},{n:'Queso mozzarella',c:280,p:28,cb:3.1,f:17,fb:0,s:627},
    // Granos
    {n:'Arroz blanco cocido',c:130,p:2.7,cb:28,f:0.3,fb:0.4,s:1},{n:'Arroz integral cocido',c:111,p:2.6,cb:23,f:0.9,fb:1.8,s:5},
    {n:'Avena en hojuelas',c:389,p:17,cb:66,f:6.9,fb:11,s:2},{n:'Pan blanco',c:265,p:9,cb:49,f:3.2,fb:2.7,s:491},
    {n:'Pan integral',c:247,p:13,cb:41,f:3.4,fb:6,s:400},{n:'Arepa de maiz',c:200,p:4.5,cb:38,f:3.5,fb:2.5,s:300},
    {n:'Pasta cocida',c:131,p:5,cb:25,f:1.1,fb:1.8,s:1},{n:'Quinoa cocida',c:120,p:4.4,cb:21,f:1.9,fb:2.8,s:7},
    {n:'Granola',c:471,p:10,cb:64,f:20,fb:5.3,s:26},
    // Snacks
    {n:'Almendras',c:579,p:21,cb:22,f:50,fb:12,s:1},{n:'Mani',c:567,p:26,cb:16,f:49,fb:8.5,s:18},
    {n:'Chocolate oscuro',c:598,p:7.8,cb:46,f:43,fb:11,s:20},{n:'Mantequilla de mani',c:588,p:25,cb:20,f:50,fb:6,s:459},
    // Bebidas
    {n:'Cafe negro',c:2,p:0.3,cb:0,f:0,fb:0,s:5,sv:240},{n:'Jugo de naranja',c:45,p:0.7,cb:10,f:0.2,fb:0.2,s:1},
    {n:'Coca-Cola',c:42,p:0,cb:11,f:0,fb:0,s:4},{n:'Agua de panela',c:70,p:0.1,cb:18,f:0,fb:0,s:15},
    {n:'Proteina whey (scoop)',c:120,p:24,cb:3,f:1.5,fb:0,s:130,sv:30},
    // Aceites
    {n:'Aceite de oliva',c:884,p:0,cb:0,f:100,fb:0,s:2},{n:'Miel',c:304,p:0.3,cb:82,f:0,fb:0.2,s:4},
    // Platos colombianos
    {n:'Bandeja paisa',c:170,p:9,cb:18,f:7,fb:1.6,s:240,sv:500},{n:'Ajiaco',c:88,p:6.3,cb:10,f:2.5,fb:1.3,s:200,sv:400},
    {n:'Empanada',c:313,p:10,cb:35,f:15,fb:2.5,s:438,sv:80},{n:'Arepa con queso',c:215,p:7.7,cb:29,f:7.7,fb:1.9,s:385,sv:130},
    {n:'Caldo de costilla',c:60,p:5,cb:4,f:2.7,fb:0.3,s:233,sv:300},{n:'Sancocho',c:89,p:6.7,cb:10,f:2.7,fb:0.9,s:200,sv:450},
    {n:'Tamal',c:180,p:7.2,cb:20,f:8,fb:1.2,s:260,sv:250},{n:'Buñuelo',c:360,p:10,cb:40,f:18,fb:1,s:400,sv:50},
    {n:'Pandebono',c:333,p:10,cb:42,f:13,fb:0.8,s:467,sv:60},
    // Otros
    {n:'Cafe con leche',c:30,p:1.5,cb:3,f:1.2,fb:0,s:25,sv:200},{n:'Chocolate caliente',c:50,p:2,cb:8,f:1.5,fb:0.5,s:40,sv:200},
];

// ---- ACHIEVEMENTS ----
const ACHS = [
    {id:'first_meal',name:'Primera Comida',desc:'Registra tu primer alimento',ico:'\u{1F37D}\uFE0F',xp:20},
    {id:'streak_3',name:'Racha de 3',desc:'3 dias seguidos',ico:'\u{1F525}',xp:50},
    {id:'streak_7',name:'Semana Perfecta',desc:'7 dias seguidos',ico:'\u2B50',xp:100},
    {id:'streak_30',name:'Mes Imparable',desc:'30 dias seguidos',ico:'\u{1F451}',xp:500},
    {id:'water_8',name:'Hidratado',desc:'8 vasos en un dia',ico:'\u{1F4A7}',xp:30},
    {id:'prot_goal',name:'Maquina Proteina',desc:'Meta de proteina alcanzada',ico:'\u{1F4AA}',xp:40},
    {id:'first_ex',name:'Primer Ejercicio',desc:'Registra ejercicio',ico:'\u{1F3CB}\uFE0F',xp:20},
    {id:'log_weight',name:'Control Peso',desc:'Registra tu peso',ico:'\u2696\uFE0F',xp:20},
    {id:'log_bp',name:'Presion OK',desc:'Registra presion arterial',ico:'\u{1FA78}',xp:20},
    {id:'import_data',name:'Conectado',desc:'Importa datos externos',ico:'\u{1F4F2}',xp:30},
    {id:'level_5',name:'Nivel 5',desc:'Guerrero de la Salud',ico:'\u2694\uFE0F',xp:100},
    {id:'level_10',name:'Nivel 10',desc:'Maestro VitalQuest',ico:'\u{1F9D9}',xp:200},
    {id:'all_meals',name:'Dia Completo',desc:'3 comidas registradas',ico:'\u{1F4CB}',xp:60},
    {id:'custom_food',name:'Chef Personal',desc:'Crea alimento personalizado',ico:'\u{1F468}\u200D\u{1F373}',xp:15},
    {id:'chat_10',name:'Conversador',desc:'10 mensajes al asistente',ico:'\u{1F4AC}',xp:25},
    {id:'mood_log',name:'Autoconsciente',desc:'Registra tu estado de animo',ico:'\u{1F60A}',xp:15},
    {id:'market',name:'Comprador',desc:'Registra una compra',ico:'\u{1F6D2}',xp:25},
    {id:'insight',name:'Analista',desc:'Pide un analisis a la IA',ico:'\u{1F9E0}',xp:30},
];

const TITLES = [
    {lv:1,t:'Novato de la Salud',a:'\u{1F476}'},{lv:3,t:'Aprendiz Saludable',a:'\u{1F9D1}'},
    {lv:5,t:'Guerrero de la Salud',a:'\u{1F9D1}\u200D\u{1F52C}'},{lv:8,t:'Campeon del Bienestar',a:'\u{1F3C6}'},
    {lv:10,t:'Maestro VitalQuest',a:'\u{1F9D9}'},{lv:15,t:'Leyenda Fitness',a:'\u{1F451}'},
    {lv:20,t:'Dios de la Salud',a:'\u{1F31F}'},
];

// ---- UTILS ----
function today() { return new Date().toISOString().slice(0,10); }
function fmtDate(d) { return new Date(d+'T12:00:00').toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'}); }
function dayName(d) { return new Date(d+'T12:00:00').toLocaleDateString('es-CO',{weekday:'short'}); }
function lastN(n) { const r=[]; for(let i=n-1;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);r.push(d.toISOString().slice(0,10));} return r; }
function xpFor(lv) { return Math.floor(100*Math.pow(1.5,lv-1)); }
function titleFor(lv) { let t=TITLES[0]; TITLES.forEach(x=>{if(lv>=x.lv)t=x;}); return t; }
function nowTime() { return new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'}); }

// ---- NAVIGATION ----
function switchTab(name, btn) {
    document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
    document.getElementById('tab-'+name).classList.add('active');
    if(btn) btn.classList.add('active');
    else document.querySelector(`.nav-btn[onclick*="${name}"]`)?.classList.add('active');

    if(name==='dashboard') refreshDashboard();
    if(name==='timeline') refreshTimeline();
    if(name==='profile') refreshProfile();
}

// ---- XP / GAMIFICATION ----
function addXP(amt) {
    S.profile.xp += amt;
    S.profile.totalXp += amt;
    const need = xpFor(S.profile.level);
    if(S.profile.xp >= need) {
        S.profile.xp -= need;
        S.profile.level++;
        save();
        showLevelUp();
        checkAch('level_5', S.profile.level>=5);
        checkAch('level_10', S.profile.level>=10);
    }
    save();
    updateHeader();
    showXPToast(amt);
}

function showXPToast(amt) {
    const t = document.getElementById('xp-toast');
    document.getElementById('xp-toast-amount').textContent = amt;
    t.classList.remove('hidden');
    t.style.animation = 'none'; t.offsetHeight; t.style.animation = '';
    setTimeout(()=>t.classList.add('hidden'),1200);
}

function updateHeader() {
    const t = titleFor(S.profile.level);
    document.getElementById('hdr-avatar').textContent = t.a;
    document.getElementById('hdr-name').textContent = S.profile.name || 'VitalQuest';
    document.getElementById('hdr-level').textContent = 'Nv.'+S.profile.level;
    document.getElementById('hdr-streak').textContent = '\u{1F525} '+S.profile.streak;
    const pct = (S.profile.xp / xpFor(S.profile.level)) * 100;
    document.getElementById('hdr-xp-fill').style.width = pct+'%';
}

function updateStreak() {
    const t = today();
    if(S.profile.lastDate===t) return;
    const y = new Date(); y.setDate(y.getDate()-1);
    const yStr = y.toISOString().slice(0,10);
    S.profile.streak = (S.profile.lastDate===yStr) ? S.profile.streak+1 : 1;
    S.profile.lastDate = t;
    S.profile.days++;
    if(S.profile.streak > S.profile.bestStreak) S.profile.bestStreak = S.profile.streak;
    save();
    checkAch('streak_3', S.profile.streak>=3);
    checkAch('streak_7', S.profile.streak>=7);
    checkAch('streak_30', S.profile.streak>=30);
}

function showLevelUp() {
    const t = titleFor(S.profile.level);
    document.getElementById('level-up-number').textContent = S.profile.level;
    document.getElementById('level-up-title').textContent = t.t;
    document.getElementById('level-up-overlay').classList.remove('hidden');
}
function closeLevelUp() { document.getElementById('level-up-overlay').classList.add('hidden'); }

function checkAch(id, cond) {
    if(!cond || S.achievements[id]) return;
    const a = ACHS.find(x=>x.id===id);
    if(!a) return;
    S.achievements[id] = today();
    save();
    addXP(a.xp);
    const toast = document.getElementById('achievement-toast');
    document.getElementById('ach-toast-icon').textContent = a.ico;
    document.getElementById('ach-toast-title').textContent = a.name;
    document.getElementById('ach-toast-desc').textContent = a.desc;
    toast.classList.remove('hidden');
    setTimeout(()=>toast.classList.add('hidden'),3500);
}

// ---- AI CHAT ----
const AI_SYSTEM = `Eres VitalQuest AI, un asistente de salud personal integrado en una app. Tu rol es:

1. INTERPRETAR lo que el usuario dice sobre comida, ejercicio, estado de animo, signos vitales, mercado
2. RESPONDER de forma amigable, corta y util
3. DEVOLVER datos estructurados en JSON para que la app los registre automaticamente

REGLAS:
- Responde SIEMPRE en español
- Se breve y amigable (max 2-3 oraciones de respuesta)
- Cuando el usuario mencione COMIDA: estima calorias, proteina, carbos, grasas usando tu conocimiento nutricional. Se especifico con las cantidades. Si no da cantidad, asume una porcion normal.
- Cuando mencione EJERCICIO: estima calorias quemadas basado en tipo, duracion e intensidad
- Cuando mencione COMO SE SIENTE: clasifica su estado de animo
- Cuando mencione SIGNOS VITALES: registra los valores
- Cuando mencione MERCADO/COMPRAS: registra los productos
- Cuando pida RESUMEN o ANALISIS: analiza los datos proporcionados y da insights

FORMATO DE RESPUESTA (OBLIGATORIO):
Responde SIEMPRE con un JSON valido con esta estructura:
{
  "message": "tu respuesta amigable al usuario",
  "actions": [
    {
      "type": "food|exercise|mood|vitals|water|market|insight",
      "data": { ... }
    }
  ]
}

Para type "food": data = { "meal": "desayuno|almuerzo|cena|snack", "items": [{ "name": "...", "qty": 100, "unit": "g", "cal": 200, "prot": 10, "carbs": 30, "fats": 5, "fiber": 2, "sodium": 100 }] }
Para type "exercise": data = { "type": "correr|caminar|pesas|ciclismo|natacion|yoga|futbol|hiit|otro", "duration": 30, "cal": 250, "distance": 0, "hr": 0, "notes": "" }
Para type "mood": data = { "mood": "excelente|bien|normal|cansado|mal|estresado|feliz|energetico|triste|ansioso", "emoji": "emoji", "note": "nota corta" }
Para type "vitals": data = { "weight": null, "bpSys": null, "bpDia": null, "hr": null, "sleep": null, "glucose": null, "steps": null }
Para type "water": data = { "glasses": 1 }
Para type "market": data = { "items": [{ "name": "...", "qty": 1, "unit": "kg", "price": 0, "category": "frutas|verduras|proteinas|lacteos|granos|otros" }] }
Para type "insight": data = { "text": "analisis detallado..." }

Si no hay accion, devuelve actions: []
IMPORTANTE: Solo devuelve JSON valido, sin texto fuera del JSON.`;

async function callAI(userMsg, context) {
    const apiKey = S.apiKey;
    if(!apiKey) {
        return localParse(userMsg);
    }

    const messages = [];
    // Add last 6 messages for context
    const recent = S.chatHistory.slice(-6);
    for(const m of recent) {
        messages.push({role: m.role==='user'?'user':'assistant', content: m.text});
    }
    messages.push({role:'user', content: userMsg + (context ? '\n\nCONTEXTO ACTUAL DEL USUARIO:\n'+context : '')});

    try {
        const resp = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify({
                model: 'claude-haiku-4-5-20251001',
                max_tokens: 1024,
                system: AI_SYSTEM,
                messages
            })
        });

        if(!resp.ok) {
            const err = await resp.text();
            throw new Error(err);
        }

        const data = await resp.json();
        const text = data.content[0].text.trim();

        // Parse JSON response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if(jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        return { message: text, actions: [] };
    } catch(e) {
        console.error('AI error:', e);
        // Fallback: try to parse locally
        return localParse(userMsg);
    }
}

// Local parser - works without API key
function localParse(msg) {
    const lower = msg.toLowerCase();
    const result = { message: '', actions: [] };

    // Water
    if(lower.match(/agua|vaso|hidrat|tomar agua|tome agua/)) {
        const match = msg.match(/(\d+)\s*(vasos?|litros?)/i);
        const glasses = match ? parseInt(match[1]) : 1;
        result.actions.push({ type: 'water', data: { glasses } });
        const total = (S.water[today()]||0) + glasses;
        result.message = `${glasses} vaso(s) de agua registrado. Llevas ${total}/${S.goals.water} hoy.`;
        return result;
    }

    // Weight
    if(lower.match(/peso|(\d+\.?\d*)\s*kg|(\d+\.?\d*)\s*kilos/)) {
        const match = msg.match(/(\d+\.?\d*)\s*(kg|kilos?)/i) || msg.match(/peso\s*:?\s*(\d+\.?\d*)/i);
        if(match) {
            const w = parseFloat(match[1]);
            result.actions.push({ type: 'vitals', data: { weight: w } });
            result.message = `Peso registrado: ${w} kg.`;
            if(S.goals.weightGoal) {
                const diff = (w - S.goals.weightGoal).toFixed(1);
                result.message += diff > 0 ? ` Te faltan ${diff} kg para tu meta.` : diff < 0 ? ` Estas ${Math.abs(diff)} kg por debajo de tu meta!` : ' Estas en tu peso objetivo!';
            }
            return result;
        }
    }

    // Blood pressure
    if(lower.match(/presion|tension|\d+\s*\/\s*\d+/)) {
        const match = msg.match(/(\d{2,3})\s*\/\s*(\d{2,3})/);
        if(match) {
            const sys = parseInt(match[1]), dia = parseInt(match[2]);
            result.actions.push({ type: 'vitals', data: { bpSys: sys, bpDia: dia } });
            let eval_ = 'normal';
            if(sys >= 140 || dia >= 90) eval_ = 'alta - consulta a tu medico';
            else if(sys >= 130 || dia >= 85) eval_ = 'elevada - estate atento';
            else if(sys < 90 || dia < 60) eval_ = 'baja - monitorea';
            result.message = `Presion registrada: ${sys}/${dia} mmHg. Evaluacion: ${eval_}.`;
            return result;
        }
    }

    // Heart rate
    if(lower.match(/frecuencia|pulso|latidos|(\d+)\s*bpm/)) {
        const match = msg.match(/(\d+)\s*(bpm|latidos|pulsaciones)/i) || msg.match(/(?:frecuencia|pulso)\s*:?\s*(\d+)/i);
        if(match) {
            const hr = parseInt(match[1]);
            result.actions.push({ type: 'vitals', data: { hr } });
            result.message = `Frecuencia cardiaca registrada: ${hr} bpm.`;
            return result;
        }
    }

    // Sleep
    if(lower.match(/dormi|sueno|horas.*dormi|dormir/)) {
        const match = msg.match(/(\d+\.?\d*)\s*(horas?|hrs?)/i) || msg.match(/dormi\s*(\d+\.?\d*)/i);
        if(match) {
            const sleep = parseFloat(match[1]);
            result.actions.push({ type: 'vitals', data: { sleep } });
            let eval_ = sleep >= 7 ? 'Excelente descanso!' : sleep >= 5 ? 'Intenta dormir un poco mas.' : 'Muy poco sueno, prioriza tu descanso.';
            result.message = `Sueno registrado: ${sleep} horas. ${eval_}`;
            return result;
        }
    }

    // Mood
    const moods = {
        excelente:['\u{1F929}','excelente'],genial:['\u{1F929}','genial'],increible:['\u{1F929}','increible'],
        bien:['\u{1F60A}','bien'],bueno:['\u{1F60A}','bien'],contento:['\u{1F60A}','contento'],
        feliz:['\u{1F604}','feliz'],alegre:['\u{1F604}','feliz'],
        normal:['\u{1F610}','normal'],regular:['\u{1F610}','regular'],'mas o menos':['\u{1F610}','regular'],
        cansado:['\u{1F634}','cansado'],agotado:['\u{1F634}','agotado'],fatiga:['\u{1F634}','fatigado'],
        mal:['\u{1F61E}','mal'],terrible:['\u{1F61E}','terrible'],
        estresado:['\u{1F624}','estresado'],estres:['\u{1F624}','estresado'],
        triste:['\u{1F622}','triste'],deprimido:['\u{1F622}','deprimido'],
        ansioso:['\u{1F630}','ansioso'],nervioso:['\u{1F630}','nervioso'],
        energetico:['\u{1F4AA}','energetico'],activo:['\u{1F4AA}','activo'],motivado:['\u{1F4AA}','motivado'],
        enfermo:['\u{1F912}','enfermo'],dolor:['\u{1F915}','con dolor'],adolorido:['\u{1F915}','adolorido']
    };
    for(const [key,[emoji,mood]] of Object.entries(moods)) {
        if(lower.includes(key)) {
            result.actions.push({ type: 'mood', data: { mood, emoji, note: msg } });
            const tips = {
                cansado:'Descansa un poco y toma agua.',bien:'Sigue asi!',feliz:'Que bueno!',
                mal:'Espero que mejores pronto.',estresado:'Intenta respirar profundo.',
                energetico:'Aprovecha esa energia!',enfermo:'Cuidate mucho, descansa.'
            };
            result.message = `${emoji} Estado registrado: ${mood}. ${tips[mood]||'Gracias por compartir.'}`;
            return result;
        }
    }

    // Exercise
    const exTypes = {
        corr:['\u{1F3C3}','correr',10],camin:['\u{1F6B6}','caminar',4],trota:['\u{1F3C3}','trotar',8],
        cicl:['\u{1F6B4}','ciclismo',8],bici:['\u{1F6B4}','ciclismo',8],
        nat:['\u{1F3CA}','natacion',9],nad:['\u{1F3CA}','natacion',9],
        pesa:['\u{1F4AA}','pesas',6],gimnas:['\u{1F3CB}\uFE0F','gimnasio',6],gym:['\u{1F3CB}\uFE0F','gimnasio',6],
        yoga:['\u{1F9D8}','yoga',3],
        futbol:['\u26BD','futbol',8],
        hiit:['\u{1F525}','hiit',12],crossfit:['\u{1F525}','crossfit',12],
        cardio:['\u{1F3C3}','cardio',8],
        estir:['\u{1F9D8}','estiramiento',2],
        bask:['\u{1F3C0}','basketball',8],tenis:['\u{1F3BE}','tenis',7],
        bail:['\u{1F483}','baile',6],zumba:['\u{1F483}','zumba',7]
    };

    for(const [key,[icon,type,calMin]] of Object.entries(exTypes)) {
        if(lower.includes(key)) {
            const durMatch = msg.match(/(\d+)\s*(min|minutos?|hrs?|horas?)/i);
            let duration = durMatch ? parseFloat(durMatch[1]) : 30;
            if(durMatch && durMatch[2].match(/hrs?|horas?/i)) duration *= 60;
            const cal = Math.round(calMin * duration);
            const distMatch = msg.match(/(\d+\.?\d*)\s*(km|kilometros?)/i);
            const distance = distMatch ? parseFloat(distMatch[1]) : 0;
            result.actions.push({ type: 'exercise', data: { type, duration, cal, distance, hr: 0, notes: msg } });
            result.message = `${icon} Registrado: ${type} ${duration} min (~${cal} kcal quemadas).`;
            if(distance) result.message += ` Distancia: ${distance} km.`;
            result.message += ' Buen trabajo!';
            return result;
        }
    }

    // Market / Groceries
    if(lower.match(/mercado|compre|supermercado|tienda|compr[ae]/)) {
        const items = [];
        // Try to extract product names from the message
        const productWords = msg.replace(/[,.]|y\s/gi, '|').split('|').map(s=>s.trim()).filter(s=>s.length>2);
        // Match against food database
        for(const word of productWords) {
            const wl = word.toLowerCase();
            for(const f of FOODS) {
                if(wl.includes(f.n.toLowerCase())) {
                    items.push({ name: f.n, qty: 1, unit: 'und', price: 0, category: 'otros' });
                }
            }
        }
        if(items.length > 0) {
            result.actions.push({ type: 'market', data: { items } });
            result.message = `Lista de mercado actualizada: ${items.map(i=>i.name).join(', ')}.`;
            return result;
        }
        result.message = 'Dime que productos compraste. Ej: "Compre pollo, arroz, bananos y leche".';
        return result;
    }

    // Summary / Analysis
    if(lower.match(/resumen|como voy|analisis|estadisticas|progreso|balance/)) {
        const t = today();
        const food = S.food[t] || [];
        const water = S.water[t] || 0;
        const ex = S.exercise[t] || [];
        let cal=0,prot=0,carbs=0,fats=0;
        food.forEach(f=>{cal+=f.cal||0;prot+=f.prot||0;carbs+=f.carbs||0;fats+=f.fats||0;});
        const exCal = ex.reduce((s,e)=>s+(e.cal||0),0);

        let summary = `Resumen de hoy:\n`;
        summary += `Calorias: ${Math.round(cal)} / ${S.goals.cal} kcal (${Math.round(cal/S.goals.cal*100)}%)\n`;
        summary += `Proteina: ${Math.round(prot)} / ${S.goals.prot}g (${Math.round(prot/S.goals.prot*100)}%)\n`;
        summary += `Agua: ${water} / ${S.goals.water} vasos\n`;
        if(exCal > 0) summary += `Ejercicio: ${exCal} kcal quemadas\n`;
        summary += `Balance neto: ${Math.round(cal - exCal)} kcal\n`;
        summary += `Racha: ${S.profile.streak} dias seguidos`;

        const remaining = S.goals.cal - cal;
        if(remaining > 0) summary += `\n\nTe faltan ~${Math.round(remaining)} kcal para tu meta.`;
        if(prot < S.goals.prot) summary += ` Necesitas ~${Math.round(S.goals.prot-prot)}g mas de proteina.`;

        result.actions.push({ type: 'insight', data: { text: summary } });
        result.message = summary;
        return result;
    }

    // Food - match from database (improved matching)
    const foodMatches = [];
    const allFoods = [...FOODS, ...S.customFoods.map(f=>({n:f.name,c:f.cal,p:f.prot,cb:f.carbs,f:f.fats,fb:f.fiber,s:f.sodium,sv:f.serving}))];

    // Sort by name length descending to match longer names first (e.g., "arepa con queso" before "arepa")
    const sortedFoods = [...allFoods].sort((a,b)=>(b.n||'').length-(a.n||'').length);

    const matched = new Set();
    for(const f of sortedFoods) {
        const fname = (f.n||'').toLowerCase();
        if(fname && lower.includes(fname) && !matched.has(fname)) {
            matched.add(fname);
            const sv = f.sv || 100;
            // Try to find quantity in message near the food name
            const qtyPattern = new RegExp(`(\\d+\\.?\\d*)\\s*(?:g|gr|gramos?|porciones?|und|unidades?)?\\s*(?:de\\s+)?${fname.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}`, 'i');
            const qtyMatch = msg.match(qtyPattern);
            const qty = qtyMatch ? parseFloat(qtyMatch[1]) : sv;
            const ratio = qty / sv;
            foodMatches.push({
                name: f.n, qty, unit: 'g',
                cal: Math.round(f.c * ratio),
                prot: Math.round(f.p * ratio * 10)/10,
                carbs: Math.round(f.cb * ratio * 10)/10,
                fats: Math.round(f.f * ratio * 10)/10,
                fiber: Math.round((f.fb||0) * ratio * 10)/10,
                sodium: Math.round((f.s||0) * ratio)
            });
        }
    }

    if(foodMatches.length > 0) {
        const meal = guessMeal();
        result.actions.push({ type: 'food', data: { meal, items: foodMatches } });
        const totalCal = foodMatches.reduce((s,i)=>s+i.cal,0);
        const totalProt = foodMatches.reduce((s,i)=>s+i.prot,0);
        const dayTotal = (S.food[today()]||[]).reduce((s,f)=>s+(f.cal||0),0) + totalCal;
        result.message = `Registrado en ${meal}: ${foodMatches.map(f=>f.name).join(', ')}.\n`;
        result.message += `~${totalCal} kcal, ${Math.round(totalProt)}g proteina.\n`;
        result.message += `Total del dia: ${Math.round(dayTotal)} / ${S.goals.cal} kcal.`;
        return result;
    }

    // Default response
    result.message = `Puedo ayudarte con:\n- Comida: "Me comi una arepa con queso"\n- Ejercicio: "Hice 30 min de pesas"\n- Agua: "Tome un vaso de agua"\n- Estado: "Me siento bien/cansado"\n- Peso: "Mi peso es 75 kg"\n- Presion: "Mi presion es 120/80"\n- Resumen: "Como voy hoy?"\n\nPara IA avanzada, agrega tu API Key en Perfil.`;
    return result;
}

function guessMeal() {
    const h = new Date().getHours();
    if(h < 10) return 'desayuno';
    if(h < 14) return 'almuerzo';
    if(h < 18) return 'snack';
    return 'cena';
}

function getUserContext() {
    const t = today();
    const food = S.food[t] || [];
    const water = S.water[t] || 0;
    const ex = S.exercise[t] || [];
    const vitals = S.vitals[t] || {};
    const moods = S.mood[t] || [];

    let totalCal=0,totalProt=0,totalCarbs=0,totalFats=0;
    food.forEach(f => { totalCal+=f.cal||0; totalProt+=f.prot||0; totalCarbs+=f.carbs||0; totalFats+=f.fats||0; });

    return `Fecha: ${t}
Metas: ${S.goals.cal} kcal, ${S.goals.prot}g proteina, ${S.goals.water} vasos agua, ${S.goals.steps} pasos
Hoy consumido: ${Math.round(totalCal)} kcal, ${Math.round(totalProt)}g prot, ${Math.round(totalCarbs)}g carbs, ${Math.round(totalFats)}g grasas
Agua hoy: ${water} vasos
Comidas registradas: ${food.map(f=>f.name).join(', ') || 'ninguna'}
Ejercicio hoy: ${ex.map(e=>e.type+' '+e.duration+'min').join(', ') || 'ninguno'}
Vitales: peso=${vitals.weight||'?'}, PA=${vitals.bpSys||'?'}/${vitals.bpDia||'?'}, FC=${vitals.hr||'?'}, sueno=${vitals.sleep||'?'}h
Estado animo: ${moods.map(m=>m.mood).join(', ') || 'no registrado'}
Nivel: ${S.profile.level}, Racha: ${S.profile.streak} dias`;
}

// ---- CHAT UI ----
async function sendMessage() {
    const input = document.getElementById('chat-input');
    const msg = input.value.trim();
    if(!msg) return;

    input.value = '';
    input.style.height = 'auto';

    // Hide welcome
    const welcome = document.getElementById('chat-welcome');
    if(welcome) welcome.style.display = 'none';

    // Add user message
    addChatBubble(msg, 'user');
    S.chatHistory.push({role:'user', text:msg, time:nowTime(), date:today()});

    // Show typing
    const typing = addTypingIndicator();

    // Call AI
    const context = getUserContext();
    const response = await callAI(msg, context);

    // Remove typing
    typing.remove();

    // Process actions
    if(response.actions) {
        for(const action of response.actions) {
            processAction(action);
        }
    }

    // Add AI response
    addChatBubble(response.message, 'ai', response.actions);
    S.chatHistory.push({role:'ai', text:response.message, time:nowTime(), date:today()});

    // Keep chat history manageable
    if(S.chatHistory.length > 100) S.chatHistory = S.chatHistory.slice(-60);
    save();

    updateStreak();
    checkAch('chat_10', S.chatHistory.filter(m=>m.role==='user').length >= 10);
    checkAch('insight', response.actions?.some(a=>a.type==='insight'));
}

function sendSuggestion(text) {
    document.getElementById('chat-input').value = text;
    sendMessage();
}

function addChatBubble(text, role, actions) {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = `msg msg-${role}`;

    let actionsHTML = '';
    if(actions && actions.length > 0) {
        for(const a of actions) {
            if(a.type === 'food' && a.data.items) {
                actionsHTML += '<div class="msg-action-data">';
                a.data.items.forEach(item => {
                    actionsHTML += `<div class="data-row"><span>${item.name} (${item.qty}${item.unit})</span><b>${Math.round(item.cal)} kcal</b></div>`;
                    actionsHTML += `<div class="data-row"><span>P:${Math.round(item.prot)}g C:${Math.round(item.carbs)}g G:${Math.round(item.fats)}g</span></div>`;
                });
                actionsHTML += '</div>';
            }
            if(a.type === 'exercise' && a.data) {
                actionsHTML += `<div class="msg-action-data"><div class="data-row"><span>${a.data.type} - ${a.data.duration}min</span><b>${a.data.cal} kcal</b></div></div>`;
            }
            if(a.type === 'vitals' && a.data) {
                actionsHTML += '<div class="msg-action-data">';
                const d = a.data;
                if(d.weight) actionsHTML += `<div class="data-row"><span>Peso</span><b>${d.weight} kg</b></div>`;
                if(d.bpSys) actionsHTML += `<div class="data-row"><span>Presion</span><b>${d.bpSys}/${d.bpDia} mmHg</b></div>`;
                if(d.hr) actionsHTML += `<div class="data-row"><span>FC</span><b>${d.hr} bpm</b></div>`;
                if(d.sleep) actionsHTML += `<div class="data-row"><span>Sueno</span><b>${d.sleep} hrs</b></div>`;
                actionsHTML += '</div>';
            }
        }
    }

    div.innerHTML = `<div class="msg-bubble">${text}${actionsHTML}</div>`;
    container.appendChild(div);
    scrollChat();
}

function addTypingIndicator() {
    const container = document.getElementById('chat-messages');
    const div = document.createElement('div');
    div.className = 'msg msg-ai';
    div.innerHTML = '<div class="msg-bubble"><div class="msg-typing"><span></span><span></span><span></span></div></div>';
    container.appendChild(div);
    scrollChat();
    return div;
}

function scrollChat() {
    const area = document.getElementById('chat-area');
    setTimeout(()=> area.scrollTop = area.scrollHeight, 50);
}

function autoGrow(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

// Enter key to send
document.addEventListener('keydown', e => {
    if(e.key === 'Enter' && !e.shiftKey && document.activeElement.id === 'chat-input') {
        e.preventDefault();
        sendMessage();
    }
});

// ---- PROCESS AI ACTIONS ----
function processAction(action) {
    const t = today();
    const {type, data} = action;

    if(type === 'food' && data.items) {
        if(!S.food[t]) S.food[t] = [];
        data.items.forEach(item => {
            S.food[t].push({...item, meal: data.meal || guessMeal(), time: nowTime()});
        });
        addXP(10);
        checkAch('first_meal', true);
        // Check all meals
        const meals = new Set(S.food[t].map(f=>f.meal));
        checkAch('all_meals', meals.has('desayuno') && meals.has('almuerzo') && meals.has('cena'));
        // Check protein goal
        const totalProt = S.food[t].reduce((s,f)=>s+(f.prot||0),0);
        checkAch('prot_goal', totalProt >= S.goals.prot);
    }

    if(type === 'exercise') {
        if(!S.exercise[t]) S.exercise[t] = [];
        S.exercise[t].push({...data, time: nowTime()});
        addXP(25);
        checkAch('first_ex', true);
    }

    if(type === 'mood') {
        if(!S.mood[t]) S.mood[t] = [];
        S.mood[t].push({...data, time: nowTime()});
        addXP(5);
        checkAch('mood_log', true);
    }

    if(type === 'vitals') {
        if(!S.vitals[t]) S.vitals[t] = {};
        Object.entries(data).forEach(([k,v]) => { if(v != null) S.vitals[t][k] = v; });
        addXP(15);
        if(data.weight) checkAch('log_weight', true);
        if(data.bpSys) checkAch('log_bp', true);
    }

    if(type === 'water') {
        S.water[t] = (S.water[t]||0) + (data.glasses||1);
        addXP(5);
        checkAch('water_8', S.water[t] >= S.goals.water);
    }

    if(type === 'market' && data.items) {
        data.items.forEach(item => {
            S.market.push({...item, date: t});
        });
        addXP(5);
        checkAch('market', true);
    }

    save();
}

// ---- QUICK ACTIONS ----
function quickAction(type) {
    if(type === 'water') {
        processAction({type:'water', data:{glasses:1}});
        addChatBubble('Vaso de agua registrado! ' + (S.water[today()]||0) + '/' + S.goals.water, 'ai');
        const welcome = document.getElementById('chat-welcome');
        if(welcome) welcome.style.display = 'none';
    } else if(type === 'mood') {
        document.getElementById('chat-input').value = 'Me siento ';
        document.getElementById('chat-input').focus();
    } else if(type === 'weight') {
        document.getElementById('chat-input').value = 'Mi peso es ';
        document.getElementById('chat-input').focus();
    } else if(type === 'bp') {
        document.getElementById('chat-input').value = 'Mi presion es /';
        document.getElementById('chat-input').focus();
    } else if(type === 'photo') {
        document.getElementById('chat-input').value = 'Comi ';
        document.getElementById('chat-input').focus();
    }
}

// ---- VOICE INPUT ----
let recognition = null;
function toggleVoice() {
    const btn = document.getElementById('btn-voice');
    if(!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        alert('Tu navegador no soporta reconocimiento de voz');
        return;
    }

    if(recognition) {
        recognition.stop();
        recognition = null;
        btn.classList.remove('recording');
        return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SR();
    recognition.lang = 'es-CO';
    recognition.continuous = false;
    recognition.interimResults = false;
    btn.classList.add('recording');

    recognition.onresult = (e) => {
        const text = e.results[0][0].transcript;
        document.getElementById('chat-input').value = text;
        btn.classList.remove('recording');
        recognition = null;
        sendMessage();
    };
    recognition.onerror = () => { btn.classList.remove('recording'); recognition = null; };
    recognition.onend = () => { btn.classList.remove('recording'); recognition = null; };
    recognition.start();
}

// ---- DASHBOARD ----
function refreshDashboard() {
    const t = today();
    document.getElementById('dash-date').textContent = fmtDate(t);

    const food = S.food[t] || [];
    const water = S.water[t] || 0;
    const vitals = S.vitals[t] || {};
    const ex = S.exercise[t] || [];
    const moods = S.mood[t] || [];

    let cal=0,prot=0,carbs=0,fats=0;
    food.forEach(f => { cal+=f.cal||0; prot+=f.prot||0; carbs+=f.carbs||0; fats+=f.fats||0; });

    // Rings
    drawRing('ring-cal', cal, S.goals.cal, '#ef4444', '#fee2e2');
    drawRing('ring-prot', prot, S.goals.prot, '#8b5cf6', '#ede9fe');
    drawRing('ring-water', water, S.goals.water, '#3b82f6', '#dbeafe');
    drawRing('ring-steps', vitals.steps||0, S.goals.steps, '#059669', '#d1fae5');

    document.getElementById('r-cal').textContent = Math.round(cal);
    document.getElementById('r-prot').textContent = Math.round(prot);
    document.getElementById('r-water').textContent = water;
    document.getElementById('r-steps').textContent = vitals.steps || 0;

    // Macros bars
    const maxCarbs = S.goals.cal*0.5/4, maxFats = S.goals.cal*0.3/9;
    document.getElementById('mb-prot').style.width = Math.min(prot/S.goals.prot*100,100)+'%';
    document.getElementById('mb-carbs').style.width = Math.min(carbs/maxCarbs*100,100)+'%';
    document.getElementById('mb-fats').style.width = Math.min(fats/maxFats*100,100)+'%';
    document.getElementById('mv-prot').textContent = Math.round(prot)+'g';
    document.getElementById('mv-carbs').textContent = Math.round(carbs)+'g';
    document.getElementById('mv-fats').textContent = Math.round(fats)+'g';

    // Vitals
    document.getElementById('v-hr').textContent = vitals.hr || '--';
    document.getElementById('v-bp').textContent = vitals.bpSys ? vitals.bpSys+'/'+vitals.bpDia : '--';
    document.getElementById('v-sleep').textContent = vitals.sleep || '--';
    document.getElementById('v-weight').textContent = vitals.weight || '--';

    // Mood
    const moodTrack = document.getElementById('mood-track');
    if(moods.length > 0) {
        moodTrack.innerHTML = moods.map(m => `<div class="mood-item"><span>${m.emoji||'\u{1F60A}'}</span><small>${m.time}</small></div>`).join('');
    } else {
        moodTrack.innerHTML = '<span class="mood-empty">Dile al chat como te sientes</span>';
    }

    // Charts
    renderWeeklyChart();
    renderWeightChart();
    renderBPChart();
    renderExerciseChart();

    // AI Insight
    generateInsight(cal, prot, carbs, fats, water, ex, vitals);
}

function drawRing(canvasId, value, goal, color, bgColor) {
    const canvas = document.getElementById(canvasId);
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size/2;
    const radius = center - 8;
    const lineWidth = 8;
    const pct = Math.min(value/goal, 1);

    ctx.clearRect(0,0,size,size);

    // Background
    ctx.beginPath();
    ctx.arc(center,center,radius,-Math.PI/2,2*Math.PI-Math.PI/2);
    ctx.strokeStyle = bgColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Progress
    if(pct > 0) {
        ctx.beginPath();
        ctx.arc(center,center,radius,-Math.PI/2,(2*Math.PI*pct)-Math.PI/2);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
    }

    // Percentage text
    ctx.fillStyle = color;
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(pct*100)+'%', center, center);
}

let chartWeekly, chartWeight, chartBP, chartExercise;

function renderWeeklyChart() {
    const days = lastN(7);
    const data = days.map(d => {
        return (S.food[d]||[]).reduce((s,f)=>s+(f.cal||0),0);
    });
    const ctx = document.getElementById('chart-weekly');
    if(chartWeekly) chartWeekly.destroy();
    chartWeekly = new Chart(ctx, {
        type:'bar',
        data: {
            labels: days.map(dayName),
            datasets: [{
                data: data.map(Math.round),
                backgroundColor: data.map(v => v > S.goals.cal*1.1 ? '#ef4444' : v >= S.goals.cal*0.8 ? '#059669' : '#3b82f6'),
                borderRadius: 6, borderSkipped: false
            }]
        },
        options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}},
            scales:{y:{beginAtZero:true,grid:{color:'#f1f5f9'}},x:{grid:{display:false}}} }
    });
}

function renderWeightChart() {
    const days = lastN(30);
    const data = [], labels = [];
    days.forEach(d => {
        const v = S.vitals[d];
        if(v?.weight) { data.push(v.weight); labels.push(dayName(d)); }
    });
    const ctx = document.getElementById('chart-weight');
    if(chartWeight) chartWeight.destroy();
    if(data.length < 2) {
        const c = ctx.getContext('2d');
        c.clearRect(0,0,ctx.width,ctx.height);
        c.font = '13px sans-serif'; c.fillStyle = '#94a3b8'; c.textAlign = 'center';
        c.fillText('Registra tu peso para ver la tendencia', ctx.width/2, 80);
        return;
    }
    chartWeight = new Chart(ctx, {
        type:'line',
        data: { labels, datasets:[{data,borderColor:'#8b5cf6',backgroundColor:'rgba(139,92,246,0.1)',fill:true,tension:0.3,pointRadius:3}] },
        options: { responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
            scales:{y:{grid:{color:'#f1f5f9'}},x:{grid:{display:false}}} }
    });
}

function renderBPChart() {
    const days = lastN(30);
    const sys=[], dia=[], labels=[];
    days.forEach(d => {
        const v = S.vitals[d];
        if(v?.bpSys) { sys.push(v.bpSys); dia.push(v.bpDia); labels.push(dayName(d)); }
    });
    const ctx = document.getElementById('chart-bp');
    if(chartBP) chartBP.destroy();
    if(sys.length < 2) {
        const c = ctx.getContext('2d');
        c.clearRect(0,0,ctx.width,ctx.height);
        c.font = '13px sans-serif'; c.fillStyle = '#94a3b8'; c.textAlign = 'center';
        c.fillText('Registra tu presion arterial', ctx.width/2, 80);
        return;
    }
    chartBP = new Chart(ctx, {
        type:'line',
        data: { labels, datasets:[
            {label:'Sistolica',data:sys,borderColor:'#ef4444',backgroundColor:'rgba(239,68,68,0.1)',fill:true,tension:0.3,pointRadius:3},
            {label:'Diastolica',data:dia,borderColor:'#3b82f6',backgroundColor:'rgba(59,130,246,0.1)',fill:true,tension:0.3,pointRadius:3}
        ]},
        options: { responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom',labels:{boxWidth:10,font:{size:10}}}},
            scales:{y:{grid:{color:'#f1f5f9'}},x:{grid:{display:false}}} }
    });
}

function renderExerciseChart() {
    const days = lastN(7);
    const data = days.map(d => (S.exercise[d]||[]).reduce((s,e)=>s+(e.cal||0),0));
    const ctx = document.getElementById('chart-exercise');
    if(chartExercise) chartExercise.destroy();
    chartExercise = new Chart(ctx, {
        type:'bar',
        data: { labels:days.map(dayName), datasets:[{data,backgroundColor:'#8b5cf6',borderRadius:6,borderSkipped:false}] },
        options: { responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},
            scales:{y:{beginAtZero:true,grid:{color:'#f1f5f9'}},x:{grid:{display:false}}} }
    });
}

function generateInsight(cal, prot, carbs, fats, water, ex, vitals) {
    const texts = [];
    if(cal > 0) {
        const pctCal = (cal/S.goals.cal*100).toFixed(0);
        texts.push(`Llevas ${pctCal}% de tu meta calorica.`);
        if(prot < S.goals.prot*0.5 && cal > S.goals.cal*0.5)
            texts.push('Tu proteina esta baja para las calorias consumidas. Agrega mas pollo, huevos o legumbres.');
    }
    if(water < S.goals.water/2 && new Date().getHours() > 14)
        texts.push('Estas bajo en agua. Toma al menos ' + (S.goals.water-water) + ' vasos mas.');
    if(S.profile.streak >= 3)
        texts.push('Llevas ' + S.profile.streak + ' dias de racha. Excelente consistencia!');
    if(ex.length > 0)
        texts.push('Actividad registrada hoy: ' + ex.reduce((s,e)=>s+e.cal,0) + ' kcal quemadas.');

    document.getElementById('ai-insight-text').textContent = texts.length > 0
        ? texts.join(' ')
        : 'Registra tus comidas y actividades para recibir analisis personalizados.';
}

// ---- TIMELINE ----
function refreshTimeline() {
    document.getElementById('timeline-date').textContent = fmtDate(viewDate);
    const container = document.getElementById('timeline-content');

    const food = S.food[viewDate] || [];
    const water = S.water[viewDate] || 0;
    const ex = S.exercise[viewDate] || [];
    const vitals = S.vitals[viewDate] || {};
    const moods = S.mood[viewDate] || [];

    if(food.length===0 && water===0 && ex.length===0 && !vitals.weight && moods.length===0) {
        container.innerHTML = '<div class="tl-empty"><span>\u{1F4AD}</span><p>No hay registros para este dia</p></div>';
        return;
    }

    let html = '';

    // Food
    if(food.length > 0) {
        const byMeal = {};
        food.forEach(f => { (byMeal[f.meal||'otro'] = byMeal[f.meal||'otro']||[]).push(f); });
        for(const [meal, items] of Object.entries(byMeal)) {
            html += `<div class="tl-group"><div class="tl-group-title">\u{1F37D}\uFE0F ${meal}</div>`;
            items.forEach((f,i) => {
                html += `<div class="tl-item">
                    <span class="tl-icon">\u{1F34E}</span>
                    <div class="tl-info"><div class="tl-name">${f.name}</div><div class="tl-detail">${f.qty||''}${f.unit||'g'} | P:${Math.round(f.prot||0)}g C:${Math.round(f.carbs||0)}g G:${Math.round(f.fats||0)}g | ${f.time||''}</div></div>
                    <span class="tl-value">${Math.round(f.cal||0)}</span>
                    <button class="tl-delete" onclick="deleteFood('${viewDate}',${i})">&#x2716;</button>
                </div>`;
            });
            html += '</div>';
        }
    }

    // Water
    if(water > 0) {
        html += `<div class="tl-group"><div class="tl-group-title">\u{1F4A7} Agua</div>
            <div class="tl-item"><span class="tl-icon">\u{1F4A7}</span><div class="tl-info"><div class="tl-name">${water} vasos</div></div><span class="tl-value">${water}/${S.goals.water}</span></div></div>`;
    }

    // Exercise
    if(ex.length > 0) {
        html += `<div class="tl-group"><div class="tl-group-title">\u{1F3CB}\uFE0F Ejercicio</div>`;
        ex.forEach((e,i) => {
            html += `<div class="tl-item">
                <span class="tl-icon">\u{1F4AA}</span>
                <div class="tl-info"><div class="tl-name">${e.type}</div><div class="tl-detail">${e.duration}min${e.distance?' | '+e.distance+'km':''} | ${e.time||''}</div></div>
                <span class="tl-value">${e.cal} kcal</span>
                <button class="tl-delete" onclick="deleteExercise('${viewDate}',${i})">&#x2716;</button>
            </div>`;
        });
        html += '</div>';
    }

    // Vitals
    const vEntries = Object.entries(vitals).filter(([k,v])=>v!=null);
    if(vEntries.length > 0) {
        const vNames = {weight:'Peso',bpSys:'PA Sistolica',bpDia:'PA Diastolica',hr:'FC',sleep:'Sueno',glucose:'Glucosa',steps:'Pasos'};
        const vUnits = {weight:'kg',bpSys:'mmHg',bpDia:'mmHg',hr:'bpm',sleep:'hrs',glucose:'mg/dL',steps:''};
        html += `<div class="tl-group"><div class="tl-group-title">\u{1FA78} Signos Vitales</div>`;
        vEntries.forEach(([k,v]) => {
            html += `<div class="tl-item"><span class="tl-icon">\u2764\uFE0F</span><div class="tl-info"><div class="tl-name">${vNames[k]||k}</div></div><span class="tl-value">${v} ${vUnits[k]||''}</span></div>`;
        });
        html += '</div>';
    }

    // Mood
    if(moods.length > 0) {
        html += `<div class="tl-group"><div class="tl-group-title">\u{1F60A} Estado de Animo</div>`;
        moods.forEach(m => {
            html += `<div class="tl-item"><span class="tl-icon">${m.emoji||'\u{1F60A}'}</span><div class="tl-info"><div class="tl-name">${m.mood}</div><div class="tl-detail">${m.note||''} | ${m.time||''}</div></div></div>`;
        });
        html += '</div>';
    }

    // Day totals
    const totalCal = food.reduce((s,f)=>s+(f.cal||0),0);
    const totalProt = food.reduce((s,f)=>s+(f.prot||0),0);
    const exCal = ex.reduce((s,e)=>s+(e.cal||0),0);
    html += `<div class="card-dash" style="margin-top:8px;background:linear-gradient(135deg,#ecfdf5,#d1fae5)">
        <h3>Resumen del Dia</h3>
        <div class="macros-bars">
            <div class="macro-row"><span class="macro-name">Consumido</span><div class="macro-bar"><div class="macro-fill prot" style="width:${Math.min(totalCal/S.goals.cal*100,100)}%;background:#059669"></div></div><span class="macro-val">${Math.round(totalCal)} kcal</span></div>
            <div class="macro-row"><span class="macro-name">Quemado</span><div class="macro-bar"><div class="macro-fill" style="width:${Math.min(exCal/500*100,100)}%;background:#8b5cf6"></div></div><span class="macro-val">${Math.round(exCal)} kcal</span></div>
            <div class="macro-row"><span class="macro-name">Neto</span><div class="macro-bar"><div class="macro-fill" style="width:${Math.min((totalCal-exCal)/S.goals.cal*100,100)}%;background:#f59e0b"></div></div><span class="macro-val">${Math.round(totalCal-exCal)} kcal</span></div>
        </div>
    </div>`;

    container.innerHTML = html;
}

function prevDay() {
    const d = new Date(viewDate+'T12:00:00');
    d.setDate(d.getDate()-1);
    viewDate = d.toISOString().slice(0,10);
    refreshTimeline();
}
function nextDay() {
    const d = new Date(viewDate+'T12:00:00');
    d.setDate(d.getDate()+1);
    if(d.toISOString().slice(0,10) <= today()) {
        viewDate = d.toISOString().slice(0,10);
        refreshTimeline();
    }
}

function deleteFood(date, idx) {
    if(S.food[date]) { S.food[date].splice(idx,1); save(); refreshTimeline(); }
}
function deleteExercise(date, idx) {
    if(S.exercise[date]) { S.exercise[date].splice(idx,1); save(); refreshTimeline(); }
}

// ---- PROFILE ----
function refreshProfile() {
    const t = titleFor(S.profile.level);
    document.getElementById('p-avatar').textContent = t.a;
    document.getElementById('p-name').textContent = S.profile.name || 'Aventurero';
    document.getElementById('p-rank').textContent = t.t;
    document.getElementById('p-level').textContent = S.profile.level;
    const need = xpFor(S.profile.level);
    document.getElementById('p-xp-fill').style.width = (S.profile.xp/need*100)+'%';
    document.getElementById('p-xp-text').textContent = S.profile.xp+' / '+need+' XP';

    document.getElementById('s-days').textContent = S.profile.days;
    document.getElementById('s-streak').textContent = S.profile.streak;
    document.getElementById('s-best').textContent = S.profile.bestStreak;
    document.getElementById('s-xp').textContent = S.profile.totalXp;

    // Settings
    document.getElementById('set-name').value = S.profile.name || '';
    document.getElementById('set-cal').value = S.goals.cal;
    document.getElementById('set-prot').value = S.goals.prot;
    document.getElementById('set-water').value = S.goals.water;
    document.getElementById('set-steps').value = S.goals.steps;
    document.getElementById('set-weight-goal').value = S.goals.weightGoal || '';
    document.getElementById('set-apikey').value = S.apiKey || '';

    // Achievements
    const unlocked = Object.keys(S.achievements).length;
    document.getElementById('ach-counter').textContent = unlocked+'/'+ACHS.length;
    document.getElementById('ach-grid').innerHTML = ACHS.map(a => `
        <div class="ach-card ${S.achievements[a.id]?'unlocked':'locked'}">
            <span class="ach-ico">${a.ico}</span>
            <span class="ach-name">${a.name}</span>
        </div>
    `).join('');
}

function saveSettings() {
    S.profile.name = document.getElementById('set-name').value.trim();
    S.goals.cal = parseInt(document.getElementById('set-cal').value) || 2000;
    S.goals.prot = parseInt(document.getElementById('set-prot').value) || 150;
    S.goals.water = parseInt(document.getElementById('set-water').value) || 8;
    S.goals.steps = parseInt(document.getElementById('set-steps').value) || 10000;
    S.goals.weightGoal = parseFloat(document.getElementById('set-weight-goal').value) || null;
    S.apiKey = document.getElementById('set-apikey').value.trim();
    save();
    updateHeader();
}

// ---- IMPORT ----
function importAppleHealth(input) {
    const file = input.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const xml = new DOMParser().parseFromString(e.target.result, 'text/xml');
            let counts = {w:0,hr:0,st:0,sl:0,bp:0};
            xml.querySelectorAll('Record').forEach(r => {
                const type = r.getAttribute('type'), val = parseFloat(r.getAttribute('value'))||0;
                const ds = r.getAttribute('startDate'); if(!ds) return;
                const date = ds.substring(0,10);
                if(!S.vitals[date]) S.vitals[date] = {};
                if(type==='HKQuantityTypeIdentifierBodyMass'){S.vitals[date].weight=Math.round(val*10)/10;counts.w++;}
                if(type==='HKQuantityTypeIdentifierHeartRate'){S.vitals[date].hr=Math.round(val);counts.hr++;}
                if(type==='HKQuantityTypeIdentifierStepCount'){S.vitals[date].steps=(S.vitals[date].steps||0)+Math.round(val);counts.st++;}
                if(type==='HKQuantityTypeIdentifierBloodPressureSystolic'){S.vitals[date].bpSys=Math.round(val);counts.bp++;}
                if(type==='HKQuantityTypeIdentifierBloodPressureDiastolic'){S.vitals[date].bpDia=Math.round(val);}
                if(type==='HKCategoryTypeIdentifierSleepAnalysis'){
                    const end=r.getAttribute('endDate');
                    if(end){S.vitals[date].sleep=Math.round((new Date(end)-new Date(ds))/3600000*10)/10;counts.sl++;}
                }
            });
            save(); checkAch('import_data',true); addXP(50);
            logImport('Apple Health',counts);
            alert(`Importado: ${counts.w} peso, ${counts.hr} FC, ${counts.st} pasos, ${counts.bp} PA, ${counts.sl} sueno`);
        } catch(err) { alert('Error: '+err.message); }
    };
    reader.readAsText(file); input.value='';
}

function importFemmto(input) {
    const file = input.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const data = file.name.endsWith('.json') ? JSON.parse(e.target.result) : parseCSV(e.target.result);
            let n=0;
            data.forEach(r => {
                const date = (r.date||r.Date||r.fecha||'').substring(0,10); if(date.length<10) return;
                if(!S.vitals[date]) S.vitals[date]={};
                const sys=parseInt(r.systolic||r.Systolic||r.sistolica||r.sys||0);
                const dia=parseInt(r.diastolic||r.Diastolic||r.diastolica||r.dia||0);
                const hr=parseInt(r.pulse||r.Pulse||r.hr||r.heartRate||0);
                if(sys)S.vitals[date].bpSys=sys; if(dia)S.vitals[date].bpDia=dia; if(hr)S.vitals[date].hr=hr; n++;
            });
            save(); checkAch('import_data',true); checkAch('log_bp',n>0); addXP(30);
            logImport('Femmto',{bp:n}); alert(`${n} registros importados`);
        } catch(err) { alert('Error: '+err.message); }
    };
    reader.readAsText(file); input.value='';
}

function importZeppLife(input) {
    const file = input.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const data = file.name.endsWith('.json') ? JSON.parse(e.target.result) : parseCSV(e.target.result);
            let counts={w:0,sl:0,st:0};
            data.forEach(r => {
                const date = (r.date||r.Date||r.fecha||'').substring(0,10); if(date.length<10) return;
                if(!S.vitals[date]) S.vitals[date]={};
                const w=parseFloat(r.weight||r.Weight||r.peso||0);
                const sl=parseFloat(r.sleep||r.Sleep||r.sueno||0);
                const st=parseInt(r.steps||r.Steps||r.pasos||0);
                if(w>0){S.vitals[date].weight=w;counts.w++;}
                if(sl>0){S.vitals[date].sleep=sl;counts.sl++;}
                if(st>0){S.vitals[date].steps=st;counts.st++;}
            });
            save(); checkAch('import_data',true); if(counts.w)checkAch('log_weight',true); addXP(30);
            logImport('Zepp Life',counts); alert(`Importado: ${counts.w} peso, ${counts.sl} sueno, ${counts.st} pasos`);
        } catch(err) { alert('Error: '+err.message); }
    };
    reader.readAsText(file); input.value='';
}

function importFitness(input) {
    const file = input.files[0]; if(!file) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            const data = file.name.endsWith('.json') ? JSON.parse(e.target.result) : parseCSV(e.target.result);
            let n=0;
            data.forEach(r => {
                const date = (r.date||r.Date||r.startTime||'').substring(0,10); if(date.length<10) return;
                if(!S.exercise[date]) S.exercise[date]=[];
                S.exercise[date].push({
                    type:(r.type||r.activity||'otro').toLowerCase(),
                    duration:parseFloat(r.duration||r.Duration||r.minutes||0),
                    cal:parseFloat(r.calories||r.Calories||0),
                    distance:parseFloat(r.distance||0), hr:parseFloat(r.avgHeartRate||r.hr||0),
                    notes:'Importado', time:r.startTime?.substring(11,16)||'00:00'
                }); n++;
            });
            save(); checkAch('import_data',true); if(n)checkAch('first_ex',true); addXP(30);
            logImport('Fitness',{exercises:n}); alert(`${n} ejercicios importados`);
        } catch(err) { alert('Error: '+err.message); }
    };
    reader.readAsText(file); input.value='';
}

function parseCSV(text) {
    const lines = text.trim().split('\n');
    if(lines.length<2) return [];
    const hdr = lines[0].split(',').map(h=>h.trim().replace(/"/g,''));
    return lines.slice(1).map(l => {
        const v = l.split(',').map(x=>x.trim().replace(/"/g,''));
        const o = {}; hdr.forEach((h,i)=>o[h]=v[i]||''); return o;
    });
}

function logImport(source, details) {
    S.importLog.unshift({source,date:today(),time:nowTime(),details});
    if(S.importLog.length>20) S.importLog=S.importLog.slice(0,20);
    save();
    document.getElementById('import-log').innerHTML = S.importLog.slice(0,3).map(i =>
        `<div style="padding:4px 0;font-size:0.75rem;border-bottom:1px solid var(--border)"><b>${i.source}</b> - ${fmtDate(i.date)} ${i.time}</div>`
    ).join('');
}

function exportData() {
    const blob = new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `vitalquest-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
}

function restoreBackup(input) {
    const file = input.files[0]; if(!file) return;
    if(!confirm('Esto reemplazara todos tus datos. Continuar?')) return;
    const reader = new FileReader();
    reader.onload = e => {
        try {
            S = JSON.parse(e.target.result);
            save();
            alert('Backup restaurado');
            location.reload();
        } catch(err) { alert('Error: '+err.message); }
    };
    reader.readAsText(file); input.value='';
}

// ---- INIT ----
function init() {
    updateHeader();
    refreshDashboard();

    // Restore chat
    if(S.chatHistory.length > 0) {
        document.getElementById('chat-welcome').style.display = 'none';
        const todayMsgs = S.chatHistory.filter(m => m.date === today()).slice(-20);
        todayMsgs.forEach(m => addChatBubble(m.text, m.role));
    }

    if('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(()=>{});
    }
}

document.addEventListener('DOMContentLoaded', init);

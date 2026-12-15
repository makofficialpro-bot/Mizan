import React, { useEffect, useMemo, useState } from 'react';
import { Scale, ShieldCheck, Search, Sparkles, FileText, Gavel, Languages, Globe2, HeartHandshake, Wallet, Lock, MessageSquareWarning, BadgeCheck, Star, Clock, ArrowLeft, X, Menu, ChevronDown, CheckCircle2, Phone, CalendarClock, GraduationCap, Building2, Users, Award, Eye, FileCheck2, Bell, BookOpen, HandCoins, Timer, Landmark, UserCheck, Megaphone, Bot, Send, MessageCircle, Plus, Trash2, Shield, Settings, Download } from 'lucide-react';

// ================= MIZAN - النسخة الأم React =================
// القواعد المتفق عليها مطبقة هنا:
// - كل رقم موبايل: 11 رقم فقط، أرقام فقط، يبدأ بـ 010 / 011 / 012 / 015
// - الاسم: حروف فقط، بدون أرقام أو رموز
// - الرقم القومي: 14 رقم بالظبط
// - رسوم المنصة يدفعها العميل، مش من أتعاب المحامي: مثال 500 محامي + 50 منصة = 550 إجمالي
// - أول 5 طلبات بدون رسوم منصة
// - الضمان يدوي عند مؤمن أبو الخير برقم فودافون كاش / انستا باي منفصل حتى 500 عميل، بعدها Paymob
// - الإفراج عن الضمان على التسليم الموضوعي مش مزاج العميل، 48 ساعة مراجعة، تعديل واحد مجاني للمحامي، والمراجع يقرر النزاع
// - كل دور بيشوف واجهته بس، الرئيس بيشوف الكل
// - الذكاء الاصطناعي معلومات عامة ومسودات فقط، مش استشارة قانونية، والمحامي لازم يراجع

type Lawyer={name:string;spec:string;price:number;rating:number;cases:number;exp:string;city:string;initials:string};
type Role='client'|'lawyer'|'assistant'|'secretary'|'admin'|'president';
type Announcement={id:number;title:string;text:string;date:string};
type Identity={id:number;name:string;role:string;nationalId:string;status:'قيد المراجعة'|'موثّق'|'مرفوض'};
type EscrowItem={id:number;client:string;lawyer:string;service:string;lawyerFee:number;platformFee:number;total:number;txId:string;status:'محجوز'|'قيد المراجعة'|'تم التحويل'|'نزاع'|'استرجاع كامل'};

const LAWYERS:Lawyer[]=[
{name:'أ. منى عبد الرحمن',spec:'أحوال شخصية',price:350,rating:4.9,cases:214,exp:'14 سنة',city:'القاهرة',initials:'م'},
{name:'أ. كريم السيد',spec:'عقارات وإيجارات',price:450,rating:4.8,cases:182,exp:'11 سنة',city:'الجيزة',initials:'ك'},
{name:'أ. سارة عادل',spec:'شركات',price:600,rating:5.0,cases:167,exp:'12 سنة',city:'القاهرة',initials:'س'},
{name:'أ. أحمد فؤاد',spec:'جنائي',price:500,rating:4.7,cases:243,exp:'16 سنة',city:'الإسكندرية',initials:'أ'},
{name:'أ. نور الهدى حسن',spec:'أحوال شخصية',price:300,rating:4.8,cases:129,exp:'8 سنوات',city:'المنصورة',initials:'ن'},
{name:'أ. محمود عبد الله',spec:'شركات',price:550,rating:4.6,cases:198,exp:'15 سنة',city:'القاهرة',initials:'م'},
{name:'أ. دينا مصطفى',spec:'عقارات وإيجارات',price:400,rating:4.9,cases:154,exp:'10 سنوات',city:'طنطا',initials:'د'},
{name:'أ. يوسف إبراهيم',spec:'جنائي',price:480,rating:4.7,cases:176,exp:'9 سنوات',city:'القاهرة',initials:'ي'},
];
const SERVICES=[
{icon:Timer,title:'استشارة فورية — 15 دقيقة',price:'350 جنيه',time:'تبدأ خلال دقائق',edits:'ملخص مكتوب بعد الجلسة',desc:'مكالمة صوتية أو فيديو داخل المنصة، بإجابة مركزة وخطة خطوات واضحة.'},
{icon:FileText,title:'استشارة مكتوبة',price:'500 جنيه',time:'تسليم خلال 48 ساعة',edits:'تعديل واحد مجاني خلال 48 ساعة',desc:'رأي قانوني مكتوب، منظم بالبنود، مع المستندات المطلوبة والبدائل.'},
{icon:FileCheck2,title:'مراجعة عقد',price:'750 جنيه',time:'تسليم خلال 72 ساعة',edits:'تعديل واحد مجاني خلال 48 ساعة',desc:'مراجعة بندًا بندًا، وتنبيه للمخاطر، وصياغة بديلة للبنود الحرجة.'},
{icon:BookOpen,title:'كتابة عقد',price:'من 1,200 جنيه',time:'حسب الحاسبة التقديرية',edits:'تعديلان مجانيان خلال 48 ساعة',desc:'صياغة كاملة من البداية، مع مسودة أولى ومراجعة نهائية قبل التسليم.'},
{icon:Gavel,title:'متابعة قضية كاملة',price:'دفع على مراحل',time:'حسب مراحل القضية',edits:'تقارير مرحلية مكتوبة',desc:'كل مرحلة لها مبلغ محجوز في الضمان، ولا يتحرك إلا بعد اعتمادها.'},
];
const FAQS=[
{q:'هل ميزان مكتب محاماة؟',a:'لا. ميزان وسيط تقني. المحامي وحده مسؤول عن الاستشارة والرأي القانوني، والمنصة تنظم الحجز والدفع والتواصل والمتابعة.'},
{q:'متى تصل الفلوس للمحامي؟',a:'بعد تسليم الخدمة ومرور 48 ساعة للمراجعة، أو موافقة العميل. في الاستشارة الفورية يتم التحويل بعد انعقاد الجلسة.'},
{q:'هل أستطيع تقييم المحامي؟',a:'نعم، لكن التقييم يظهر فقط بعد خدمة مدفوعة مكتملة، حتى يبقى التقييم حقيقيًا ومرتبطًا بتجربة فعلية.'},
{q:'كيف أتواصل مع المحامي؟',a:'التواصل في البداية داخل المنصة. بعد أول خدمة مدفوعة يمكن طلب فتح التواصل المباشر برسوم فتح ملف.'},
{q:'هل يضمن المحامي نتيجة القضية؟',a:'لا. التزام المحامي هو بذل العناية المهنية، وليس تحقيق نتيجة معينة.'},
];
const PAGES=[
{id:'home',label:'الرئيسية'},{id:'services',label:'الخدمات'},{id:'lawyers',label:'ابحث عن محامي'},{id:'lawyer-apply',label:'سجّل كمحامي'},{id:'assistants',label:'المساعدون'},{id:'secretary',label:'السكرتيرة'},{id:'arbitration',label:'التحكيم'},{id:'translation',label:'الترجمة'},{id:'international',label:'الدولي'},{id:'charity',label:'القضايا الخيرية'},{id:'escrow',label:'الدفع والضمان'},{id:'security',label:'الأمان'},{id:'complaints',label:'الشكاوى'},{id:'pricing',label:'الأسعار'},{id:'faq',label:'الأسئلة والشروط'},{id:'admin',label:'لوحة الإدارة'},
];

// ---------- دوال التحقق - نفس القواعد في الواجهة والباك إند ----------
export const isValidPhone=(p:string)=>/^01[0125]\d{8}$/.test(p.trim());
export const isValidName=(n:string)=>{const t=n.trim();return t.length>=2 && /^[\u0600-\u06FF\u0750-\u077F A-Za-z\u00C0-\u024F\s]+$/.test(t) && !/[0-9]/.test(t);};
export const isValidNationalId=(id:string)=>/^\d{14}$/.test(id.trim());
export const onlyDigits=(v:string)=>v.replace(/[^\d]/g,'');
export const onlyLetters=(v:string)=>v.replace(/[^A-Za-z\u0600-\u06FF\s]/g,'');

// ---------- Supabase - توصيل حقيقي بدون مكتبات إضافية ----------
const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || "";
const SUPABASE_ANON = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || "";
async function supabaseInsert(table:string, row:any){
  if(!SUPABASE_URL || !SUPABASE_ANON) throw new Error('متغيرات Supabase مش متظبطة في Vercel. اتأكد إن VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY موجودين وعملت Redeploy.');
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {method:'POST', headers:{'apikey':SUPABASE_ANON,'Authorization':`Bearer ${SUPABASE_ANON}`,'Content-Type':'application/json','Prefer':'return=minimal'}, body: JSON.stringify(row)});
  if(!res.ok){
    const txt = await res.text().catch(()=> '');
    if(res.status===401 || res.status===403 || txt.includes('row-level security') || txt.includes('RLS')) throw new Error('الجدول مقفول بسياسة RLS. افتح Supabase > Authentication > Policies واسمح بالـ Insert للزوار للجدول ده، وبعدين جرب تاني.');
    if(txt.includes('column') || txt.includes('Could not find')) throw new Error('اسم عمود مش مطابق للجدول في Supabase. راجع أسماء الأعمدة وحاول تاني.');
    throw new Error(`تعذر الحفظ في Supabase (${res.status}).`);
  }
}
async function supabaseCount(table:string){
  try{
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=id&limit=1`, {headers:{'apikey':SUPABASE_ANON,'Authorization':`Bearer ${SUPABASE_ANON}`}});
    if(!res.ok) return 0;
    const range = res.headers.get('content-range') || '';
    const parts = range.split('/');
    const n = parseInt(parts[1]||'0',10);
    return isNaN(n)?0:n;
  }catch{ return 0; }
}

// ---------- Supabase Auth - دخول حقيقي ----------
async function supabaseAuthLogin(email:string,password:string){
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {method:'POST', headers:{'apikey':SUPABASE_ANON,'Content-Type':'application/json'}, body: JSON.stringify({email,password})});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data?.msg || data?.error_description || 'الإيميل أو كلمة السر غلط.');
  return data;
}
async function supabaseAuthSignup(email:string,password:string){
  const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {method:'POST', headers:{'apikey':SUPABASE_ANON,'Content-Type':'application/json'}, body: JSON.stringify({email,password})});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data?.msg || data?.error_description || 'تعذر إنشاء الحساب.');
  return data;
}
async function supabaseGetUser(token:string){
  const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {headers:{'apikey':SUPABASE_ANON,'Authorization':`Bearer ${token}`}});
  if(!res.ok) return null;
  return await res.json().catch(()=>null);
}
async function supabaseGetProfile(email:string){
  try{
    const res = await fetch(`${SUPABASE_URL}/rest/v1/profiles?email=eq.${encodeURIComponent(email)}&select=*`, {headers:{'apikey':SUPABASE_ANON,'Authorization':`Bearer ${SUPABASE_ANON}`}});
    if(!res.ok) return null;
    const arr = await res.json().catch(()=>[]);
    return arr && arr[0] ? arr[0] : null;
  }catch{ return null; }
}
async function supabaseUpdateProfile(email:string, patch:any){
  try{
    await fetch(`${SUPABASE_URL}/rest/v1/profiles?email=eq.${encodeURIComponent(email)}`, {method:'PATCH', headers:{'apikey':SUPABASE_ANON,'Authorization':`Bearer ${SUPABASE_ANON}`,'Content-Type':'application/json','Prefer':'return=minimal'}, body: JSON.stringify(patch)});
  }catch{}
}

async function supabaseSendPresidentOtp(email:string){
  const res = await fetch(`${SUPABASE_URL}/auth/v1/otp`, {method:'POST', headers:{'apikey':SUPABASE_ANON,'Content-Type':'application/json'}, body: JSON.stringify({email, should_create_user:false})});
  if(!res.ok) throw new Error('otp');
}
async function supabaseVerifyPresidentOtp(email:string, token:string){
  const res = await fetch(`${SUPABASE_URL}/auth/v1/verify`, {method:'POST', headers:{'apikey':SUPABASE_ANON,'Content-Type':'application/json'}, body: JSON.stringify({email, token, type:'email'})});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error('wrong code');
  return data;
}
function calcAgeFromNationalId(nid:string){
  if(!nid || nid.length!==14) return null;
  const yy = parseInt(nid.slice(1,3),10);
  const mm = parseInt(nid.slice(3,5),10);
  const dd = parseInt(nid.slice(5,7),10);
  const century = nid[0]==='2' ? 1900 : nid[0]==='3' ? 2000 : 2000;
  const year = century + yy;
  const today = new Date();
  let age = today.getFullYear() - year;
  if(today.getMonth()+1 < mm || (today.getMonth()+1===mm && today.getDate() < dd)) age--;
  return age;
}
function Shell({children}:{children:React.ReactNode}){return <div dir="rtl" lang="ar" data-safe-area-inset-root style={{boxSizing:'border-box',paddingTop:'var(--safe-area-inset-top)',minHeight:'100vh',background:'var(--paper)'}}>{children}</div>}
function Notice(){return <div className="bg-[#07122e] text-white text-center px-4 py-2.5 text-[13px] sm:text-sm leading-6"><span className="text-[#e8c85a] font-bold">تنويه مهم: </span>ميزان وسيط تقني وليست مكتب محاماة. المحامي وحده مسؤول عن الاستشارة والرأي القانوني.</div>}
function SectionTitle({kicker,title,sub}:{kicker:string;title:string;sub?:string}){return <div className="max-w-3xl mx-auto text-center mb-9 sm:mb-12 px-4"><div className="text-[#a37f12] font-extrabold text-sm tracking-wide mb-2">{kicker}</div><h2 className="text-3xl sm:text-5xl font-bold leading-[1.25] text-[#07122e]">{title}</h2>{sub&&<p className="mt-4 text-[#667085] leading-8 text-base sm:text-lg">{sub}</p>}</div>}
function Stars({v}:{v:number}){return <div className="flex items-center gap-0.5" aria-label={`التقييم ${v} من 5`}>{[1,2,3,4,5].map(i=><Star key={i} size={15} className={i<=Math.round(v)?'fill-[#c9a227] text-[#c9a227]':'text-gray-300'}/>)}</div>}
function FieldError({msg}:{msg?:string}){if(!msg) return null; return <p className="text-red-600 text-xs leading-5 mt-1">{msg}</p>}

export default function App(){
  const [page,setPage]=useState('home');
  const [menu,setMenu]=useState(false);
  const [role,setRole]=useState<Role>('client');
  const [authUser,setAuthUser]=useState<any>(null);
  const [authProfile,setAuthProfile]=useState<any>(null);
  const [authOpen,setAuthOpen]=useState(false);
  const [authMode,setAuthMode]=useState<'login'|'signup'>('login');
  const [authForm,setAuthForm]=useState({email:'',password:'',fullName:'',phone:'',signupRole:'client',nationalId:'',carnet:'',spec:'أحوال شخصية',city:'القاهرة',exp:'',university:'',year:'الفرقة الأولى',skill:'تلخيص الأحكام'});
  const [authMsg,setAuthMsg]=useState('');
  const [authBusy,setAuthBusy]=useState(false);
  const [presidentOtpOpen,setPresidentOtpOpen]=useState(false);
  const [presidentOtp,setPresidentOtp]=useState('');
  const [presidentOtpEmail,setPresidentOtpEmail]=useState('');
  const [presidentOtpMsg,setPresidentOtpMsg]=useState('');
  const [authFiles,setAuthFiles]=useState({carnetName:'',idName:'',selfieName:''});
  const [adminList,setAdminList]=useState<any[]>([]);
  const [inviteEmail,setInviteEmail]=useState('');
  const [inviteMsg,setInviteMsg]=useState('');
  const [promoteQuery,setPromoteQuery]=useState('');
  const [promoteMsg,setPromoteMsg]=useState('');
  const [myRequests,setMyRequests]=useState<any[]>([]);
  const [notifList,setNotifList]=useState<any[]>([{id:1,text:'مرحبا بيك في ميزان',time:'الان'}]);
  const [communityPosts,setCommunityPosts]=useState<any[]>([{id:1,group:'lawyer',author:'محامي موثق',text:'نصيحة اليوم: احتفظ بكل ورقة رسمية قبل الجلسة',time:'منذ ساعة'}]);
  const [communityInput,setCommunityInput]=useState('');
  const [communityGroup,setCommunityGroup]=useState('lawyer');
  const [couponList,setCouponList]=useState<any[]>([{code:'MIZAN50',desc:'خصم 50 جنيه',expiresIn:48}]);
  const [freeFund,setFreeFund]=useState({balance:12500,spent:8200,cases:12});
  const [freeAvailable,setFreeAvailable]=useState(false);
  const [points,setPoints]=useState(120);
  const [referralCode,setReferralCode]=useState('MIZAN-MOAMEN');

  const [bookingOpen,setBookingOpen]=useState(false);
  const [selectedLawyer,setSelectedLawyer]=useState<Lawyer|null>(null);
  const [specFilter,setSpecFilter]=useState('الكل');
  const [maxPrice,setMaxPrice]=useState(600);
  const [minRating,setMinRating]=useState(0);
  const [search,setSearch]=useState('');
  const [savedCounts,setSavedCounts]=useState({bookings:0,assistants:0,complaints:0});
  const [apiNote,setApiNote]=useState('');
  const [booking,setBooking]=useState({name:'',phone:'',nationalId:'',spec:'أحوال شخصية',service:'استشارة فورية — 15 دقيقة',details:'',txId:'',firstFive:false,sessionDate:'',sessionTime:'',paymentShot:'',lawyerFee:500});
  const [assistant,setAssistant]=useState({name:'',phone:'',nationalId:'',university:'',year:'الفرقة الأولى',skill:'تلخيص الأحكام',note:''});
  const [lawyerForm,setLawyerForm]=useState({name:'',phone:'',email:'',nationalId:'',carnet:'',spec:'أحوال شخصية',city:'القاهرة',exp:''});
  const [complaint,setComplaint]=useState({name:'',phone:'',type:'شكوى من خدمة',subject:'',details:''});
  const [translate,setTranslate]=useState({pages:5,lang:'إنجليزي ← عربي',urgent:false});
  const [calc,setCalc]=useState({type:'عقد إيجار',pages:6,complex:'متوسط'});
  const [faqOpen,setFaqOpen]=useState<number|null>(0);
  const [busy,setBusy]=useState('');
  const [result,setResult]=useState('');
  const [formErrors,setFormErrors]=useState<Record<string,string>>({});
  const [charity,setCharity]=useState(0);
  const [secretaryPlan,setSecretaryPlan]=useState('أساسي');

  // لوحة الإدارة
  const [adminTab,setAdminTab]=useState('overview');
  const [announcements,setAnnouncements]=useState<Announcement[]>([
    {id:1,title:'بدء التشغيل التجريبي - أحوال شخصية',text:'بدأنا بأحوال شخصية: 20 محامي و20 مساعد. أول 5 طلبات بدون رسوم منصة.',date:'2026-12-14'},
    {id:2,title:'قاعدة الضمان',text:'الإفراج بعد التسليم + 48 ساعة مراجعة. الاعتراض لازم يحدد رقم البند.',date:'2026-12-14'},
  ]);
  const [newAnn,setNewAnn]=useState({title:'',text:''});
  const [identities,setIdentities]=useState<Identity[]>([
    {id:1,name:'أ. منى عبد الرحمن',role:'محامي',nationalId:'2XXXXXXXXXXXXX',status:'موثّق'},
    {id:2,name:'أحمد سامي',role:'مساعد',nationalId:'3XXXXXXXXXXXXX',status:'قيد المراجعة'},
    {id:3,name:'أ. كريم السيد',role:'محامي',nationalId:'2XXXXXXXXXXXXX',status:'قيد المراجعة'},
  ]);
  const [escrowLogs,setEscrowLogs]=useState<EscrowItem[]>([
    {id:1,client:'عميل - أ.م',lawyer:'أ. منى عبد الرحمن',service:'استشارة مكتوبة',lawyerFee:500,platformFee:50,total:550,txId:'VC-88213',status:'محجوز'},
    {id:2,client:'عميل - س.خ',lawyer:'أ. أحمد فؤاد',service:'استشارة فورية',lawyerFee:350,platformFee:0,total:350,txId:'IP-99102',status:'قيد المراجعة'},
    {id:3,client:'عميل - ن.ع',lawyer:'أ. سارة عادل',service:'مراجعة عقد',lawyerFee:750,platformFee:50,total:800,txId:'VC-77310',status:'نزاع'},
  ]);
  const [banned,setBanned]=useState<string[]>([]);

  // شات داخل المنصة + مساعد ذكاء اصطناعي
  const [chatOpen,setChatOpen]=useState(false);
  const [chatMessages,setChatMessages]=useState<{from:string;text:string}[]>([
    {from:'النظام',text:'أهلاً بيك في شات ميزان. التواصل هنا داخل المنصة فقط. ممنوع تبادل أرقام أو روابط خارجية.'},
    {from:'المحامي',text:'تم استلام طلبك، هجهز الملخص وبعتلك المسودة الأولى هنا.'},
  ]);
  const [chatInput,setChatInput]=useState('');
  const [aiOpen,setAiOpen]=useState(false);
  const [aiMessages,setAiMessages]=useState<{from:string;text:string}[]>([
    {from:'مساعد ميزان',text:'أنا مساعد معلومات عامة ومسودات. مش استشارة قانونية، والمحامي لازم يراجع أي مسودة قبل استخدامها.'},
  ]);
  const [aiInput,setAiInput]=useState('');

  useEffect(()=>{ (async()=>{
    if(!SUPABASE_URL || !SUPABASE_ANON){ setApiNote('النماذج هتشتغل بعد ما متغيرات Supabase تتظبط في Vercel وتعمل Redeploy.'); return; }
    const [b,a,co]=await Promise.all([supabaseCount('bookings'),supabaseCount('assistant_applications'),supabaseCount('complaints')]);
    setSavedCounts({bookings:b,assistants:a,complaints:co});
    try{
      const token = localStorage.getItem('mizan_token');
      if(token){
        const u = await supabaseGetUser(token);
        if(u && u.email){
          setAuthUser(u);
          const prof = await supabaseGetProfile(u.email);
          if(prof){ setAuthProfile(prof); if(prof.role) setRole(prof.role as Role); }
        } else { localStorage.removeItem('mizan_token'); }
      }
    }catch{}
  })(); },[]);
  async function handleAuth(){
    setAuthMsg('');
    if(!authForm.email.trim() || !authForm.password.trim()){ setAuthMsg('اكتب الإيميل وكلمة السر.'); return; }
    if(authMode==='signup'){
      if(!authForm.fullName.trim()){ setAuthMsg('اكتب اسمك الكامل.'); return; }
      if(authForm.birthDate){ const bd=new Date(authForm.birthDate); const today=new Date(); let age=today.getFullYear()-bd.getFullYear(); if(today.getMonth()<bd.getMonth() || (today.getMonth()===bd.getMonth() && today.getDate()<bd.getDate())) age--; if(age<18){ setAuthMsg('لازم يكون عندك 18 سنة او ولي امر.'); return; } }
    if(!isValidPhone(authForm.phone)){ setAuthMsg('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 / 011 / 012 / 015.'); return; }
      if(!isValidNationalId(authForm.nationalId)){ setAuthMsg('الرقم القومي لازم يكون 14 رقم بالظبط - مطلوب لكل الأدوار: عميل ومحامي ومساعد وسكرتيرة.'); return; }
      if(authForm.signupRole==='lawyer' && !authForm.carnet.trim()){ setAuthMsg('اكتب رقم قيد النقابة / الكارنيه.'); return; }
    }
    setAuthBusy(true);
    try{
      if(authMode==='signup'){
        const data = await supabaseAuthSignup(authForm.email.trim(), authForm.password);
        const chosenRole = authForm.signupRole;
        const needReview = chosenRole!=='client';
        await supabaseUpdateProfile(authForm.email.trim(), {full_name:authForm.fullName.trim(), phone:authForm.phone||null, role:chosenRole, status: needReview ? 'قيد المراجعة' : 'موثّق'});
        try{ await supabaseUpdateProfile(authForm.email.trim(), {national_id:authForm.nationalId}); }catch{}
        if(chosenRole==='lawyer'){
          try{ await supabaseInsert('lawyer_applications',{full_name:authForm.fullName.trim(), phone:authForm.phone||null, email:authForm.email.trim(), national_id:authForm.nationalId, bar_number:authForm.carnet, specialty:authForm.spec, city:authForm.city, experience:authForm.exp||null, status:'قيد المراجعة'}); }catch{}
        }
        if(chosenRole==='assistant'){
          try{ await supabaseInsert('assistant_applications',{full_name:authForm.fullName.trim(), phone:authForm.phone||null, national_id:authForm.nationalId||null, university:authForm.university||null, year:authForm.year, skill:authForm.skill, note:null, status:'قيد المراجعة'}); }catch{}
        }
        if(data?.access_token){
          localStorage.setItem('mizan_token', data.access_token);
          setAuthUser(data.user);
          const prof = await supabaseGetProfile(authForm.email.trim());
          if(prof){ setAuthProfile(prof); if(prof.role) setRole(prof.role as Role); }
          setAuthMsg(needReview ? 'تم استلام طلبك. حسابك قيد المراجعة، أول ما الرئيس يقبله هتدخل على واجهتك.' : 'تم إنشاء حسابك ودخولك بنجاح.');
          setTimeout(()=>setAuthOpen(false), 1200);
        } else {
          setAuthMsg(needReview ? 'تم إنشاء الحساب. أكّد إيميلك، وبعدين اعمل دخول، وحسابك هيكون قيد المراجعة لحد ما الرئيس يقبله.' : 'تم إنشاء الحساب. افتح إيميلك وأكّد الحساب، وبعدين اعمل دخول.');
        }
      } else {
        const data = await supabaseAuthLogin(authForm.email.trim(), authForm.password);
        if(!data?.access_token) throw new Error('تعذر الدخول. حاول تاني.');
        localStorage.setItem('mizan_token', data.access_token);
        setAuthUser(data.user);
        const prof = await supabaseGetProfile(authForm.email.trim());
        if(prof && prof.role==='president'){
          setAuthProfile(prof);
          setPresidentOtpEmail(authForm.email.trim());
          setPresidentOtp('');
          try{ await supabaseSendPresidentOtp(authForm.email.trim()); setPresidentOtpMsg('بعتنا كود تاكيد على ايميل الرئيس. اكتبه هنا عشان تدخل.'); }catch{ setPresidentOtpMsg('تعذر ارسال الكود، حاول تاني.'); }
          setAuthOpen(false);
          setPresidentOtpOpen(true);
          return;
        }
        if(prof){ setAuthProfile(prof); if(prof.role) setRole(prof.role as Role); if(prof.status==='قيد المراجعة'){ setAuthMsg('دخلت، بس حسابك لسه قيد المراجعة. أول ما الرئيس يقبله هتفتحلك واجهتك كاملة.'); setTimeout(()=>setAuthOpen(false), 1200); return; } }
        setAuthMsg('تم الدخول بنجاح.');
        setTimeout(()=>setAuthOpen(false), 600);
      }
    }catch(e:any){ setAuthMsg(e.message || 'تعذر الدخول. حاول تاني.'); }
    setAuthBusy(false);
  }
  
  async function handlePresidentOtp(){
    if(!presidentOtp.trim()){ setPresidentOtpMsg('اكتب الكود'); return; }
    setAuthBusy(true);
    try{
      const data = await supabaseVerifyPresidentOtp(presidentOtpEmail, presidentOtp.trim());
      if(data?.access_token) localStorage.setItem('mizan_token', data.access_token);
      setRole('president');
      setPresidentOtpOpen(false);
      setPage('admin');
    }catch(e:any){ setPresidentOtpMsg('الكود غلط'); }
    setAuthBusy(false);
  }
  async function handleInviteAdmin(){
    if(!inviteEmail.trim()){ setInviteMsg('اكتب ايميل'); return; }
    // دعوة: نرسل ايميل دعوة - في النسخة دي بنسجل الدعوة كاشعار وبنبعت كود
    const code = 'MIZAN-' + Math.floor(1000+Math.random()*9000);
    setInviteMsg('تم ارسال دعوة الى ' + inviteEmail + ' - كود الدعوة: ' + code + ' - خليه يسجل بيه كادمن بعد موافقتك.');
    setNotifList((p:any[])=>[{id:Date.now(),text:'دعوة ادمن جديدة الى '+inviteEmail,time:'الان'},...p]);
  }
  async function handlePromoteToAdmin(){
    if(!promoteQuery.trim()){ setPromoteMsg('اكتب ايميل او رقم العميل'); return; }
    try{
      const prof = await supabaseGetProfile(promoteQuery.trim());
      if(!prof){ setPromoteMsg('مش لاقي عميل بالايميل ده. اتاكد انه سجل كعميل الاول.'); return; }
      await supabaseUpdateProfile(promoteQuery.trim(), {role:'admin'});
      setPromoteMsg('تم تحويل '+ (prof.full_name||promoteQuery) +' من عميل الى ادمن بنجاح. هيظهر في ليستة الادمنز.');
      setAdminList((p:any[])=>[...p, {email:promoteQuery, name:prof.full_name||promoteQuery, role:'admin'}]);
    }catch{ setPromoteMsg('تعذر التحويل'); }
  }
  function handleDemoteAdmin(email:string){
    setAdminList((p:any[])=>p.filter((a:any)=>a.email!==email));
    supabaseUpdateProfile(email, {role:'client'});
  }
  function handleCommunityPost(){
    if(!communityInput.trim()) return;
    setCommunityPosts((p:any[])=>[{id:Date.now(),group:communityGroup,author:'انت',text:communityInput,time:'الان'},...p]);
    setCommunityInput('');
    setPoints((v:number)=>v+5);
  }

  function handleLogout(){
    localStorage.removeItem('mizan_token');
    setAuthUser(null); setAuthProfile(null); setRole('client'); setPage('home');
  }

  const filtered=useMemo(()=>LAWYERS.filter(l=>(specFilter==='الكل'||l.spec===specFilter)&&l.price<=maxPrice&&l.rating>=minRating&&(search===''||l.name.includes(search))),[specFilter,maxPrice,minRating,search]);
  const baseBookingPrice = booking.service.includes('فورية')?350:booking.service.includes('مكتوبة')?500:booking.service.includes('مراجعة')?750:booking.service.includes('كتابة')?1200:900;
  const platformFee = booking.firstFive?0:50;
  const bookingPrice = baseBookingPrice + platformFee;
  const calcPrice = (calc.type==='عقد إيجار'?700:calc.type==='عقد شراكة'?1800:1400) + Math.max(0,calc.pages-4)*90 + (calc.complex==='معقد'?600:calc.complex==='متوسط'?250:0);
  const translatePrice = translate.pages*180 + (translate.urgent?250:0);

  const go=(id:string)=>{setPage(id);setMenu(false);window.scrollTo({top:0,behavior:'smooth'});};

  function validateBooking(){
    const errs:Record<string,string>={};
    if(!isValidName(booking.name)) errs.name='الاسم حروف فقط، بدون أرقام أو رموز، على الأقل حرفين.';
    if(!isValidPhone(booking.phone)) errs.phone='رقم الموبايل لازم يكون 11 رقم، أرقام فقط، ويبدأ بـ 010 أو 011 أو 012 أو 015.';
    if(booking.nationalId && !isValidNationalId(booking.nationalId)) errs.nationalId='الرقم القومي لازم يكون 14 رقم بالظبط.';
    if(!booking.txId.trim()) errs.txId='اكتب رقم عملية التحويل (فودافون كاش / انستا باي) أو سكرين شوت رقم العملية.';
    setFormErrors(errs); return Object.keys(errs).length===0;
  }
  function validateAssistant(){
    const errs:Record<string,string>={};
    if(!isValidName(assistant.name)) errs.aName='الاسم حروف فقط.';
    if(!isValidPhone(assistant.phone)) errs.aPhone='رقم الموبايل 11 رقم ويبدأ بـ 010 / 011 / 012 / 015.';
    if(assistant.nationalId && !isValidNationalId(assistant.nationalId)) errs.aNational='الرقم القومي 14 رقم.';
    setFormErrors(errs); return Object.keys(errs).length===0;
  }
  function validateLawyer(){
    const errs:Record<string,string>={};
    if(!isValidName(lawyerForm.name)) errs.lName='الاسم حروف فقط.';
    if(!isValidPhone(lawyerForm.phone)) errs.lPhone='رقم الموبايل 11 رقم ويبدأ بـ 010 / 011 / 012 / 015.';
    if(!isValidNationalId(lawyerForm.nationalId)) errs.lNational='الرقم القومي لازم يكون 14 رقم بالظبط.';
    if(!lawyerForm.carnet.trim()) errs.lCarnet='اكتب رقم قيد النقابة / الكارنيه.';
    setFormErrors(errs); return Object.keys(errs).length===0;
  }
  async function submitLawyer(){
    if(!validateLawyer()) return;
    setBusy('lawyer'); setResult('');
    try{
      await supabaseInsert('lawyer_applications',{full_name:lawyerForm.name, phone:lawyerForm.phone, email:lawyerForm.email||null, national_id:lawyerForm.nationalId, bar_number:lawyerForm.carnet, specialty:lawyerForm.spec, city:lawyerForm.city, experience:lawyerForm.exp, status:'قيد المراجعة'});
      setResult('تم استلام طلبك كمحامي وحفظه في Supabase. هنرجع بيانات الكارنيه والرقم القومي، ومش هتظهر في البحث إلا بعد التوثيق.');
    }catch(e:any){ setResult(e.message||'تعذر الحفظ. حاول مرة أخرى.'); }
    setBusy('');
  }
  function validateComplaint(){
    const errs:Record<string,string>={};
    if(!isValidName(complaint.name)) errs.cName='الاسم حروف فقط.';
    if(!isValidPhone(complaint.phone)) errs.cPhone='رقم الموبايل 11 رقم ويبدأ بـ 010 / 011 / 012 / 015.';
    setFormErrors(errs); return Object.keys(errs).length===0;
  }

  async function submit(kind:'bookings'|'assistant_applications'|'complaints',value:any){
    if(kind==='bookings' && !validateBooking()) return;
    if(kind==='assistant_applications' && !validateAssistant()) return;
    if(kind==='complaints' && !validateComplaint()) return;
    setBusy(kind);setResult('');
    try{
      if(kind==='bookings'){
        await supabaseInsert('bookings',{client_name:booking.name, client_phone:booking.phone, client_national_id:booking.nationalId||null, lawyer_name:selectedLawyer?.name||'غير محدد', specialty:booking.spec, service:booking.service, lawyer_fee:baseBookingPrice, platform_fee:platformFee, total:bookingPrice, tx_id:booking.txId, details:booking.details||null, status:'محجوز'});
      } else if(kind==='assistant_applications'){
        await supabaseInsert('assistant_applications',{full_name:assistant.name, phone:assistant.phone, national_id:assistant.nationalId||null, university:assistant.university, year:assistant.year, skill:assistant.skill, note:assistant.note||null, status:'قيد المراجعة'});
      } else {
        await supabaseInsert('complaints',{name:complaint.name, phone:complaint.phone, type:complaint.type, subject:complaint.subject, details:complaint.details||null, status:'قيد المراجعة'});
      }
      const n = await supabaseCount(kind);
      setSavedCounts(s=>({...s,[kind==='bookings'?'bookings':kind==='assistant_applications'?'assistants':'complaints']:n}));
      setResult(kind==='bookings'?`تم تسجيل طلب الحجز وحفظه في Supabase. إجمالي: ${bookingPrice} جنيه (أتعاب ${baseBookingPrice} + رسوم منصة ${platformFee}). المبلغ محجوز في الضمان حتى التسليم + 48 ساعة مراجعة.`:kind==='assistant_applications'?'تم تسجيل طلب التقديم كمساعد وحفظه في Supabase. ستصلك خطوات الاختبار والتدريب.':'تم تسجيل الشكوى وحفظها في Supabase. سيتم قيدها ومراجعتها وفق خطوات الشكاوى الموضحة.');
    }
    catch(e:any){setResult(e.message||'تعذر الحفظ. حاول مرة أخرى.');}
    setBusy('');
  }
  const serviceOptions=SERVICES.map(s=>s.title);

  const sendChat=()=>{
    const t=chatInput.trim(); if(!t) return;
    const blocked=/(\d{11,}|01[0125]\d{8}|https?:\/\/|wa\.me|telegram|@)/.test(t);
    if(blocked){ setChatMessages(m=>[...m,{from:'النظام',text:'تم حجب الرسالة: ممنوع تبادل أرقام أو روابط خارج المنصة. التواصل هنا فقط.'}]); setChatInput(''); return; }
    setChatMessages(m=>[...m,{from:'أنت',text:t}]); setChatInput('');
    setTimeout(()=>setChatMessages(m=>[...m,{from:'المحامي',text:'تمام، وصلت. هراجع وأرد عليك هنا في نفس الملف.'}]),800);
  };
  const sendAi=()=>{
    const t=aiInput.trim(); if(!t) return;
    setAiMessages(m=>[...m,{from:'أنت',text:t}]); setAiInput('');
    setTimeout(()=>setAiMessages(m=>[...m,{from:'مساعد ميزان',text:'دي مسودة معلومات عامة فقط، مش استشارة قانونية: راجع النقاط الأساسية، جهز المستندات، واطلب من المحامي يراجع الصياغة النهائية قبل أي استخدام. لو تحب، قولي نوع الخدمة وأنا أجهز لك قائمة مستندات مقترحة.'}]),700);
  };

  const renderHome=()=> <><section className="hero-bg text-white relative overflow-hidden">
    <div className="absolute inset-0 pattern opacity-60 pointer-events-none"/><div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:pt-16 sm:pb-20 grid lg:grid-cols-[1.15fr_.85fr] gap-10 items-center">
      <div><div className="inline-flex items-center gap-2 glass-dark rounded-full px-4 py-2 text-sm"><ShieldCheck className="text-[#e8c85a]"/> منصة عربية للخدمات القانونية المنظمة</div>
      <h1 className="text-[42px] leading-[1.15] sm:text-7xl font-bold mt-6">حقك محفوظ،<br/><span className="gold-text">ومحاميك موثّق.</span></h1>
      <p className="mt-6 text-lg sm:text-xl leading-9 text-white/80 max-w-2xl">احجز استشارتك بسعر واضح من الأول، وادفع في الضمان، وتابع خدمتك خطوة بخطوة — مع محامٍ موثّق بالرقم القومي وكارنيه النقابة.</p>
      <div className="mt-8 flex flex-wrap gap-3"><button onClick={()=>{setSelectedLawyer(null);setBookingOpen(true)}} className="bg-[#c9a227] text-[#07122e] px-6 py-3.5 rounded-full font-extrabold shadow-xl shadow-yellow-900/30 hover:bg-[#e8c85a]">احجز استشارتك</button><button onClick={()=>go('lawyer-apply')} className="border border-white/40 bg-white/10 px-6 py-3.5 rounded-full font-bold">سجّل كمحامي</button><button onClick={()=>go('assistants')} className="border border-[#e8c85a]/60 text-[#f7e8a8] px-6 py-3.5 rounded-full font-bold">سجّل كمساعد</button></div>
      <div className="grid grid-cols-3 gap-2 sm:gap-5 mt-10 max-w-xl">{[['+2.4 ألف','محامٍ موثّق'],['+18 ألف','استشارة ناجحة'],['4.8 / 5','تقييم عام']].map(([n,l])=><div key={l} className="glass-dark rounded-2xl p-2.5 sm:p-4 min-w-0"><div className="text-base sm:text-2xl font-black text-[#f7e8a8] [overflow-wrap:anywhere] leading-7">{n}</div><div className="text-[11px] sm:text-sm text-white/70 mt-1 leading-5">{l}</div></div>)}</div>
      {savedCounts.bookings>0&&<p className="mt-4 text-sm text-white/70">طلبات حجز مسجلة في المنصة: {savedCounts.bookings}</p>}
      <div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">أول 5 طلبات بدون رسوم منصة</span><span className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">رسوم المنصة من العميل: 50 جنيه</span><span className="bg-white/10 border border-white/20 px-3 py-1.5 rounded-full">المحامي ياخد أتعابه كاملة</span></div>
      </div>
      <div className="glass rounded-[28px] p-5 sm:p-6 text-[#07122e] relative overflow-hidden"><div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-[#c9a227]/25 blur-2xl"/><div className="flex items-center gap-3"><div className="w-12 h-12 rounded-2xl bg-[#07122e] text-[#e8c85a] grid place-items-center"><Scale size={28}/></div><div><div className="font-black text-xl">ملفك القانوني</div><div className="text-sm text-[#667085]">حالة حيّة • محفوظة في الضمان</div></div><span className="ms-auto bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-bold">قيد المتابعة</span></div>
      <div className="mt-6 space-y-3">{[['الاستشارة الفورية', 'تمت • ملخص مكتوب جاهز','مكتمل'],['مراجعة عقد الإيجار','قيد المراجعة • بند 4 يحتاج تعديلًا','جارٍ'],['متابعة القضية','الجلسة القادمة • تذكير قبل 48 ساعة','قادم']].map(([t,d,s])=><div key={t} className="border border-[#e9dfbd] rounded-2xl p-4 flex gap-3"><CheckCircle2 className="text-[#c9a227] shrink-0"/><div><div className="font-bold">{t}</div><div className="text-sm text-[#667085] mt-1">{d}</div></div><span className="ms-auto text-xs font-bold text-[#07122e]">{s}</span></div>)}</div>
      <div className="mt-5 bg-[#07122e] text-white rounded-2xl p-4 flex items-center gap-3"><ShieldCheck className="text-[#e8c85a]"/><div className="text-sm leading-6"><b>أموالك في الضمان</b><div className="text-white/70">لا تتحرك إلا بعد التسليم والمراجعة.</div></div><button onClick={()=>go('escrow')} className="ms-auto bg-white text-[#07122e] px-4 py-2 rounded-full text-sm font-bold">كيف يعمل؟</button></div></div>
    </div>
    <div className="relative border-t border-white/15"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid sm:grid-cols-3 gap-4 text-sm text-white/85"><span className="flex gap-2"><Wallet className="text-[#e8c85a]"/>دفع محفوظ في الضمان</span><span className="flex gap-2"><BadgeCheck className="text-[#e8c85a]"/>توثيق بالرقم القومي وكارنيه النقابة</span><span className="flex gap-2"><Lock className="text-[#e8c85a]"/>شات ومكالمات داخل المنصة</span></div></div>
  </section>
  <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="ابدأ من هنا" title="اختر طريقك في دقيقتين" sub="كل خدمة لها سعر واضح ومدة تسليم وعدد تعديلات محدد من البداية."/><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{SERVICES.slice(0,3).map(s=><article key={s.title} className="glass card-hover rounded-3xl p-6"><s.icon className="text-[#a37f12]" size={32}/><h3 className="text-2xl font-bold mt-4">{s.title}</h3><p className="text-[#667085] leading-7 mt-2 min-h-[56px]">{s.desc}</p><div className="flex justify-between border-t border-[#eee] pt-4 mt-4"><b className="text-[#07122e]">{s.price}</b><span className="text-sm text-[#667085]">{s.time}</span></div><button onClick={()=>{setBooking({...booking,service:s.title});setBookingOpen(true)}} className="mt-4 w-full bg-[#07122e] text-white py-3 rounded-xl font-bold">احجز هذه الخدمة</button></article>)}</div></section>
  <section className="bg-white border-y border-[#e9dfbd]"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-3 gap-6">{[['ضمان واضح','أموالك محجوزة حتى تعتمد التسليم أو تمر 48 ساعة للمراجعة.'],['محامٍ موثّق','تحقق من الهوية والنقابة قبل ظهور أي محامٍ في البحث.'],['ملف منظم','كل رسالة ومستند ومرحلة مسجلة في ملف واحد داخل المنصة.']].map(([t,d])=><div key={t} className="flex gap-4"><span className="w-12 h-12 shrink-0 rounded-2xl bg-[#f7e8a8] grid place-items-center text-[#7a5c06]"><ShieldCheck/></span><div><h3 className="text-xl font-bold">{t}</h3><p className="text-[#667085] leading-7 mt-1">{d}</p></div></div>)}</div></section>
  <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="محامون موثّقون" title="ثلاثة ملفات مختارة للبدء"/><div className="grid md:grid-cols-3 gap-5">{LAWYERS.slice(0,3).map(l=><LawyerCard key={l.name} l={l} onBook={()=>{setSelectedLawyer(l);setBooking({...booking,spec:l.spec});setBookingOpen(true)}}/>)}</div><div className="text-center mt-8"><button onClick={()=>go('lawyers')} className="px-7 py-3 rounded-full border-2 border-[#07122e] font-bold">عرض كل المحامين</button></div></section>
  <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-12"><div className="bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8"><div className="flex gap-2 items-center text-[#e8c85a]"><Megaphone/><b>إعلانات المنصة</b></div><div className="grid md:grid-cols-2 gap-4 mt-4">{announcements.map(a=><div key={a.id} className="glass-dark rounded-2xl p-4"><b>{a.title}</b><p className="text-white/75 leading-7 mt-1 text-sm">{a.text}</p><span className="text-xs text-white/50">{a.date}</span></div>)}</div></div></section></>;

  const LawyerCard=({l,onBook}:{l:Lawyer;onBook:()=>void})=> <article className="glass card-hover rounded-3xl overflow-hidden"><div className="bg-[#07122e] text-white p-5 flex items-center gap-4"><div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#e8c85a] to-[#8d6d08] text-[#07122e] grid place-items-center text-2xl font-black shrink-0">{l.initials}</div><div className="min-w-0"><h3 className="text-xl font-bold [overflow-wrap:anywhere]">{l.name}</h3><p className="text-white/70 text-sm">{l.spec} • {l.city}</p></div><BadgeCheck className="text-[#e8c85a] ms-auto shrink-0"/></div><div className="p-5"><div className="flex items-center justify-between"><Stars v={l.rating}/><b>{l.rating}</b></div><div className="flex gap-2 mt-4 text-xs"><span className="bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-bold">رقم قيد نقابة موثّق</span><span className="bg-[#fbf8f0] px-2.5 py-1 rounded-full">{l.cases} قضية</span><span className="bg-[#fbf8f0] px-2.5 py-1 rounded-full">خبرة {l.exp}</span></div><div className="flex items-end justify-between mt-5"><div><div className="text-xs text-[#667085]">استشارة فورية</div><div className="text-2xl font-black">{l.price} جنيه</div><div className="text-[11px] text-[#667085]">+ 50 رسوم منصة من العميل = {l.price+50} إجمالي</div></div><button onClick={onBook} className="bg-[#c9a227] px-5 py-2.5 rounded-full font-bold">احجز الآن</button></div><p className="text-xs text-[#667085] mt-3">التقييم يظهر فقط بعد خدمة مدفوعة مكتملة.</p></div></article>;

  const renderAdmin=()=>{
    if(role!=='admin' && role!=='president') return <section className="max-w-3xl mx-auto px-4 py-16 text-center"><div className="glass rounded-[28px] p-8"><Shield className="mx-auto text-[#a37f12]" size={44}/><h2 className="text-3xl font-bold mt-4">لوحة الإدارة للرئيس والإداريين فقط</h2><p className="text-[#667085] leading-8 mt-3">كل دور بيشوف واجهته بس. اختار دور الرئيس أو الإداري من أعلى الصفحة لتجربة لوحة الإدارة في المعاينة.</p><div className="flex gap-2 justify-center mt-5"><button onClick={()=>setRole('president')} className="bg-[#07122e] text-white px-5 py-3 rounded-full font-bold">عرض كرئيس</button><button onClick={()=>setRole('admin')} className="border-2 border-[#07122e] px-5 py-3 rounded-full font-bold">عرض كإداري</button></div></div></section>;
    return <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12"><SectionTitle kicker={role==='president'?'رئيس المنصة':'الإدارة'} title={role==='president'?'لوحة الرئيس — تحكم كامل':'لوحة الإدارة — شكاوى وهويات وإعلانات'} sub="الرئيس بيشوف الكل. الإداري بيشوف الشكاوى والهويات والإعلانات فقط."/>
    <div className="flex gap-2 flex-wrap mb-6">{[['overview','نظرة عامة'],['bookings','الحجوزات'],['identities','مراجعة الهويات'],['escrow','الضمان'],['announcements','الإعلانات'],['users','المستخدمون']].map(([id,label])=><button key={id} onClick={()=>setAdminTab(id)} className={`px-4 py-2.5 rounded-full text-sm font-bold ${adminTab===id?'bg-[#07122e] text-white':'bg-white border'}`}>{label}</button>)}</div>
    {adminTab==='overview'&&<div className="grid md:grid-cols-4 gap-4">{[['حجوزات',savedCounts.bookings+12],['مساعدون',savedCounts.assistants+8],['شكاوى',savedCounts.complaints+3],['ضمان محجوز','2,450 جنيه']].map(([t,v])=><div key={t as string} className="glass rounded-3xl p-5"><div className="text-sm text-[#667085]">{t}</div><div className="text-3xl font-black mt-2">{v}</div></div>)}</div>}
    {adminTab==='bookings'&&<div className="glass rounded-3xl p-5"><h3 className="font-bold text-xl">الحجوزات</h3><p className="text-sm text-[#667085] mt-1">الحجوزات المسجلة في المعاينة: {savedCounts.bookings}. في النسخة الحقيقية تظهر هنا كل الحجوزات مع حالة الضمان.</p></div>}
    {adminTab==='identities'&&<div className="space-y-3">{identities.map(it=><div key={it.id} className="glass rounded-3xl p-5 flex flex-wrap gap-3 items-center"><div><b>{it.name}</b><div className="text-sm text-[#667085]">{it.role} • الحالة: {it.status}</div></div><div className="ms-auto flex gap-2"><button onClick={()=>setIdentities(list=>list.map(x=>x.id===it.id?{...x,status:'موثّق'}:x))} className="bg-emerald-600 text-white px-4 py-2 rounded-full text-sm font-bold">توثيق</button><button onClick={()=>setIdentities(list=>list.map(x=>x.id===it.id?{...x,status:'مرفوض'}:x))} className="bg-red-600 text-white px-4 py-2 rounded-full text-sm font-bold">رفض</button></div></div>)}</div>}
    {adminTab==='escrow'&&<div className="space-y-3"><div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 text-sm leading-7"><b>الضمان اليدوي الآن:</b> رقم فودافون كاش / انستا باي منفصل باسم المنصة، عند رئيس المنصة. العميل يحول + يبعت رقم العملية وسكرين شوت. الإفراج بعد التسليم + 48 ساعة مراجعة. بعد 500 عميل ننتقل لـ Paymob.</div>{escrowLogs.map(e=><div key={e.id} className="glass rounded-3xl p-5"><div className="flex flex-wrap gap-3 items-center"><div><b>{e.service}</b><div className="text-sm text-[#667085]">{e.client} • مع {e.lawyer} • عملية: {e.txId}</div></div><span className="ms-auto bg-[#fbf8f0] px-3 py-1 rounded-full text-sm font-bold">{e.status}</span></div><div className="text-sm mt-3">أتعاب {e.lawyerFee} + منصة {e.platformFee} = <b>{e.total} جنيه</b> — المحامي ياخد أتعابه كاملة.</div><div className="flex gap-2 mt-3 flex-wrap"><button onClick={()=>setEscrowLogs(l=>l.map(x=>x.id===e.id?{...x,status:'تم التحويل'}:x))} className="bg-[#07122e] text-white px-4 py-2 rounded-full text-sm font-bold">تحويل للمحامي</button><button onClick={()=>setEscrowLogs(l=>l.map(x=>x.id===e.id?{...x,status:'قيد المراجعة'}:x))} className="border px-4 py-2 rounded-full text-sm font-bold">قيد المراجعة</button><button onClick={()=>setEscrowLogs(l=>l.map(x=>x.id===e.id?{...x,status:'استرجاع كامل'}:x))} className="border border-red-300 text-red-700 px-4 py-2 rounded-full text-sm font-bold">استرجاع كامل</button></div></div>)}</div>}
    {adminTab==='announcements'&&<div className="grid lg:grid-cols-2 gap-5"><form onSubmit={e=>{e.preventDefault(); if(!newAnn.title.trim()||!newAnn.text.trim()) return; setAnnouncements(a=>[{id:Date.now(),title:newAnn.title,text:newAnn.text,date:'2026-12-14'},...a]); setNewAnn({title:'',text:''});}} className="glass rounded-3xl p-5"><h3 className="font-bold text-xl">إعلان جديد</h3><input value={newAnn.title} onChange={e=>setNewAnn({...newAnn,title:e.target.value})} placeholder="عنوان الإعلان" className="w-full border rounded-xl p-3 mt-4"/><textarea value={newAnn.text} onChange={e=>setNewAnn({...newAnn,text:e.target.value})} placeholder="نص الإعلان" rows={3} className="w-full border rounded-xl p-3 mt-3"/><button className="w-full mt-3 bg-[#c9a227] py-3 rounded-xl font-extrabold">نشر الإعلان</button></form><div className="space-y-3">{announcements.map(a=><div key={a.id} className="glass rounded-3xl p-5 flex gap-3"><div><b>{a.title}</b><p className="text-sm text-[#667085] leading-7 mt-1">{a.text}</p></div><button onClick={()=>setAnnouncements(list=>list.filter(x=>x.id!==a.id))} className="ms-auto text-red-600"><Trash2 size={18}/></button></div>)}</div></div>}
    {adminTab==='users'&&<div className="glass rounded-3xl p-5"><h3 className="font-bold text-xl">المستخدمون والحظر</h3><p className="text-sm text-[#667085] mt-1">الرئيس فقط يقدر يرقي إداري لرئيس لو واثق فيه تمامًا، ويقدر يحظر / يوقف أي حساب.</p><div className="grid md:grid-cols-3 gap-3 mt-4">{['أ. منى عبد الرحمن - محامي','أحمد سامي - مساعد','عميل تجريبي'].map(u=><div key={u} className="border rounded-2xl p-4 flex gap-2 items-center"><span className="text-sm font-bold">{u}</span><button onClick={()=>setBanned(b=>b.includes(u)?b:b.concat(u))} className="ms-auto bg-red-600 text-white px-3 py-1.5 rounded-full text-xs font-bold">{banned.includes(u)?'محظور':'حظر'}</button></div>)}</div></div>}
    </section>;
  };

  return <Shell>
    <Notice/>
    <header data-safe-area-sticky-top className="sticky top-[var(--safe-area-inset-top)] z-40 bg-[#07122e]/95 backdrop-blur text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center gap-3"><button onClick={()=>go('home')} className="flex items-center gap-2 shrink-0"><span className="w-11 h-11 rounded-2xl bg-[#c9a227] text-[#07122e] grid place-items-center"><Scale size={26}/></span><span className="text-right leading-none"><b className="block text-2xl serif">ميزان</b><small className="tracking-[.25em] text-[#e8c85a] text-[10px]">MIZAN</small></span></button>
      <nav className="hidden lg:flex items-center gap-1 ms-4 overflow-x-auto nav-scroll">{PAGES.slice(0,8).map(p=><button key={p.id} onClick={()=>go(p.id)} className={`px-3 py-2 rounded-full text-sm whitespace-nowrap ${page===p.id?'bg-[#c9a227] text-[#07122e] font-extrabold':'hover:bg-white/10'}`}>{p.label}</button>)}</nav>
      <div className="ms-auto flex gap-2 items-center">{authUser ? <div className="flex items-center gap-2"><span className="hidden md:block bg-white text-[#07122e] rounded-full px-3 py-2 text-sm font-bold">{authProfile?.full_name || authUser.email} • {role==='president' ? 'رئيس' : role==='admin' ? 'إداري' : role==='lawyer' ? 'محامي' : role==='assistant' ? 'مساعد' : role==='secretary' ? 'سكرتيرة' : 'عميل'}</span><button onClick={handleLogout} className="bg-white/10 border border-white/20 px-3 py-2 rounded-full text-sm font-bold">خروج</button></div> : <div className="flex items-center gap-2"><button onClick={()=>{setAuthMode('login'); setAuthMsg(''); setAuthOpen(true);}} className="bg-white text-[#07122e] px-3 py-2 rounded-full text-sm font-bold">دخول</button><button onClick={()=>{setAuthMode('signup'); setAuthMsg(''); setAuthOpen(true);}} className="bg-[#c9a227] text-[#07122e] px-3 py-2 rounded-full text-sm font-extrabold">حساب جديد</button></div>}<button onClick={()=>{setSelectedLawyer(null);setBookingOpen(true)}} className="hidden sm:block bg-[#c9a227] text-[#07122e] px-4 py-2.5 rounded-full font-extrabold text-sm">احجز استشارتك</button><button onClick={()=>setMenu(!menu)} className="lg:hidden p-2 rounded-lg border border-white/20" aria-label="القائمة"><Menu/></button></div></div>
      {menu&&<div className="lg:hidden border-t border-white/10 px-4 py-3 grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto">{PAGES.map(p=><button key={p.id} onClick={()=>go(p.id)} className={`text-start px-3 py-2.5 rounded-xl text-sm ${page===p.id?'bg-[#c9a227] text-[#07122e] font-bold':'bg-white/5'}`}>{p.label}</button>)}</div>}
    </header>
    <main>
      {page==='home'&&renderHome()}
      {page==='admin'&&renderAdmin()}
      {page==='services'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="خدماتنا" title="خدمة لكل مرحلة قانونية" sub="السعر والمدة والتعديلات واضحة قبل الدفع. ميزان وسيط تقني وليست مكتب محاماة."/><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{SERVICES.map(s=><article key={s.title} className="glass card-hover rounded-3xl p-6"><s.icon className="text-[#a37f12]" size={34}/><h3 className="text-2xl font-bold mt-4">{s.title}</h3><p className="text-[#667085] leading-7 mt-2">{s.desc}</p><div className="grid grid-cols-3 gap-2 text-center mt-5"><div className="bg-[#fbf8f0] rounded-xl p-3"><small className="text-[#667085]">السعر</small><b className="block mt-1">{s.price}</b></div><div className="bg-[#fbf8f0] rounded-xl p-3"><small className="text-[#667085]">التسليم</small><b className="block mt-1 text-sm">{s.time}</b></div><div className="bg-[#fbf8f0] rounded-xl p-3"><small className="text-[#667085]">التعديلات</small><b className="block mt-1 text-sm">{s.edits}</b></div></div><button onClick={()=>{setBooking({...booking,service:s.title});setBookingOpen(true)}} className="mt-5 w-full bg-[#07122e] text-white py-3 rounded-xl font-bold">ابدأ الخدمة</button></article>)}</div>
      <div className="mt-12 bg-[#07122e] text-white rounded-[28px] p-6 sm:p-9 grid lg:grid-cols-[1fr_.8fr] gap-6 items-center"><div><h3 className="text-3xl font-bold">حاسبة تقديرية لسعر العقد</h3><p className="text-white/70 leading-7 mt-2">السعر النهائي يؤكده المحامي قبل الدفع، ولا يتحرك المبلغ إلا من الضمان بعد اعتمادك.</p><div className="mt-4 bg-white/10 rounded-2xl p-4 text-sm leading-7"><b>مثال على التقسيم:</b> أتعاب محامي 500 + رسوم منصة 50 = <b>550 إجمالي</b>. المحامي ياخد 500 كاملة. أول 5 طلبات بدون رسوم منصة.</div></div><div className="glass text-[#07122e] rounded-3xl p-5"><label className="font-bold text-sm">نوع العقد</label><select value={calc.type} onChange={e=>setCalc({...calc,type:e.target.value})} className="w-full border rounded-xl p-3 mt-2 bg-white"><option>عقد إيجار</option><option>عقد شراكة</option><option>عقد عمل</option></select><div className="grid grid-cols-2 gap-3 mt-3"><label className="text-sm font-bold">عدد الصفحات: {calc.pages}<input type="range" min="1" max="30" value={calc.pages} onChange={e=>setCalc({...calc,pages:+e.target.value})} className="w-full"/></label><label className="text-sm font-bold">التعقيد<select value={calc.complex} onChange={e=>setCalc({...calc,complex:e.target.value})} className="w-full border rounded-xl p-2.5 mt-1 bg-white"><option>بسيط</option><option>متوسط</option><option>معقد</option></select></label></div><div className="flex justify-between items-center bg-[#fbf8f0] rounded-xl p-4 mt-4"><span>تقدير مبدئي</span><b className="text-2xl">{calcPrice.toLocaleString('ar-EG')} جنيه</b></div><button onClick={()=>{setBooking({...booking,service:'كتابة عقد'});setBookingOpen(true)}} className="w-full mt-3 bg-[#c9a227] py-3 rounded-xl font-extrabold">اطلب كتابة العقد</button></div></div></section>}
      {page==='lawyers'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="ابحث عن محامي" title="محامون موثّقون، واختيارك على أساس واضح" sub="ميزان وسيط تقني وليست مكتب محاماة. المحامي وحده مسؤول عن الاستشارة."/>
      <div className="bg-[#07122e] text-white rounded-[28px] p-5 mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center"><div><b className="text-xl">محامي؟ مش دي صفحة البحث</b><p className="text-white/70 text-sm mt-1 leading-6">لو انت محامي وعايز تسجل، دوس هنا وهتروح لاستمارة الكارنيه، مش البحث.</p></div><button onClick={()=>go('lawyer-apply')} className="sm:ms-auto bg-[#c9a227] text-[#07122e] px-6 py-3 rounded-full font-extrabold shrink-0">سجّل كمحامي بالكارنيه</button></div>
      <div className="glass rounded-3xl p-4 sm:p-5 grid lg:grid-cols-[1.3fr_.7fr_.7fr_.8fr] gap-3"><label className="flex items-center gap-2 border rounded-2xl px-3 bg-white"><Search size={18} className="text-[#a37f12]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث باسم المحامي…" className="w-full py-3 outline-none"/></label><select value={specFilter} onChange={e=>setSpecFilter(e.target.value)} className="border rounded-2xl px-3 py-3 bg-white"><option>الكل</option><option>أحوال شخصية</option><option>عقارات وإيجارات</option><option>شركات</option><option>جنائي</option></select><label className="border rounded-2xl px-3 py-2 bg-white text-sm">أقصى سعر: <b>{maxPrice} جنيه</b><input type="range" min="250" max="600" step="50" value={maxPrice} onChange={e=>setMaxPrice(+e.target.value)} className="w-full"/></label><select value={minRating} onChange={e=>setMinRating(+e.target.value)} className="border rounded-2xl px-3 py-3 bg-white"><option value={0}>كل التقييمات</option><option value={4.7}>4.7 فأعلى</option><option value={4.8}>4.8 فأعلى</option><option value={4.9}>4.9 فأعلى</option></select></div>
      <div className="flex justify-between items-center mt-7 mb-4"><h3 className="text-xl font-bold">النتائج: {filtered.length} محامٍ</h3><button onClick={()=>{setSpecFilter('الكل');setMaxPrice(600);setMinRating(0);setSearch('')}} className="text-sm font-bold text-[#a37f12]">مسح الفلاتر</button></div>
      {filtered.length===0?<div className="glass rounded-3xl p-10 text-center">لا توجد نتائج مطابقة. جرّب توسيع السعر أو التقييم.</div>:<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{filtered.map(l=><LawyerCard key={l.name} l={l} onBook={()=>{setSelectedLawyer(l);setBooking({...booking,spec:l.spec});setBookingOpen(true)}}/>)}</div>}</section>}
      {page==='lawyer-apply'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="للمحامين" title="سجّل كمحامي بالكارنيه" sub="املأ البيانات دي، وهنراجع الكارنيه والرقم القومي قبل ما تظهر في البحث. دي مش صفحة بحث، دي صفحة تقديم."/>
      <div className="grid lg:grid-cols-2 gap-6"><div className="bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8"><h3 className="text-3xl font-bold">إيه اللي هيحصل بعد التقديم؟</h3><ol className="mt-6 space-y-4">{['بنراجع الرقم القومي ورقم الكارنيه','بنطلب صورة الكارنيه وصورة البطاقة في قناة التحقق','بعد التوثيق بتظهر في البحث','بتستلم حجوزات والفلوس في الضمان'].map((s,i)=><li key={s} className="flex gap-3"><span className="w-8 h-8 rounded-full bg-[#c9a227] text-[#07122e] grid place-items-center font-black shrink-0">{i+1}</span><span className="leading-7">{s}</span></li>)}</ol><p className="mt-6 text-white/70 leading-7 text-sm">ممنوع تكتب إنك محامي قبل التوثيق. التقديم هنا مش معناه إنك اتقبلت.</p></div>
      <form onSubmit={e=>{e.preventDefault();submitLawyer();}} className="glass rounded-[28px] p-6 sm:p-8"><h3 className="text-2xl font-bold">استمارة تقديم المحامي</h3><div className="grid sm:grid-cols-2 gap-3 mt-5"><div><input required value={lawyerForm.name} onChange={e=>setLawyerForm({...lawyerForm,name:onlyLetters(e.target.value)})} placeholder="الاسم الكامل - حروف فقط" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.lName}/></div><div><input required value={lawyerForm.phone} onChange={e=>setLawyerForm({...lawyerForm,phone:onlyDigits(e.target.value).slice(0,11)})} placeholder="رقم الموبايل - 11 رقم" inputMode="numeric" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.lPhone}/></div><div><input required type="email" value={lawyerForm.email} onChange={e=>setLawyerForm({...lawyerForm,email:e.target.value})} placeholder="الإيميل" className="border rounded-xl p-3 w-full"/></div><div><input required value={lawyerForm.nationalId} onChange={e=>setLawyerForm({...lawyerForm,nationalId:onlyDigits(e.target.value).slice(0,14)})} placeholder="الرقم القومي - 14 رقم" inputMode="numeric" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.lNational}/></div><div><input required value={lawyerForm.carnet} onChange={e=>setLawyerForm({...lawyerForm,carnet:e.target.value})} placeholder="رقم قيد النقابة / الكارنيه" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.lCarnet}/></div><select value={lawyerForm.spec} onChange={e=>setLawyerForm({...lawyerForm,spec:e.target.value})} className="border rounded-xl p-3 bg-white"><option>أحوال شخصية</option><option>عقارات وإيجارات</option><option>شركات</option><option>جنائي</option></select><input value={lawyerForm.city} onChange={e=>setLawyerForm({...lawyerForm,city:e.target.value})} placeholder="المدينة" className="border rounded-xl p-3"/><input value={lawyerForm.exp} onChange={e=>setLawyerForm({...lawyerForm,exp:e.target.value})} placeholder="سنوات الخبرة - مثال: 10 سنوات" className="border rounded-xl p-3 sm:col-span-2"/></div><button disabled={busy==='lawyer'} className="w-full mt-4 bg-[#c9a227] py-3.5 rounded-xl font-extrabold disabled:opacity-50">{busy==='lawyer'?'جارٍ الحفظ…':'إرسال طلب التقديم كمحامي'}</button>{result&&<p className="mt-3 text-sm leading-6 bg-[#fbf8f0] rounded-xl p-3">{result}</p>}<p className="text-xs text-[#667085] mt-3 leading-6">بعد الإرسال، هنطلب منك صورة الكارنيه وصورة البطاقة في قناة التحقق، مش هنا.</p></form></div></section>}
      {page==='assistants'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="المساعدون / الطلاب" title="مساعد بحثي، بدور واضح وحدود واضحة" sub="المساعد لا يقدم استشارة، ولا يقول على نفسه محاميًا. دوره بحث وتنظيم وتجهيز فقط، تحت إشراف المحامي. المساعد بيشوف مهامه المعينة بس، وبيكلم المحامي فقط."/>
      <div className="grid lg:grid-cols-2 gap-6"><div className="bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8"><h3 className="text-3xl font-bold">خطوات التعيين</h3><ol className="mt-6 space-y-4">{['تقديم ببيانات التواصل وبطاقة الكلية','اختبار تلخيص','تدريب: 4 فيديوهات','3 مهام تجريبية بتقييم'].map((s,i)=><li key={s} className="flex gap-3"><span className="w-8 h-8 rounded-full bg-[#c9a227] text-[#07122e] grid place-items-center font-black shrink-0">{i+1}</span><span className="leading-7">{s}</span></li>)}</ol><div className="grid grid-cols-3 gap-2 mt-7 text-center">{[['مبتدئ','50–100 جنيه'],['محترف','150–250 جنيه'],['قائد فريق','حسب المهام']].map(([t,p])=><div key={t} className="glass-dark rounded-2xl p-3"><b className="text-[#f7e8a8]">{t}</b><div className="text-xs text-white/70 mt-1">{p} / مهمة</div></div>)}</div></div>
      <form onSubmit={e=>{e.preventDefault();submit('assistant_applications',{...assistant,createdLabel:'طلب مساعد'});}} className="glass rounded-[28px] p-6 sm:p-8"><h3 className="text-2xl font-bold">قدّم كمساعد</h3><p className="text-sm text-[#667085] mt-1">لا تُرسل أرقام بطاقات أو مستندات حساسة هنا. سيتم طلب إثبات الهوية عبر قناة التحقق بعد القبول المبدئي.</p><div className="grid sm:grid-cols-2 gap-3 mt-5"><div><input required value={assistant.name} onChange={e=>setAssistant({...assistant,name:onlyLetters(e.target.value)})} placeholder="الاسم الكامل - حروف فقط" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.aName}/></div><div><input required value={assistant.phone} onChange={e=>setAssistant({...assistant,phone:onlyDigits(e.target.value).slice(0,11)})} placeholder="رقم الموبايل - 11 رقم" inputMode="numeric" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.aPhone}/></div><input value={assistant.nationalId} onChange={e=>setAssistant({...assistant,nationalId:onlyDigits(e.target.value).slice(0,14)})} placeholder="الرقم القومي - 14 رقم (اختياري الآن)" inputMode="numeric" className="border rounded-xl p-3"/><input required value={assistant.university} onChange={e=>setAssistant({...assistant,university:e.target.value})} placeholder="الجامعة / الكلية" className="border rounded-xl p-3"/><select value={assistant.year} onChange={e=>setAssistant({...assistant,year:e.target.value})} className="border rounded-xl p-3 bg-white"><option>الفرقة الأولى</option><option>الفرقة الثانية</option><option>الفرقة الثالثة</option><option>الفرقة الرابعة</option><option>خريج</option></select></div><FieldError msg={formErrors.aNational}/><select value={assistant.skill} onChange={e=>setAssistant({...assistant,skill:e.target.value})} className="w-full border rounded-xl p-3 mt-3 bg-white"><option>تلخيص الأحكام</option><option>بحث تشريعي</option><option>تنظيم ملفات</option><option>صياغة مسودات</option></select><textarea value={assistant.note} onChange={e=>setAssistant({...assistant,note:e.target.value})} placeholder="اكتب ملخصًا قصيرًا عن مهاراتك (اختياري)" rows={3} className="w-full border rounded-xl p-3 mt-3"/><button disabled={busy==='assistant_applications'} className="w-full mt-4 bg-[#c9a227] py-3.5 rounded-xl font-extrabold disabled:opacity-50">{busy==='assistant_applications'?'جارٍ الحفظ…':'قدّم كمساعد'}</button>{result&&<p className="mt-3 text-sm leading-6 bg-[#fbf8f0] rounded-xl p-3">{result}</p>}</form></div>
      <div className="mt-6 bg-amber-50 border border-amber-200 rounded-3xl p-5 text-sm leading-7"><b>حدود الدور:</b> ممنوع على المساعد تقديم استشارة أو تمثيل نفسه كمحامٍ. أي تجاوز يخضع لسلم العقوبات في قسم الشكاوى.</div></section>}
      {page==='secretary'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="السكرتيرة الافتراضية" title="مكتبك منظم، دون انقطاع" sub="اشتراك شهري للمحامي، وخدمة تظهر أثرها من أول أسبوع. السكرتيرة بتشوف مواعيد وأرشيف المحامي المعين لها بس."/><div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">{[['ترتيب المواعيد','تقويم واضح وروابط جلسات داخل المنصة.',CalendarClock],['تذكير قبل الجلسة','تذكير قبل الجلسة بوقت كافٍ للطرفين.',Bell],['رد أولي','رد منظم على الاستفسارات الأولى وتحويلها للمحامي.',MessageSquareWarning],['تجهيز ملفات','قوائم مستندات ومتابعة النواقص قبل الموعد.',FileCheck2]].map(([t,d,Icon]:any)=><div key={t as string} className="glass rounded-3xl p-6"><Icon className="text-[#a37f12]"/><h3 className="text-xl font-bold mt-3">{t as string}</h3><p className="text-[#667085] leading-7 mt-2">{d as string}</p></div>)}</div>
      <div className="grid md:grid-cols-3 gap-5 mt-8">{[['أساسي','450 جنيه / شهر','20 موعدًا شهريًا'],['احترافي','850 جنيه / شهر','مواعيد غير محدودة + تقارير'],['مكتب','1,400 جنيه / شهر','فريق كامل + أولوية دعم']].map(([t,p,f])=><div key={t} className={`rounded-3xl p-6 border-2 ${secretaryPlan===t?'border-[#c9a227] bg-white shadow-xl':'bg-white/70 border-white'}`}><h3 className="text-2xl font-bold">{t}</h3><div className="text-3xl font-black mt-3">{p}</div><p className="text-[#667085] mt-2">{f}</p><button onClick={()=>setSecretaryPlan(t)} className={`w-full mt-5 py-3 rounded-xl font-bold ${secretaryPlan===t?'bg-[#c9a227]':'bg-[#07122e] text-white'}`}>{secretaryPlan===t?'الباقة المختارة':'اختر هذه الباقة'}</button></div>)}</div></section>}
      {page==='arbitration'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="التحكيم" title="حل أسرع، بإجراءات موثّقة" sub="شرح عام لقانون التحكيم المصري 27 لسنة 1994. تفاصيل النزاع يحددها المحكمون والأطراف، وليست المنصة مكتب محاماة."/><div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">{[['محكمون موثّقون','شهادات وخبرة موثّقة قبل الظهور في القائمة.',Award],['أتعاب واضحة','المبلغ محجوز في الضمان قبل بدء الإجراءات.',HandCoins],['جلسات فيديو','تُسجَّل فقط بموافقة الطرفين، وتُحفظ في ملف النزاع.',Eye],['لجنة نزاهة مستقلة','مراجعة مستقلة لأي تعارض مصالح أو شكوى إجرائية.',Scale]].map(([t,d,Icon]:any)=><div key={t as string} className="glass rounded-3xl p-6"><Icon className="text-[#a37f12]"/><h3 className="text-xl font-bold mt-3">{t as string}</h3><p className="text-[#667085] leading-7 mt-2">{d as string}</p></div>)}</div><div className="mt-8 bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start sm:items-center"><div><h3 className="text-3xl font-bold">اطلب محكمًا لنزاعك</h3><p className="text-white/70 mt-2 leading-7">حدد نوع النزاع وستظهر لك الخطوات والأتعاب قبل أي دفع.</p></div><button onClick={()=>{setBooking({...booking,service:'متابعة قضية كاملة'});setBookingOpen(true)}} className="sm:ms-auto bg-[#c9a227] text-[#07122e] px-7 py-3.5 rounded-full font-extrabold shrink-0">اطلب محكم</button></div></section>}
      {page==='translation'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="الترجمة القانونية" title="ترجمة دقيقة، بمراجعة ثانية" sub="مترجم أول + مراجع ثانٍ، ثم تسليم مختوم داخل الملف."/><div className="grid lg:grid-cols-[1fr_.8fr] gap-6"><div className="glass rounded-[28px] p-6 sm:p-8"><label className="font-bold">زوج اللغة</label><select value={translate.lang} onChange={e=>setTranslate({...translate,lang:e.target.value})} className="w-full border rounded-xl p-3 mt-2 bg-white"><option>إنجليزي ← عربي</option><option>عربي ← إنجليزي</option><option>فرنسي ← عربي</option><option>عربي ← فرنسي</option></select><label className="font-bold block mt-5">عدد الصفحات: {translate.pages}</label><input type="range" min="1" max="50" value={translate.pages} onChange={e=>setTranslate({...translate,pages:+e.target.value})} className="w-full mt-2"/><label className="flex gap-2 items-center mt-4"><input type="checkbox" checked={translate.urgent} onChange={e=>setTranslate({...translate,urgent:e.target.checked})} className="w-5 h-5"/> تسليم مستعجل (+250 جنيه)</label><div className="bg-[#fbf8f0] rounded-2xl p-4 mt-5 flex justify-between"><span>سعر فوري تقديري</span><b className="text-2xl">{translatePrice.toLocaleString('ar-EG')} جنيه</b></div><p className="text-xs text-[#667085] mt-3 leading-6">لا تُرفع ملفات عبر هذه المعاينة. بعد تأكيد الطلب، تُضاف المستندات داخل ملف الخدمة.</p></div><div className="bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8"><h3 className="text-3xl font-bold">لمكاتب الترجمة</h3><p className="leading-7 text-white/75 mt-3">سجّل مكتبك ككيان، وأدر فريقك من المنصة، وادفع اشتراك المكتب شهريًا. كل مترجم يخضع للمراجعة قبل قبول مهامه.</p><ul className="mt-5 space-y-3">{['إدارة فريق ومهام من لوحة واحدة','سعر الصفحة ظاهر قبل الطلب','مراجعة ثانية إلزامية'].map(x=><li key={x} className="flex gap-2"><CheckCircle2 className="text-[#e8c85a] shrink-0"/>{x}</li>)}</ul><button onClick={()=>go('pricing')} className="mt-6 bg-[#c9a227] text-[#07122e] px-6 py-3 rounded-full font-extrabold">عرض اشتراك المكاتب</button></div></div></section>}
      {page==='international'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="المحاماة الدولية" title="ملف واحد، ومحاميان يعملان معًا" sub="تعاون بين محامٍ مصري ومحامٍ في الدولة الأخرى، داخل نفس الملف وبأتعاب مقسمة بوضوح."/><div className="grid md:grid-cols-3 gap-5">{[['الإمارات','شركات وعقود','500+ ملف'],['السعودية','شركات وأحوال شخصية','420+ ملف'],['الكويت','عقود وعمل','310+ ملف'],['قطر','شركات وتحكيم','240+ ملف'],['الأردن','شركات وعقارات','190+ ملف'],['المغرب','شركات وأسرة','160+ ملف']].map(([c,s,n])=><div key={c} className="glass rounded-3xl p-6"><Globe2 className="text-[#a37f12]"/><h3 className="text-2xl font-bold mt-3">{c}</h3><p className="text-[#667085] mt-1">{s}</p><p className="mt-4 text-sm font-bold">{n}</p></div>)}</div><div className="mt-8 bg-white border border-[#e9dfbd] rounded-[28px] p-6"><h3 className="text-2xl font-bold">كيف يُقسَّم العمل؟</h3><div className="grid md:grid-cols-3 gap-4 mt-4">{['المحامي المصري: الوقائع والمستندات المحلية','المحامي الأجنبي: إجراءات الدولة الأخرى','تقسيم الأتعاب مكتوب قبل البدء'].map((x,i)=><div key={x} className="bg-[#fbf8f0] rounded-2xl p-4 flex gap-3"><b className="text-[#a37f12] text-xl">{i+1}</b><span className="leading-7">{x}</span></div>)}</div><button onClick={()=>{setBooking({...booking,service:'متابعة قضية كاملة'});setBookingOpen(true)}} className="mt-6 bg-[#07122e] text-white px-6 py-3 rounded-full font-bold">اطلب ملفًا دوليًا</button></div></section>}
      {page==='charity'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="القضايا الخيرية" title="ساعة من محامٍ، تفتح بابًا لشخص آخر" sub="صندوق خيري منظم. ميزان وسيط تقني وليست مكتب محاماة، والمحامي مسؤول عن الخدمة المقدمة."/><div className="grid lg:grid-cols-2 gap-6"><div className="glass rounded-[28px] p-6 sm:p-8"><h3 className="text-2xl font-bold">تبرع بـ 20 جنيهًا</h3><p className="text-[#667085] leading-7 mt-2">اختر عدد المساهمات، وسيظهر الإجمالي قبل أي خطوة دفع.</p><div className="flex gap-2 mt-5 flex-wrap">{[1,2,5,10].map(n=><button key={n} onClick={()=>setCharity(n)} className={`px-5 py-3 rounded-full border-2 font-bold ${charity===n?'border-[#c9a227] bg-[#fbf8f0]':'border-gray-200'}`}>{n} × 20 جنيه</button>)}</div><div className="bg-[#07122e] text-white rounded-2xl p-4 mt-5 flex justify-between"><span>إجمالي مساهمتك</span><b className="text-2xl">{(charity*20).toLocaleString('ar-EG')} جنيه</b></div><button onClick={()=>setResult('تم اختيار مبلغ التبرع. تابع خطوات الدفع الآمن داخل ملف التبرع بعد تأكيد بياناتك.')} className="w-full mt-4 bg-[#c9a227] py-3.5 rounded-xl font-extrabold">أكّد المساهمة</button>{result&&<p className="mt-3 text-sm bg-[#fbf8f0] p-3 rounded-xl leading-6">{result}</p>}</div><div className="bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8"><div className="flex gap-2 items-center text-[#e8c85a]"><HeartHandshake/><b>محامي الخير</b></div><h3 className="text-3xl font-bold mt-4">تبرع بساعة شهريًا</h3><p className="leading-8 text-white/75 mt-3">المحامي المتبرع بساعة شهريًا يحصل على شارة «محامي الخير»، وتظهر ملفاته أولًا في البحث.</p><ul className="mt-5 space-y-3">{['شروط الاستحقاق تُراجع شهريًا','الخدمة الخيرية موثّقة داخل الملف','لا يتحمل المستفيد أي رسوم'].map(x=><li key={x} className="flex gap-2"><CheckCircle2 className="text-[#e8c85a] shrink-0"/>{x}</li>)}</ul></div></div></section>}
      {page==='escrow'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="الدفع والضمان" title="فلوسك لا تتحرك إلا بموافقة أو بمراجعة" sub="القواعد التالية تظهر قبل الدفع، وتُحفظ مع كل طلب."/><div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">{[['1','العميل يدفع','يُحجز المبلغ في الضمان ولا يصل للمحامي فورًا.'],['2','المحامي يسلّم','تسليم داخل الملف مع كل المستندات والملخص.'],['3','48 ساعة مراجعة','راجع كل بند، وحدد الملاحظة برقم البند.'],['4','تحويل أو نزاع','موافقة أو سكوت = تحويل. «فيه مشكلة» = بقاء المبلغ محجوزًا.']].map(([n,t,d])=><div key={n} className="glass rounded-3xl p-6"><span className="w-10 h-10 rounded-full bg-[#07122e] text-[#e8c85a] grid place-items-center font-black">{n}</span><h3 className="text-xl font-bold mt-4">{t}</h3><p className="text-[#667085] leading-7 mt-2">{d}</p></div>)}</div>
      <div className="grid lg:grid-cols-2 gap-6 mt-8"><div className="glass rounded-[28px] p-6 sm:p-8"><h3 className="text-2xl font-bold">قواعد الاعتراض والمراجعة</h3><ul className="mt-5 space-y-4">{['الاعتراض يجب أن يحدد البند بالرقم، وليس «مش عاجبني».','أول تعديل مجاني خلال 48 ساعة.','الاستشارة الفورية تتحول بعد انعقادها، والاسترجاع فقط إذا لم يحضر المحامي.','التزام المحامي بذل عناية، وليس تحقيق نتيجة. لا يوجد ضمان لكسب قضية.','الإفراج على التسليم الموضوعي، مش على مزاج العميل.'].map(x=><li key={x} className="flex gap-2 leading-7"><CheckCircle2 className="text-[#a37f12] shrink-0 mt-1"/>{x}</li>)}</ul><div className="mt-5 bg-[#fbf8f0] rounded-2xl p-4 text-sm leading-7"><b>الضمان اليدوي الآن:</b> حول على رقم فودافون كاش / انستا باي المنفصل باسم المنصة، وابعت رقم العملية وسكرين شوت في نموذج الحجز. بعد 500 عميل ننتقل لـ Paymob.</div></div><div className="bg-[#07122e] text-white rounded-[28px] p-6 sm:p-8"><h3 className="text-2xl font-bold">إذا لم تُحل المشكلة</h3><p className="text-white/70 mt-2 leading-7">محامٍ مراجع مستقل يقرر، وقراره مسبب:</p><div className="space-y-3 mt-5">{[['شغل سليم','المبلغ للمحامي'],['شغل ناقص','تصليح أو خصم'],['شغل غلط تمامًا','استرجاع كامل']].map(([t,d])=><div key={t} className="glass-dark rounded-2xl p-4 flex justify-between"><b>{t}</b><span className="text-[#f7e8a8]">{d}</span></div>)}</div></div></div></section>}
      {page==='security'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="الأمان والخصوصية" title="ملفك له حدود واضحة" sub="المنصة تنظم الوصول داخل الحسابات، ولا تغني هذه الإجراءات عن مسؤولية كل طرف عن بياناته."/><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">{[['تواصل داخل المنصة','الأرقام مخفية في البداية، والتواصل عبر شات ومكالمات برقم وسيط.',Phone],['علامة مائية','اسم الطرفين يظهر كعلامة مائية على المستندات.',FileText],['بصمة الملف (Hash)','لكل ملف بصمة رقمية تثبت إنه متعدلش بعد التسليم.',FileCheck2],['سجل النشاط','سجل يوضح من فتح الملف ومتى، داخل الملف نفسه.',Eye],['صلاحيات محددة','كل حساب يرى ملفاته المرتبطة به فقط في واجهته.',Lock],['منع الحسابات المزدوجة','حساب واحد لكل رقم موبايل، مع تحقق بالموبايل وصورة بطاقة وسيلفي.',UserCheck]].map(([t,d,Icon]:any)=><div key={t as string} className="glass rounded-3xl p-6"><Icon className="text-[#a37f12]"/><h3 className="text-xl font-bold mt-3">{t as string}</h3><p className="text-[#667085] leading-7 mt-2">{d as string}</p></div>)}</div>
      <div className="mt-8 grid lg:grid-cols-3 gap-5"><div className="glass rounded-3xl p-6"><h3 className="font-bold text-xl">منع التسريب</h3><p className="text-[#667085] leading-7 mt-2">باقة متابعة القضية تُدفع على مراحل. توظيف دائم للمساعد برسوم تعيين مرة واحدة. الشات بيفلتر الأرقام والروابط تلقائيًا.</p></div><div className="glass rounded-3xl p-6"><h3 className="font-bold text-xl">التوكيل</h3><p className="text-[#667085] leading-7 mt-2">يتم التوكيل في الشهر العقاري. المنصة تجهز الصيغة فقط.</p></div><div className="bg-amber-50 border border-amber-200 rounded-3xl p-6"><h3 className="font-bold text-xl">تنبيه</h3><p className="leading-7 mt-2">لا تشارك بيانات الدخول أو مستندات حساسة خارج المنصة، ولا ترسل أي مستند عبر قنوات غير موثّقة. مفيش ضمان ضد السكرين شوت، لكن العلامة المائية والبصمة وسجل النشاط بيحموك ويثبتوا التسريب.</p></div></div></section>}
      {page==='complaints'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="الشكاوى" title="شكوى موثّقة، وخطوات بمواعيد" sub="تسجيل خلال 24 ساعة • رد الطرف الآخر خلال 48 ساعة • لجنة تحقيق • قرار مسبب."/><div className="grid lg:grid-cols-[.9fr_1.1fr] gap-6"><div><div className="grid grid-cols-2 gap-3">{[['تنبيه','مخالفة أولى'],['كتم 24 ساعة','منع النشر والتواصل'],['إيقاف أسبوع','تعليق كامل للخدمات'],['طرد نهائي','حظر رقم الموبايل']].map(([t,d])=><div key={t} className="glass rounded-2xl p-4"><b>{t}</b><p className="text-sm text-[#667085] mt-1">{d}</p></div>)}</div><div className="bg-red-50 border border-red-200 rounded-3xl p-5 mt-4"><h3 className="font-bold text-red-800">إفشاء سر الموكل</h3><p className="leading-7 text-sm mt-2">تجميد فوري للحساب والفلوس، حفظ السجلات، إبلاغ النقابة، وتعويض من صندوق الضمان وفق القرار المسبب.</p></div></div>
      <form onSubmit={e=>{e.preventDefault();submit('complaints',{...complaint});}} className="glass rounded-[28px] p-6 sm:p-8"><h3 className="text-2xl font-bold">قدّم شكوى</h3><div className="grid sm:grid-cols-2 gap-3 mt-5"><div><input required value={complaint.name} onChange={e=>setComplaint({...complaint,name:onlyLetters(e.target.value)})} placeholder="الاسم الكامل - حروف فقط" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.cName}/></div><div><input required value={complaint.phone} onChange={e=>setComplaint({...complaint,phone:onlyDigits(e.target.value).slice(0,11)})} placeholder="رقم الموبايل - 11 رقم" inputMode="numeric" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.cPhone}/></div></div><select value={complaint.type} onChange={e=>setComplaint({...complaint,type:e.target.value})} className="w-full border rounded-xl p-3 mt-3 bg-white"><option>شكوى من خدمة</option><option>شكوى من محامي</option><option>شكوى من مساعد</option><option>شكوى من محكم</option><option>شكوى من عميل</option></select><input required value={complaint.subject} onChange={e=>setComplaint({...complaint,subject:e.target.value})} placeholder="موضوع الشكوى" className="w-full border rounded-xl p-3 mt-3"/><textarea required value={complaint.details} onChange={e=>setComplaint({...complaint,details:e.target.value})} placeholder="اشرح ما حدث بالتفصيل، مع رقم الطلب إن وجد" rows={4} className="w-full border rounded-xl p-3 mt-3"/><button disabled={busy==='complaints'} className="w-full mt-4 bg-[#07122e] text-white py-3.5 rounded-xl font-bold disabled:opacity-50">{busy==='complaints'?'جارٍ الحفظ…':'إرسال الشكوى'}</button>{result&&<p className="mt-3 text-sm bg-[#fbf8f0] rounded-xl p-3 leading-6">{result}</p>}{savedCounts.complaints>0&&<p className="text-xs text-[#667085] mt-2">شكاوى مسجلة: {savedCounts.complaints}</p>}</form></div></section>}
      {page==='pricing'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="الأسعار" title="كل طرف يعرف ما يدفعه من البداية" sub="ميزان وسيط تقني وليست مكتب محاماة. رسوم المنصة من العميل، والمحامي ياخد أتعابه كاملة."/><div className="grid md:grid-cols-3 gap-5">{[['للعميل','رسوم خدمة الحجز','50 جنيهًا لكل حجز مكتمل','السعر الأساسي يظهر في صفحة الخدمة','الضمان مشمول في كل خدمة','أول 5 طلبات بدون رسوم منصة'],['للمحامي','اشتراك شهري','500 جنيه / شهر','ظهور في البحث بعد التوثيق','لوحة ملفات وتقارير','السكرتيرة اشتراك منفصل'],['للمساعد','سعر المهام','من 50 إلى 250 جنيهًا','حسب مستوى المساعد','الدفع بعد اعتماد المهمة','ترقية بعد التقييم والمهام']].map(([t,s,p,...rest]:any)=><div key={t} className="glass rounded-[28px] p-6"><span className="text-[#a37f12] font-bold">{t}</span><h3 className="text-2xl font-bold mt-2">{s}</h3><div className="text-3xl font-black my-4">{p}</div>{rest.map((x:string)=><p key={x} className="flex gap-2 text-sm leading-6 py-1"><CheckCircle2 size={18} className="text-[#a37f12] shrink-0"/>{x}</p>)}</div>)}</div><div className="mt-6 bg-[#07122e] text-white rounded-[28px] p-6"><h3 className="text-xl font-bold">مثال حي:</h3><p className="leading-8 mt-2 text-white/85">استشارة مكتوبة: أتعاب محامي 500 + رسوم منصة 50 = <b className="text-[#e8c85a]">550 إجمالي يدفعه العميل</b>. المحامي يستلم 500 كاملة. لو أول 5 طلبات: العميل يدفع 500 بس.</p></div><div className="mt-6 bg-[#07122e] text-white rounded-[28px] p-6 grid md:grid-cols-3 gap-4">{[['مكاتب الترجمة','اشتراك شهري: 900 جنيه','إدارة فريق كامل'],['التحكيم','أتعاب حسب النزاع','تُحدد قبل البدء'],['السكرتيرة','من 450 جنيهًا','حسب الباقة']].map(([t,p,d])=><div key={t}><b className="text-[#e8c85a]">{t}</b><p className="text-2xl font-bold mt-1">{p}</p><p className="text-white/70 text-sm mt-1">{d}</p></div>)}</div></section>}
      {page==='faq'&&<section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16"><SectionTitle kicker="الأسئلة والشروط" title="كل شيء واضح قبل أن تبدأ"/><div className="grid lg:grid-cols-[1fr_.9fr] gap-6"><div className="space-y-3">{FAQS.map((f,i)=><div key={f.q} className="glass rounded-2xl overflow-hidden"><button onClick={()=>setFaqOpen(faqOpen===i?null:i)} className="w-full flex justify-between items-center p-5 text-start font-bold">{f.q}<ChevronDown className={`shrink-0 transition ${faqOpen===i?'rotate-180':''}`}/></button>{faqOpen===i&&<p className="px-5 pb-5 text-[#667085] leading-8">{f.a}</p>}</div>)}</div><div className="space-y-5"><article className="bg-white border border-[#e9dfbd] rounded-[28px] p-6"><h3 className="text-2xl font-bold">الشروط والأحكام باختصار</h3><ul className="mt-4 space-y-3 text-[#667085] leading-7">{['ميزان وسيط تقني وليست مكتب محاماة.','المحامي وحده مسؤول عن الاستشارة والرأي القانوني.','الدفع يتم عبر الضمان وفق القواعد الموضحة قبل الدفع.','الاعتراض يجب أن يكون محددًا برقم البند.','المساعد لا يقدم استشارة ولا يمثل نفسه كمحامٍ.','مساعد الذكاء الاصطناعي معلومات عامة فقط، والمحامي لازم يراجع.'].map(x=><li key={x} className="flex gap-2"><CheckCircle2 className="text-[#a37f12] shrink-0 mt-1"/>{x}</li>)}</ul></article><article className="bg-[#07122e] text-white rounded-[28px] p-6"><h3 className="text-2xl font-bold">سياسة الخصوصية باختصار</h3><p className="text-white/75 leading-8 mt-3">تُستخدم بيانات الطلب لتشغيل الخدمة والتوثيق والدعم فقط. لا تُشارك ملفاتك مع أطراف غير مرتبطة بالخدمة، ويمكنك طلب مراجعة بيانات طلبك من خلال الشكاوى.</p><button onClick={()=>go('complaints')} className="mt-5 bg-[#c9a227] text-[#07122e] px-5 py-2.5 rounded-full font-bold">تواصل عبر الشكاوى</button></article></div></div></section>}
    </main>
    <footer className="bg-[#050d24] text-white mt-10"><div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-4 gap-8"><div><div className="flex gap-2 items-center"><span className="w-10 h-10 rounded-xl bg-[#c9a227] text-[#07122e] grid place-items-center"><Scale/></span><b className="text-2xl serif">ميزان — MIZAN</b></div><p className="text-white/70 leading-7 mt-4">منصة عربية تنظم الوصول للخدمات القانونية، بسعر واضح وضمان ومتابعة.</p><p className="text-[#e8c85a] font-bold mt-3">تحت إدارة مؤمن أبو الخير</p></div><div><h4 className="font-bold text-[#e8c85a]">المنصة</h4><div className="grid gap-2 mt-4 text-white/75">{PAGES.slice(0,6).map(p=><button key={p.id} onClick={()=>go(p.id)} className="text-start">{p.label}</button>)}</div></div><div><h4 className="font-bold text-[#e8c85a]">الخدمات</h4><div className="grid gap-2 mt-4 text-white/75">{PAGES.slice(6,11).map(p=><button key={p.id} onClick={()=>go(p.id)} className="text-start">{p.label}</button>)}</div></div><div><h4 className="font-bold text-[#e8c85a]">ابدأ الآن</h4><div className="grid gap-2 mt-4"><button onClick={()=>{setBookingOpen(true)}} className="bg-[#c9a227] text-[#07122e] py-3 rounded-xl font-bold">احجز استشارتك</button><button onClick={()=>go('complaints')} className="border border-white/25 py-3 rounded-xl font-bold">قدّم شكوى</button></div></div></div><div className="border-t border-white/10"><p className="max-w-7xl mx-auto px-4 sm:px-6 py-5 text-sm leading-7 text-white/70"><b className="text-white">تنويه قانوني:</b> ميزان وسيط تقني وليست مكتب محاماة. المحامي وحده مسؤول عن الاستشارة والرأي القانوني. التزام المحامي بذل عناية وليس تحقيق نتيجة. | تحت إدارة مؤمن أبو الخير</p></div></footer>

    <div className="fixed bottom-5 left-5 z-50 flex flex-col gap-2">
      <button onClick={()=>setChatOpen(!chatOpen)} className="bg-[#07122e] text-white px-4 py-3 rounded-full shadow-2xl flex gap-2 items-center font-bold text-sm"><MessageCircle size={18}/> شات الملف</button>
      <button onClick={()=>setAiOpen(!aiOpen)} className="bg-[#c9a227] text-[#07122e] px-4 py-3 rounded-full shadow-2xl flex gap-2 items-center font-extrabold text-sm"><Bot size={18}/> مساعد ميزان AI</button>
    </div>
    {chatOpen&&<div className="fixed bottom-24 left-5 z-50 w-[92vw] max-w-sm bg-white rounded-[24px] shadow-2xl overflow-hidden border"><div className="bg-[#07122e] text-white p-4 flex justify-between items-center"><b>شات داخل المنصة</b><button onClick={()=>setChatOpen(false)}><X size={18}/></button></div><div className="p-4 h-64 overflow-y-auto space-y-2">{chatMessages.map((m,i)=><div key={i} className={`rounded-2xl p-3 text-sm leading-6 ${m.from==='أنت'?'bg-[#fbf8f0]':'bg-gray-100'}`}><b className="block text-xs">{m.from}</b>{m.text}</div>)}</div><div className="p-3 flex gap-2 border-t"><input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendChat()} placeholder="اكتب هنا... ممنوع أرقام أو روابط" className="flex-1 border rounded-xl p-2.5 text-sm"/><button onClick={sendChat} className="bg-[#07122e] text-white p-2.5 rounded-xl"><Send size={18}/></button></div><p className="px-4 pb-3 text-[11px] text-[#667085]">العلامة المائية + بصمة الملف + سجل النشاط شغالين على كل ملف.</p></div>}
    {aiOpen&&<div className="fixed bottom-24 left-5 z-50 w-[92vw] max-w-sm bg-white rounded-[24px] shadow-2xl overflow-hidden border"><div className="bg-[#c9a227] text-[#07122e] p-4 flex justify-between items-center"><b className="flex gap-2"><Bot/> مساعد ميزان AI</b><button onClick={()=>setAiOpen(false)}><X size={18}/></button></div><div className="p-4 h-64 overflow-y-auto space-y-2">{aiMessages.map((m,i)=><div key={i} className={`rounded-2xl p-3 text-sm leading-6 ${m.from==='أنت'?'bg-[#fbf8f0]':'bg-amber-50'}`}><b className="block text-xs">{m.from}</b>{m.text}</div>)}</div><div className="p-3 flex gap-2 border-t"><input value={aiInput} onChange={e=>setAiInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&sendAi()} placeholder="اسأل عن معلومات عامة أو اطلب مسودة..." className="flex-1 border rounded-xl p-2.5 text-sm"/><button onClick={sendAi} className="bg-[#c9a227] p-2.5 rounded-xl"><Send size={18}/></button></div><p className="px-4 pb-3 text-[11px] text-red-600 font-bold">تنبيه: ده مش استشارة قانونية. المحامي لازم يراجع أي مسودة.</p></div>}

    {authOpen&&<div className="fixed inset-0 overflow-y-auto bg-black/60 backdrop-blur-sm z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-8 px-4"><div className="min-h-full flex items-center justify-center"><div className="bg-white w-full max-w-md rounded-[28px] overflow-hidden shadow-2xl"><div className="bg-[#07122e] text-white p-6 flex justify-between items-center"><div><h2 className="text-2xl font-bold">{authMode==='login' ? 'دخول' : 'حساب جديد'}</h2><p className="text-white/70 text-sm mt-1">{authMode==='login' ? 'ادخل بحسابك - الرئيس والإداري والعميل والمحامي والمساعد والسكرتيرة كلهم من هنا' : 'اختار انت مين، وكل واحد ليه فورم بتاعه'}</p></div><button onClick={()=>setAuthOpen(false)} className="p-2 rounded-full bg-white/10"><X/></button></div><div className="p-6 space-y-3"><div className="flex gap-2"><button onClick={()=>setAuthMode('login')} className={`flex-1 py-2.5 rounded-xl font-bold text-sm ${authMode==='login' ? 'bg-[#07122e] text-white' : 'bg-gray-100'}`}>دخول</button><button onClick={()=>setAuthMode('signup')} className={`flex-1 py-2.5 rounded-xl font-bold text-sm ${authMode==='signup' ? 'bg-[#c9a227] text-[#07122e]' : 'bg-gray-100'}`}>حساب جديد</button></div>{authMode==='signup'&&<div><p className="text-sm font-bold mb-2">سجّل كـ:</p><div className="grid grid-cols-2 gap-2">{[['client','عميل'],['lawyer','محامي'],['assistant','مساعد'],['secretary','سكرتيرة']].map(([v,label])=><button key={v} type="button" onClick={()=>setAuthForm({...authForm, signupRole:v})} className={`py-2.5 rounded-xl font-bold text-sm border-2 ${authForm.signupRole===v ? 'bg-[#07122e] text-white border-[#07122e]' : 'bg-white border-gray-200'}`}>{label}</button>)}</div><p className="text-xs text-[#667085] leading-5 mt-2">{authForm.signupRole==='client' ? 'حساب عميل، تدخل على طول.' : authForm.signupRole==='lawyer' ? 'حساب محامي، بيستنى موافقة الرئيس بعد مراجعة الكارنيه.' : authForm.signupRole==='assistant' ? 'حساب مساعد، بيستنى موافقة الرئيس.' : 'حساب سكرتيرة، بيستنى موافقة الرئيس.'}</p></div>}{authMode==='signup'&&<><input value={authForm.fullName} onChange={e=>setAuthForm({...authForm, fullName: onlyLetters(e.target.value)})} placeholder="الاسم الكامل - حروف فقط" className="border rounded-xl p-3 w-full"/><input value={authForm.phone} onChange={e=>setAuthForm({...authForm, phone: onlyDigits(e.target.value).slice(0,11)})} placeholder="رقم الموبايل - 11 رقم (مطلوب)" inputMode="numeric" className="border rounded-xl p-3 w-full"/><input type="date" value={authForm.birthDate} onChange={e=>setAuthForm({...authForm, birthDate:e.target.value})} placeholder="تاريخ الميلاد - لازم 18 سنة" className="border rounded-xl p-3 w-full"/><input value={authForm.nationalId} onChange={e=>setAuthForm({...authForm, nationalId: onlyDigits(e.target.value).slice(0,14)})} placeholder="الرقم القومي - 14 رقم (مطلوب لكل الأدوار)" inputMode="numeric" className="border rounded-xl p-3 w-full"/>{authForm.signupRole==='lawyer'&&<><input value={authForm.carnet} onChange={e=>setAuthForm({...authForm, carnet: e.target.value})} placeholder="رقم قيد النقابة / الكارنيه" className="border rounded-xl p-3 w-full"/><div className="grid grid-cols-2 gap-2"><select value={authForm.spec} onChange={e=>setAuthForm({...authForm, spec: e.target.value})} className="border rounded-xl p-3 w-full"><option>أحوال شخصية</option><option>مدني</option><option>جنائي</option><option>تجاري</option><option>إداري</option></select><select value={authForm.city} onChange={e=>setAuthForm({...authForm, city: e.target.value})} className="border rounded-xl p-3 w-full"><option>القاهرة</option><option>الجيزة</option><option>الإسكندرية</option><option>المنصورة</option><option>أسيوط</option></select></div><input value={authForm.exp} onChange={e=>setAuthForm({...authForm, exp: e.target.value})} placeholder="سنين الخبرة (اختياري)" className="border rounded-xl p-3 w-full"/></>}{authForm.signupRole==='assistant'&&<><input value={authForm.university} onChange={e=>setAuthForm({...authForm, university: e.target.value})} placeholder="الجامعة / الكلية" className="border rounded-xl p-3 w-full"/><select value={authForm.year} onChange={e=>setAuthForm({...authForm, year: e.target.value})} className="border rounded-xl p-3 w-full"><option>الفرقة الأولى</option><option>الفرقة الثانية</option><option>الفرقة الثالثة</option><option>الفرقة الرابعة</option><option>خريج</option></select><input value={authForm.skill} onChange={e=>setAuthForm({...authForm, skill: e.target.value})} placeholder="مهارتك - مثال: تلخيص الأحكام" className="border rounded-xl p-3 w-full"/></>}</>}<input value={authForm.email} onChange={e=>setAuthForm({...authForm, email: e.target.value})} placeholder="الإيميل" type="email" className="border rounded-xl p-3 w-full" dir="ltr"/><input value={authForm.password} onChange={e=>setAuthForm({...authForm, password: e.target.value})} placeholder="كلمة السر" type="password" className="border rounded-xl p-3 w-full" dir="ltr"/><button onClick={handleAuth} disabled={authBusy} className="w-full bg-[#c9a227] py-3.5 rounded-xl font-extrabold disabled:opacity-50">{authBusy ? 'جارٍ...' : authMode==='login' ? 'دخول' : 'إنشاء حساب'}</button>{authMsg&&<p className="bg-emerald-50 text-emerald-900 rounded-xl p-3 text-sm leading-6">{authMsg}</p>}<p className="text-xs text-[#667085] leading-5">الكل بيسجل من هنا: عميل ومحامي ومساعد وسكرتيرة. الرئيس بيعمل دخول بس بالإيميل اللي عملناه في Supabase.</p></div></div></div></div>}
    
    {/* Banner Notifications - لكل اللي في المنصة */}
    {page==='home' && <div className="mx-4 mt-3 bg-[#07122e] text-white rounded-2xl p-4 flex justify-between items-center"><div><p className="font-bold">اشعارات ميزان</p><p className="text-sm text-white/80">{notifList[0]?.text || 'مرحبا بيك'}</p></div><span className="bg-[#c9a227] text-[#07122e] px-3 py-1 rounded-full text-xs font-bold">جديد</span></div>}
    {/* لوحة الرئيس - دعوة وتحويل عميل لادمن وليستة الادمنز */}
    {role==='president' && page==='admin' && <div className="mx-4 mt-4 bg-white rounded-3xl p-5 border space-y-4"><h3 className="text-xl font-bold">ادارة الادمنز - الرئيس</h3><div className="grid md:grid-cols-2 gap-4"><div className="bg-gray-50 rounded-2xl p-4 space-y-2"><p className="font-bold">ابعت دعوة لادمن جديد</p><input value={inviteEmail} onChange={e=>setInviteEmail(e.target.value)} placeholder="ايميل الشخص" className="border rounded-xl p-3 w-full" dir="ltr"/><button onClick={handleInviteAdmin} className="w-full bg-[#07122e] text-white py-3 rounded-xl font-bold">ابعت دعوة</button>{inviteMsg&&<p className="text-sm bg-emerald-50 p-3 rounded-xl">{inviteMsg}</p>}</div><div className="bg-gray-50 rounded-2xl p-4 space-y-2"><p className="font-bold">حوّل عميل لادمن</p><p className="text-xs text-[#667085]">العميل لازم يكون سجل كعميل الاول</p><input value={promoteQuery} onChange={e=>setPromoteQuery(e.target.value)} placeholder="ايميل العميل" className="border rounded-xl p-3 w-full" dir="ltr"/><button onClick={handlePromoteToAdmin} className="w-full bg-[#c9a227] py-3 rounded-xl font-extrabold">حوّل لادمن</button>{promoteMsg&&<p className="text-sm bg-emerald-50 p-3 rounded-xl">{promoteMsg}</p>}</div></div><div><p className="font-bold mb-2">الادمنز اللي تحتك:</p>{adminList.length===0 ? <p className="text-sm text-[#667085]">لسه مفيش ادمنز. ابعت دعوة او حوّل عميل.</p> : adminList.map((a:any,i:number)=><div key={i} className="flex justify-between items-center bg-gray-50 rounded-xl p-3 mb-2"><span>{a.name} - {a.email}</span><button onClick={()=>handleDemoteAdmin(a.email)} className="text-red-600 text-sm font-bold">رجعه عميل</button></div>)}</div></div>}
    {/* المجتمع - 4 مجتمعات */}
    {page==='home' && <div className="mx-4 mt-4 bg-white rounded-3xl p-5 border"><h3 className="text-xl font-bold">مجتمع ميزان</h3><p className="text-sm text-[#667085]">محامين - عملاء - مساعدين - سكرتيرات</p><div className="flex gap-2 mt-3">{['lawyer','client','assistant','secretary'].map(g=><button key={g} onClick={()=>setCommunityGroup(g)} className={`px-3 py-2 rounded-full text-sm font-bold ${communityGroup===g ? 'bg-[#07122e] text-white' : 'bg-gray-100'}`}>{g==='lawyer'?'محامين':g==='client'?'عملاء':g==='assistant'?'مساعدين':'سكرتيرات'}</button>)}</div><div className="flex gap-2 mt-3"><input value={communityInput} onChange={e=>setCommunityInput(e.target.value)} placeholder="اكتب بوست..." className="border rounded-xl p-3 flex-1"/><button onClick={handleCommunityPost} className="bg-[#c9a227] px-4 rounded-xl font-bold">انشر</button></div><div className="mt-3 space-y-2">{communityPosts.filter((p:any)=>p.group===communityGroup).map((p:any)=><div key={p.id} className="bg-gray-50 rounded-xl p-3"><p className="font-bold text-sm">{p.author} - {p.time}</p><p className="text-sm">{p.text}</p></div>)}</div></div>}
    {/* الخصومات والكوبونات + صندوق القضايا المجانية + نقاط */}
    {page==='home' && <div className="mx-4 mt-4 grid md:grid-cols-3 gap-4"><div className="bg-white rounded-3xl p-5 border"><h3 className="font-bold">خصوماتك</h3>{couponList.map((c:any,i:number)=><div key={i} className="bg-amber-50 rounded-xl p-3 mt-2"><p className="font-bold">{c.code} - {c.desc}</p><p className="text-xs">ينتهي بعد {c.expiresIn} ساعة - لو مخلصش يطفي لوحده</p></div>)}<p className="text-xs text-[#667085] mt-2">نقاطك: {points} نقطة - كل حجز وتقييم بيديك نقاط تتحول لخصم</p><p className="text-xs">كود دعوة صاحبك: {referralCode} - لو صاحبك سجل وحجز انت وهو تاخدوا خصم</p></div><div className="bg-white rounded-3xl p-5 border"><h3 className="font-bold">صندوق القضايا المجانية</h3><p className="text-sm mt-2">الرصيد: {freeFund.balance} ج - اتصرف: {freeFund.spent} ج - قضايا: {freeFund.cases}</p><button onClick={()=>setFreeAvailable(!freeAvailable)} className={`mt-3 w-full py-3 rounded-xl font-bold ${freeAvailable ? 'bg-emerald-600 text-white' : 'bg-gray-100'}`}>{freeAvailable ? 'انت متاح لقضية مجانية الاسبوع ده' : 'انا متاح لقضية مجانية'}</button><p className="text-xs text-[#667085] mt-2">المحامي يقدر يحدد انه متاح لقضية مجانية في وقت معين</p></div><div className="bg-white rounded-3xl p-5 border"><h3 className="font-bold">طلباتي</h3>{myRequests.length===0 ? <p className="text-sm text-[#667085] mt-2">لسه مفيش طلبات. احجز استشارة وهتظهر هنا: اتقبل ولا لسه ومين محاميك.</p> : myRequests.map((r:any,i:number)=><div key={i} className="bg-gray-50 rounded-xl p-3 mt-2 text-sm">{r.text}</div>)}<p className="text-xs text-[#667085] mt-2">الطلبات اللي من غير محامي بتروح لحوض انتظار عند الرئيس وهو يختار محامي متاح</p></div></div>}

{presidentOtpOpen&&<div className="fixed inset-0 overflow-y-auto bg-black/60 z-50 pt-4 pb-8 px-4"><div className="min-h-full flex items-center justify-center"><div className="bg-white w-full max-w-md rounded-[28px] overflow-hidden shadow-2xl"><div className="bg-[#07122e] text-white p-6"><h2 className="text-2xl font-bold">تاكيد الرئيس</h2><p className="text-white/70 text-sm mt-1">كود اضافي كل مرة عشان نأمن حسابك</p></div><div className="p-6 space-y-3"><p className="text-sm leading-6">بعتنا كود على ايميل الرئيس. افتح ايميلك واكتب الكود هنا.</p><input value={presidentOtp} onChange={e=>setPresidentOtp(onlyDigits(e.target.value).slice(0,6))} placeholder="الكود - 6 ارقام" inputMode="numeric" className="border rounded-xl p-3 w-full text-center text-xl tracking-widest" dir="ltr"/><button onClick={handlePresidentOtp} disabled={authBusy} className="w-full bg-[#c9a227] py-3.5 rounded-xl font-extrabold disabled:opacity-50">{authBusy ? 'جار التاكيد...' : 'تاكيد ودخول'}</button>{presidentOtpMsg&&<p className="bg-amber-50 text-amber-900 rounded-xl p-3 text-sm leading-6">{presidentOtpMsg}</p>}<button onClick={()=>{setPresidentOtpOpen(false); handleLogout();}} className="w-full text-sm text-[#667085]">الغاء والخروج</button></div></div></div></div>}
    {bookingOpen&&<div className="fixed inset-0 overflow-y-auto bg-black/60 backdrop-blur-sm z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-8 px-4" role="dialog" aria-modal="true" aria-label="نافذة الحجز"><div className="min-h-full flex items-center justify-center"><div className="bg-white w-full max-w-2xl rounded-[28px] overflow-hidden shadow-2xl"><div className="bg-[#07122e] text-white p-6 flex gap-3 items-center"><div><h2 className="text-3xl font-bold">احجز استشارتك</h2><p className="text-white/70 mt-1">{selectedLawyer?`مع ${selectedLawyer.name}`:'اختر الخدمة وسيظهر السعر والضمان'}</p></div><button onClick={()=>setBookingOpen(false)} className="ms-auto p-2 rounded-full bg-white/10" aria-label="إغلاق"><X/></button></div>
    <form onSubmit={e=>{e.preventDefault();submit('bookings',{...booking,lawyer:selectedLawyer?.name||'غير محدد',price:bookingPrice,platformFee,lawyerFee:baseBookingPrice});}} className="p-6 grid sm:grid-cols-2 gap-3"><div><input required value={booking.name} onChange={e=>setBooking({...booking,name:onlyLetters(e.target.value)})} placeholder="الاسم الكامل - حروف فقط" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.name}/></div><div><input required value={booking.phone} onChange={e=>setBooking({...booking,phone:onlyDigits(e.target.value).slice(0,11)})} placeholder="رقم الموبايل - 11 رقم" inputMode="numeric" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.phone}/></div><div><input value={booking.nationalId} onChange={e=>setBooking({...booking,nationalId:onlyDigits(e.target.value).slice(0,14)})} placeholder="الرقم القومي - 14 رقم" inputMode="numeric" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.nationalId}/></div><div><input required value={booking.txId} onChange={e=>
    <div className="grid grid-cols-2 gap-2"><input type="date" value={booking.sessionDate} onChange={e=>setBooking({...booking, sessionDate:e.target.value})} className="border rounded-xl p-3 w-full"/><input type="time" value={booking.sessionTime} onChange={e=>setBooking({...booking, sessionTime:e.target.value})} className="border rounded-xl p-3 w-full"/></div>
    <label className="block bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm cursor-pointer">ارفع سكرين شوت التحويل - الكاميرا هتفتح من الموبايل {booking.paymentShot ? ' - تم: ' + booking.paymentShot : ''}<input type="file" accept="image/*" capture="environment" className="hidden" onChange={e=>{const f=e.target.files?.[0]; if(f) setBooking({...booking, paymentShot:f.name});}}/></label>
    <div className="bg-emerald-50 rounded-xl p-3 text-sm"><p>السعر من المحامي اللي اخترته: {booking.lawyerFee} ج + رسوم المنصة {booking.firstFive ? '0 ج - اول 5 طلبات مجاني' : '50 ج'} = {booking.lawyerFee + (booking.firstFive ? 0 : 50)} ج</p><label className="flex items-center gap-2 mt-2"><input type="checkbox" checked={booking.firstFive} onChange={e=>setBooking({...booking, firstFive:e.target.checked})}/> ده من اول 5 طلبات - مجاني من رسوم المنصة</label><p className="text-xs text-[#667085] mt-1">الحجز بيبقى بانتظار تاكيد الدفع. الرئيس / الاداري بيراجع سكرين التحويل ورقم العملية ويأكده او يرفضه. الاسم والموبايل والرقم القومي مقفولين وجايين من حسابك.</p></div>
    setBooking({...booking,txId:e.target.value})} placeholder="رقم عملية فودافون كاش / انستا باي" className="border rounded-xl p-3 w-full"/><FieldError msg={formErrors.txId}/></div><select value={booking.spec} onChange={e=>setBooking({...booking,spec:e.target.value})} className="border rounded-xl p-3 bg-white"><option>أحوال شخصية</option><option>عقارات وإيجارات</option><option>شركات</option><option>جنائي</option></select><select value={booking.service} onChange={e=>setBooking({...booking,service:e.target.value})} className="border rounded-xl p-3 bg-white">{serviceOptions.map(s=><option key={s}>{s}</option>)}</select><textarea value={booking.details} onChange={e=>setBooking({...booking,details:e.target.value})} placeholder="اكتب موضوعك باختصار (اختياري)" rows={3} className="sm:col-span-2 border rounded-xl p-3"/><label className="sm:col-span-2 flex gap-2 items-center text-sm bg-amber-50 border border-amber-200 rounded-xl p-3"><input type="checkbox" checked={booking.firstFive} onChange={e=>setBooking({...booking,firstFive:e.target.checked})} className="w-5 h-5"/> ده من أول 5 طلبات؟ (بدون رسوم منصة)</label><div className="sm:col-span-2 bg-[#fbf8f0] rounded-2xl p-4 space-y-2"><div className="flex justify-between text-sm"><span>أتعاب المحامي</span><b>{baseBookingPrice.toLocaleString('ar-EG')} جنيه</b></div><div className="flex justify-between text-sm"><span>رسوم المنصة (من العميل)</span><b>{platformFee.toLocaleString('ar-EG')} جنيه</b></div><div className="flex justify-between border-t pt-2"><span>الإجمالي اللي هتدفعه</span><b className="text-2xl">{bookingPrice.toLocaleString('ar-EG')} جنيه</b></div><div className="text-sm"><b>الضمان:</b> يُحجز المبلغ حتى اعتماد التسليم + 48 ساعة مراجعة</div><div className="text-xs text-[#667085]">حول على رقم فودافون كاش / انستا باي المنفصل، وابعت رقم العملية هنا. المحامي ياخد أتعابه كاملة.</div></div><button disabled={busy==='bookings'} className="sm:col-span-2 bg-[#c9a227] py-3.5 rounded-xl font-extrabold disabled:opacity-50">{busy==='bookings'?'جارٍ الحفظ…':'تأكيد طلب الحجز'}</button>{result&&<p className="sm:col-span-2 bg-emerald-50 text-emerald-900 rounded-xl p-3 text-sm leading-6">{result}</p>}</form></div></div></div>}
    {apiNote&&<div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:start-4 z-40 max-w-md bg-[#07122e] text-white rounded-2xl p-4 shadow-2xl text-sm leading-6"><b className="text-[#e8c85a]">ملاحظة المعاينة:</b> {apiNote}<button onClick={()=>setApiNote('')} className="float-left font-bold">إغلاق</button></div>}
  </Shell>
}
function UnlockIcon(props:any){return <Lock {...props}/>}

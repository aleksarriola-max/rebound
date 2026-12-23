// Seeded DEMO data. Every number here is illustrative, not a clinical reference.
const DEMO_BASE=new Date(2026,11,2);
/* Day 0. The demo people keep a fixed date; a person with their own plan gets their real one ('2027-03-04'). */
export let BASE=DEMO_BASE;
export const isoOf=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dateFrom=iso=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(iso||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
export const setBase=iso=>{BASE=dateFrom(iso)||DEMO_BASE};
export const startFor=(day,now=new Date())=>isoOf(new Date(now.getFullYear(),now.getMonth(),now.getDate()-day));
/* Whole calendar days since day 0; counted at noon so a clock change never moves the day. */
export const daySince=(iso,now=new Date())=>{const s=dateFrom(iso);if(!s)return null;s.setHours(12);const n=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12);return Math.round((n-s)/864e5)};
export const TODAY_MAX=14;
export const fmt=d=>{const x=new Date(BASE);x.setDate(x.getDate()+d);return x.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
export const DEEP=f=>['IV','V','VI'].includes(f);
export const PHASES=[
  {k:'Protect',from:0,to:2,c:'var(--protect)'},
  {k:'Repair',from:3,to:13,c:'var(--repair)'},
  {k:'Transition',from:14,to:27,c:'var(--trans)'},
  {k:'Maintain',from:28,to:999,c:'var(--maint)'}];
export const phaseOf=d=>PHASES.find(p=>d>=p.from&&d<=p.to);
/* Product catalogue. f = first allowed day per persona [maya, jordan, samuel]; s = who decided (c clinician, r rule). */
export const SHELF_T=[
 {id:'cl',name:'Hydrating Facial Cleanser',brand:'CeraVe',cls:'Gentle cleanser',slot:['AM','PM'],step:1,f:[0,0,0],s:['r','r','r'],r:'No exfoliating or active ingredients.'},
 {id:'ha',name:'Minéral 89 Hyaluronic Acid Booster',brand:'Vichy',cls:'Hyaluronic booster',slot:['AM'],step:2,f:[3,3,3],s:['r','r','r'],r:'Water-binding only, added after the first days.'},
 {id:'nia',name:'Metacell Renewal B3',brand:'SkinCeuticals',cls:'Niacinamide (vitamin B3)',slot:['AM','PM'],step:3,f:[7,5,10],s:['r','r','r'],r:'Held back while the barrier is most open.'},
 {id:'vc',name:'C E Ferulic',brand:'SkinCeuticals',cls:'Vitamin C (L-ascorbic acid)',slot:['AM'],step:4,f:[14,10,21],s:['r','r','r'],r:'Low-pH ingredient: patch test first, never layered with benzoyl peroxide.'},
 {id:'pcg',name:'Phyto Corrective Gel',brand:'SkinCeuticals',cls:'Soothing gel serum',slot:['AM','PM'],step:2,f:[0,0,0],s:['b','b','b'],r:'Listed by SkinCeuticals as physician-tested for post-procedure use, including microneedling, chemical peels and laser.'},
 {id:'mo',name:'Moisturizing Cream',brand:'CeraVe',cls:'Ceramide moisturizer',slot:['AM','PM'],step:5,f:[0,0,0],s:['r','r','r'],r:'Barrier support with no actives.'},
 {id:'cica',name:'Cicaplast Baume B5+',brand:'La Roche-Posay',cls:'Barrier balm',slot:['PM'],step:6,f:[0,0,0],s:['r','r','r'],r:'Your Repair-phase night layer.'},
 {id:'spf',name:'Anthelios UVMune 400 Invisible Fluid SPF 50',brand:'La Roche-Posay',cls:'Sunscreen',slot:['AM'],step:7,f:[0,0,0],s:['c','c','c'],r:'SPF 50 every morning, reapply every 2 hours outdoors.'},
 {id:'aha',name:'Glycolic 10 Renew Overnight',brand:'SkinCeuticals',cls:'AHA (glycolic)',slot:['PM'],step:8,f:[21,21,28],s:['c','c','c'],r:'Acids lift the top skin layer.'},
 {id:'ret',name:'Effaclar Adapalene Gel 0.1%',brand:'La Roche-Posay',cls:'Retinoid',slot:['PM'],step:9,f:[21,14,28],s:['c','c','c'],r:'Retinoids can irritate a rebuilding barrier.'},
 {id:'bha',name:'SA Smoothing Cleanser (salicylic acid)',brand:'CeraVe',cls:'BHA (salicylic)',slot:['PM'],step:10,f:[21,21,28],s:['c','c','c'],r:'Exfoliating acid.'},
 {id:'bpo',name:'Effaclar Duo (benzoyl peroxide 5.5%)',brand:'La Roche-Posay',cls:'Benzoyl peroxide',slot:['PM'],step:11,f:[21,21,28],s:['c','c','c'],r:'Drying active.'},
 {id:'scr',name:'Micro-Exfoliating Scrub',brand:'SkinCeuticals',cls:'Physical exfoliant',slot:['PM'],step:12,f:[28,28,35],s:['r','r','r'],r:'Physical scrubs wait on a recovering surface.'},
 {id:'clay',name:'Clarifying Clay Masque',brand:'SkinCeuticals',cls:'Clay mask',slot:['PM'],step:13,f:[28,28,35],s:['r','r','r'],r:'Drying masks wait.'},
 {id:'aze',name:'Effaclar A.Z. Gel-Cream',brand:'La Roche-Posay',cls:'Azelaic acid (with salicylic acid)',slot:['PM'],step:14,f:[null,null,null],s:['n','n','n'],ask:true,r:'It pairs azelaic acid with salicylic acid. Your clinician did not mention it and no rule covers it, so the question goes to your clinic.'}
];
export const INTER=[
 {ids:['vc','bpo'],text:'Vitamin C and benzoyl peroxide should not share a routine. Keep them in different parts of the day once both are back.'},
 {ids:['aha','bha','ret'],text:'AHA, BHA and a retinoid are three exfoliating actives. Restart one at a time, at least 3 nights apart.'},
 {ids:['ret','bpo'],text:'Retinoid and benzoyl peroxide on the same night stack irritation. Alternate nights when they return.'}
];
export const WI_T=[
 {id:'ret',label:'Restart retinoid',sub:'Effaclar Adapalene Gel, nightly',pih:1,why:'Retinoids can irritate a barrier that is still rebuilding, and clinics ask people to wait because pigmentation after irritation is what they most want to avoid'},
 {id:'aha',label:'Restart glycolic',sub:'Glycolic 10 Renew Overnight',pih:1,why:'Acids lift the top skin layer while the surface is still repairing, the situation where pigmentation tends to linger'},
 {id:'gym',label:'Gym session',sub:'sweaty, 45 min',base:0.35,tau:1.5,why:'Heat and sweat can flush skin for a few hours'},
 {id:'sauna',label:'Sauna or hot yoga',sub:'heat on the face',pih:1,why:'Sustained heat re-flushes skin, so it stays out until things have settled'},
 {id:'mk',label:'Makeup',sub:'mineral, clean brushes',base:0.15,tau:1,why:'Mineral makeup applied with clean tools adds little load once the first days have passed'},
 {id:'beach',label:'Beach day',sub:'4 hours outdoors',pih:1,uv:1,why:'Prolonged direct sun is the biggest pigmentation trigger on healing skin'},
 {id:'vc',label:'Vitamin C serum',sub:'C E Ferulic, AM',base:0.2,tau:1.2,why:'A low-pH ingredient, so a one-side patch test comes first'},
 {id:'aze',label:'Azelaic acid',sub:'Effaclar A.Z. Gel-Cream',ask:1,why:''}
];
export const SW_UV={maya:[4,5,6,7,5,6,8,7,6,7,5,7,8,7,7],jordan:[5,6,7,6,5,7,8,6,7,8,6,5,7,8,8],samuel:[6,7,7,8,6,7,8,8,7,6,7,8,8,7,8]};
export const PIDX={maya:0,jordan:1,samuel:2};

/* Personas (seeded, 15 check-in values each: day 0 to day 14) */
export const PERS={
 maya:{id:'maya',name:'Maya',age:24,gender:'woman',fitz:'V',proc:'Microneedling',goal:'acne marks',event:{day:42,label:'Graduation photos'},
  E:{red:d=>d<=0?5.6:0.5+6.8*Math.exp(-(d-1)/3.8),com:d=>0.4+5.2*Math.exp(-d/4.6)},
  seed:{red:[5.8,7.2,6.4,5.2,5.7,4.4,3.5,3.0,2.6,2.2,1.8,1.5,1.3,1.1,0.95],com:[5.0,5.9,5.3,4.5,4.0,3.5,3.1,2.5,2.2,1.8,1.5,1.2,1.0,0.9,0.8]},
  wi:{ret:[21,'c'],aha:[21,'c'],gym:[7,'c'],sauna:[21,'r'],mk:[7,'c'],beach:[28,'r'],vc:[14,'r']},
  clinic:['No retinoids, AHA/BHA or benzoyl peroxide until day 21 (review).','SPF 50 every morning; reapply every 2 hours outdoors.','No heavy sweat sessions before day 7. No scrubs or picking.','Contact the clinic the same day for worsening pain, spreading swelling, oozing or fever.']},
 jordan:{id:'jordan',name:'Jordan',age:34,gender:'non-binary',fitz:'II',proc:'Fractional laser',goal:'texture and tone',event:{day:35,label:'Wedding'},
  E:{red:d=>d<=0?6.0:0.5+6.9*Math.exp(-(d-1)/4.2),com:d=>0.4+5.6*Math.exp(-d/4.2)},
  seed:{red:[5.6,7.0,5.9,4.6,3.7,3.0,2.4,1.9,1.5,1.2,1.0,0.85,0.75,0.7,0.65],com:[4.8,5.6,4.7,3.8,3.2,2.6,2.1,1.7,1.4,1.1,0.9,0.8,0.7,0.6,0.55]},
  wi:{ret:[14,'c'],aha:[21,'c'],gym:[5,'c'],sauna:[14,'c'],mk:[5,'c'],beach:[28,'r'],vc:[10,'r']},
  clinic:['No retinoids until day 14. No acids or benzoyl peroxide until day 21.','SPF 50 every morning; reapply every 2 hours outdoors.','Mineral makeup and light exercise from day 5. No sauna or steam before day 14.','Contact the clinic the same day for worsening pain, spreading swelling, oozing or fever.']},
 samuel:{id:'samuel',name:'Samuel',age:61,gender:'man',fitz:'VI',proc:'Chemical peel',goal:'dark marks and uneven tone',event:{day:30,label:"Daughter's wedding"},
  E:{red:d=>d<=0?5.2:0.6+6.2*Math.exp(-(d-1)/5.0),com:d=>0.5+5.8*Math.exp(-d/5.2)},
  seed:{red:[5.0,6.1,6.6,6.0,5.4,4.9,4.3,3.9,3.5,3.2,2.9,2.6,2.3,2.1,1.9],com:[4.6,5.8,6.3,5.9,5.2,4.6,4.0,3.5,3.1,2.7,2.4,2.1,1.9,1.7,1.5]},
  wi:{ret:[28,'c'],aha:[28,'c'],gym:[7,'c'],sauna:[21,'c'],mk:[7,'r'],beach:[35,'r'],vc:[21,'r']},
  clinic:['No retinoids, acids or benzoyl peroxide until day 28. Let peeling skin lift on its own.','SPF 50 every morning; reapply every 2 hours outdoors. A hat outdoors.','No heavy sweat before day 7. No sauna or steam before day 21. No scrubs or picking.','Contact the clinic the same day for worsening pain, spreading swelling, oozing, blisters or fever.']}
};

export const PATIENTS=[
 {n:'R.T.',proc:'Fractional laser',day:4,fz:'IV',lvl:3,why:'Trend reversed on day 4 · self-screen: pain getting worse',sum:'Day 4. Self-rated warmth 6.4, up from 5.5 yesterday, above the usual band. Ticked: pain that is getting worse. Routine followed. Asked to call today.'},
 {n:'J.L.',proc:'Chemical peel',day:6,fz:'III',lvl:2,why:'Missed 2 check-ins',sum:'Day 6. Last check-in on day 3: settling as expected. No check-in for 2 days. Nothing reported. A friendly nudge is suggested.'},
 {n:'A.P.',proc:'Injectable',day:2,fz:'II',lvl:1,why:'Question about exercise',sum:'Day 2. Asked when exercise is fine. Clinician instruction says day 3. No concerns reported.'},
 {n:'S.O.',proc:'Fractional laser',day:9,fz:'VI',lvl:0,why:'Within the usual band',sum:'Day 9. Warmth and tone 2.4, expected 1.9, inside the usual band. All check-ins done.'},
 {n:'D.H.',proc:'Microneedling',day:12,fz:'III',lvl:0,why:'Within the usual band',sum:'Day 12. Redness 1.2, expected 0.9, inside the usual band. All check-ins done.'}
];
export const LEARN=[
 ['The first 3 days','Protect','Skin is most open now. Many people notice warmth, tightness and tiny flaking. Keep the routine short: gentle cleanser, balm, SPF. Cool water is kinder than hot.'],
 ['Reapplying SPF the right way','All','SPF 50 every morning, and again every 2 hours when you are outside. A tinted mineral option can help you see where you have covered. Hats and shade add to it.'],
 ['Pigmentation after a procedure','Repair','Skin that gets irritated or sunburnt while healing can darken for weeks. This matters most on deeper skin tones, which is why your plan holds acids and retinoids back until your clinician says go.'],
 ['Normal, or call the clinic?','All','Many people notice tightness, warmth, flaking and a rough texture. Contact your clinic if pain gets worse, swelling spreads, skin oozes or blisters, or you have a fever. Call emergency services if you feel very unwell.'],
 ['Makeup after a procedure','Repair','Wait for the date in your instructions. Then choose mineral makeup, wash brushes and sponges first, and remove it fully at night before your routine.'],
 ['Exercise and heat','Repair','Sweat and heat can flush healing skin. Your plan sets a first day for light exercise and a later one for sauna or hot yoga. Rinse with cool water after.'],
 ['Why we pause actives','Repair','Retinoids, acids and benzoyl peroxide work by changing the skin surface. While that surface is rebuilding, they can slow the process. Each pause has a date from your clinician or a rule.'],
 ['Restarting one active at a time','Transition','Bring one product back, use it a night in three, and wait several days before adding another. If skin stings or looks more flushed, stop and tell your clinic.'],
 ['Sleep and healing','All','Many people notice skin looks calmer after good sleep. A clean pillowcase and sleeping on your back for the first nights can help.'],
 ['Flying and travel','All','Cabin air is dry and UV is stronger at altitude. Moisturise before and during a flight, put SPF on at the window seat, and pack your clinic number.'],
 ['Picking and scrubbing','Protect','Flaking and small crusts can look tempting. Leave them. Picking can leave marks that take months to fade. A balm keeps them soft until they lift.'],
 ['Planning around an event','Transition','Work backwards from the date. Keep any new product at least 2 weeks before the event, and ask your clinic about the last safe day for another session.'],
 ['Reading your own curve','All','Your curve is your daily ratings. The grey band is the usual range for skin like yours in this demo. Inside the band is normal variation; a change of direction is a reason to tell your clinic, not a conclusion.'],
 ['Gentle cleansing','Protect','Lukewarm water, fingertips only, pat dry with a clean towel. No brushes, cloths or hot showers on the area in the first days.'],
 ['Hydration layers','Repair','A simple order works: gentle cleanser, a hydrating serum if your clinic allows it, then a barrier balm such as Cicaplast. Fewer products means fewer surprises.'],
 ['Patch testing','Transition','Before bringing a product back, try a small amount on one side of the jaw for two evenings. If you feel itching or burning, stop and note it in your check-in.'],
 ['Sun habits that last','Maintain','Daily SPF 50, a hat on bright days and reapplying every 2 hours outdoors keep results even, especially on deeper skin tones where marks can darken.'],
 ['Building back your routine','Maintain','Bring back one active per week, at the lowest strength, a few nights a week. Your Twin keeps tracking direction while you rebuild.'],
 ['When to book a follow-up','Maintain','Your clinic sets the follow-up date. Share your REBOUND summary before the visit so the conversation starts from your own data.'],
 ['Planning another session','Maintain','Ask your clinic how long to wait before the next session and what to pause before it. REBOUND can start a new passport for it.']
];
export const COUNTER=[['aha','SkinCeuticals Glycolic 10 Renew Overnight'],['ret','La Roche-Posay Retinol B3 Serum'],['bpo','La Roche-Posay Effaclar Duo'],['vc','SkinCeuticals C E Ferulic'],['clay','SkinCeuticals Clarifying Clay Masque'],['aze','La Roche-Posay Effaclar A.Z. Gel-Cream'],['cica','La Roche-Posay Cicaplast Baume B5+'],['spf','La Roche-Posay Anthelios UVMune 400 SPF 50']];
export const FZ=[['I','#F6DCCB','Always burns'],['II','#F0CBB0','Burns easily'],['III','#DDAA84','Sometimes burns'],['IV','#B97F55','Rarely burns'],['V','#86512F','Very rarely burns'],['VI','#4A2C1B','Almost never burns']];
export const PROCS=['Fractional laser','Chemical peel','Microneedling','Injectable'];
export const SENS=['Fragrance','Retinoid irritation','Sun sensitivity','Adhesives','None that I know'];
export const SAMPLE="It itches a little, I slept badly, and I got sun yesterday on the walk to work.";
export const OSAMPLE="No retinoids until day 28. No acids or benzoyl peroxide until day 21. SPF 50 every morning.";

/* Catalogue for "Check before you buy". k = the shelf rule class it follows. Demo list, L'Oréal Dermatological Beauty brands. */
export const CATALOG=[
 ['Toleriane Hydrating Gentle Cleanser','La Roche-Posay','cl'],['Hydrating Facial Cleanser','CeraVe','cl'],
 ['SA Smoothing Cleanser (salicylic acid)','CeraVe','bha'],['Effaclar Medicated Gel Cleanser (salicylic acid)','La Roche-Posay','bha'],
 ['Hydrating B5 Gel','SkinCeuticals','ha'],['Minéral 89 Probiotic Fractions','Vichy','ha'],
 ['Toleriane Double Repair Moisturizer','La Roche-Posay','mo'],['Moisturizing Cream','CeraVe','mo'],['Healing Ointment','CeraVe','cica'],['Cicaplast Baume B5+','La Roche-Posay','cica'],
 ['Pure Vitamin C10 Serum','La Roche-Posay','vc'],['Skin Renewing Vitamin C Serum','CeraVe','vc'],['C E Ferulic','SkinCeuticals','vc'],
 ['Resurfacing Retinol Serum','CeraVe','ret'],['Retinol 0.3','SkinCeuticals','ret'],['LiftActiv Retinol Specialist Serum','Vichy','ret'],['Retinol B3 Serum','La Roche-Posay','ret'],
 ['Glycolic 10 Renew Overnight','SkinCeuticals','aha'],['AlphaRet Overnight Cream','Skinbetter Science','ret'],['Effaclar Adapalene Gel 0.1%','La Roche-Posay','ret'],['Phyto Corrective Gel','SkinCeuticals','cica'],['Effaclar Duo (benzoyl peroxide 5.5%)','La Roche-Posay','bpo'],['Acne Foaming Cream Cleanser (benzoyl peroxide 4%)','CeraVe','bpo'],
 ['Anthelios UVMune 400 Invisible Fluid SPF 50','La Roche-Posay','spf'],['Hydrating Mineral Sunscreen SPF 30','CeraVe','spf'],['Capital Soleil UV-Age Daily SPF 50','Vichy','spf'],['Physical Fusion UV Defense SPF 50','SkinCeuticals','spf']
];

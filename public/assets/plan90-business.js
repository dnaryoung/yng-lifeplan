/* Business Life Plan: topics, weekly moves and the money math for the 90-day plan. Needs plan90.js first.
   Like plan90.js, it runs in the browser and sends nothing anywhere. */
(function(){
'use strict';
const {SETS,money}=window.Plan90,q4=n=>Math.ceil(n/4).toLocaleString('en-US');

const KINDS=[
 ['debt','Paying off business debt',/\b(debts?|debt-free|pay(ing)? .{0,30}\b(off|down)|credit cards?)\b/i],
 ['funding','Getting funded',/\b(grants?|investors?|funding|funded|raise capital|line of credit|sba|loans?)\b/i],
 ['pricing','Raising prices',/\b(raise|raising|increase|double|change|fix)\b.{0,25}\b(prices?|pricing|rates?|fees?)\b|\bcharge (more|\$)/i],
 ['hire','Hiring or handing off',/\b(hire|hiring|assistant|employees?|team|staff|delegate|hand(ing)? off|contractors?|manager)\b/i],
 ['time','Getting your time back',/\b(hours|vacation|time off|days? off|burn ?out|work less|weekends?|sabbatical|rest|balance)\b/i],
 ['money','Profit, pay and taxes',/\b(profit|profitable|tax(es)?|reserves?|pay (myself|ourselves)|owner'?s? pay|salary|bookkeeping|quickbooks|cash flow|expenses|budget|save|savings?)\b/i],
 ['launch','Launching something new',/\b(launch|start|create|release|introduce|build|open)\b.{0,30}\b(offers?|products?|courses?|services?|collection|line|app|program|membership|podcast|drop|workshops?|events?|book)\b/i],
 ['space','A location or space',/\b(open|lease|rent|move into|find|buy|get)\b.{0,25}\b(location|store|storefront|shop|studio|office|space|building|warehouse|salon|restaurant|truck)\b/i],
 ['keep','Repeat business and referrals',/\b(retention|retain|repeat|referrals?|reviews?|testimonials?|customer service|returning)\b/i],
 ['revenue','Growing revenue',/\b(revenue|sales|six figures|seven figures|income|gross)\b|\b(make|earn|hit|reach|bring in)\b.{0,12}\$/i],
 ['clients','Winning clients',/\b(clients?|customers?|contracts?|leads?|accounts?|bookings?|retainers?|orders)\b/i],
 ['marketing','Getting known',/\b(marketing|instagram|social media|followers|audience|e-?mail list|newsletter|website|brand|branding|content|subscribers|seo|ads|youtube|tiktok|post|posting)\b/i],
 ['systems','Systems and operations',/\b(systems?|process(es)?|automate|automation|sops?|crm|software|organi[sz]ed?|operations|workflows?|onboarding|inventory)\b/i],
 ['habit','A habit to keep up',/$^/],
 ['general','Something else',/$^/]];

const T={
 revenue:{q:['channel','offers'],
  d:x=>x.amt?`You know your real monthly number and are closing the gap to ${money(x.amt/12)} a month, with offers going out every week.`:'You know your real monthly number, which offer drives it, and offers go out every week.',
  w:x=>['Write down what came in over each of the last three months, and which offer it came from.',x.amt?`Put that next to ${money(x.amt/12)}, the monthly number behind this goal. Name the gap.`:'Set a monthly number and name the gap between it and last month.','Pick the one offer most likely to close the gap. Lead with it for 90 days.','List 20 people who could buy it: past clients, warm leads, people who asked before.',
   'Reach out to the first ten with a personal message and a clear offer.','Follow up with everyone who has not answered. Ask for a yes or a no.','Offer past clients a next step they have not bought yet.','Look at every no. Fix the one reason that keeps coming up.',
   'Compare the last 30 days with week 1. Double what brought money in.','Reach out to the last ten names, and ask each for one introduction.','Make one bigger ask: a package, a retainer or a prepaid deal.','Stop selling the offer that takes the most work for the least money.','Add up the quarter. Set the next monthly number and the offer that gets you there.']},
 clients:{q:['client','channel','problem'],
  d:x=>x.cnt?`${q4(x.cnt)} of your ${x.cnt.toLocaleString('en-US')} ${x.unit}, and a list of who you are talking to next.`:'New clients signed, and a steady list of who you are talking to next.',
  w:()=>['Describe your best client in one sentence. Write down where the last three came from.','List 30 people or companies who fit that sentence.','Write one short message that names their problem and what you do about it.','Send it to ten of them, one at a time, by name.',
   'Follow up with those ten. Book calls with anyone interested.','Write a one-page offer you can send within an hour of a call.','Send it to ten more people.','Ask three happy clients who else they know with the same problem.',
   'Look at your numbers: messages, calls, offers, yeses. Fix the weakest step.','Reach out to the last ten names.','Go where your clients already are: one event, group or partner.','Follow up on every open offer and ask for a decision.','Count the new clients and where they came from. Build next quarter’s list from that.']},
 launch:{q:['offers','problem','client'],
  d:x=>x.cnt?`It is live, and you have ${q4(x.cnt)} of your ${x.cnt.toLocaleString('en-US')} ${x.unit}.`:'It is live, people have paid for it, and you know what to fix.',
  w:()=>['Write one sentence: who it is for, what it does and what it costs.','Talk to five people who would buy it. Ask what they have tried already.','Choose the smallest version worth paying for.','Set the price, the cost to deliver and a launch date.',
   'Build the first version.','Offer it to three people at a first-buyer price and ask for honest feedback.','Fix the top three things they told you.','Set up the page, the payment and the delivery. Buy it yourself to test it.',
   'Tell 20 people personally that it is coming, with the date.','Collect two or three short quotes from your first buyers.','Launch. Post it, email it and message people directly.','Follow up with everyone who asked and did not buy.','Write down what sold, what it cost and what changes in the next version.']},
 pricing:{q:['raise','offers'],
  d:()=>'The new price is public, new clients are paying it, and current clients know when theirs changes.',
  w:x=>['List every offer with its price, the hours it takes and what it costs you to deliver.','Work out what you really make per hour on each one.',x.get('raise')?`Set the new number and the date it starts for: ${x.get('raise')}.`:'Pick the price that changes first. Set the new number and the date it starts.','Write down three results clients get, so the price has something behind it.',
   'Practice saying the new price out loud, then stop talking.','Quote the new price to every new client from here on.','Update your website, proposals and invoices.','Write a short, kind note to current clients with their date. Give them notice.',
   'Send it. Answer questions without discounting.','Add one thing clients value that costs you little.','Retire the offer that pays you least per hour.','Look at who said yes and no at the new price. Adjust the offer before the number.','Compare what you made per hour with week 1. Pick the next price to change.']},
 marketing:{q:['channel','known'],
  d:x=>x.cnt?`${q4(x.cnt)} of your ${x.cnt.toLocaleString('en-US')} ${x.unit}, and one channel you show up on every week.`:'You show up on one channel every week, and you can name the leads it brought in.',
  w:()=>['Write down where your last five clients found you.','Pick one channel to be good at for 90 days. Pause the others.','List ten questions your best client asks. Those are your first ten posts or emails.','Make two weeks of content in one sitting.',
   'Show one real client result, with permission.','Put one clear next step on your page: book, buy or join the list.','Email your list, or start one with the people you already know.','Ask one partner with the same clients to trade an introduction or a feature.',
   'Look at what brought leads, not likes. Make more of that.','Turn your best piece into three new versions.','Make a direct offer on your channel this week.','Reach out to the people who engage most.','Count the leads and sales the channel brought. Keep it, fix it or change it.']},
 hire:{q:['handoff','owners'],
  d:()=>'One real piece of work is off your plate, done by someone else, to a standard you wrote down.',
  w:x=>['Track your time for five days. Mark what only you can do.',x.get('handoff')?`Start with this one: ${x.get('handoff')}. Write down how it gets done, step by step.`:'Pick the first task to hand off. Write down how it gets done, step by step.','Work out what you can pay each month and how many hours that buys.','Write a one-page role: what they own, what good looks like, hours and pay. Check whether it is a contractor or employee role.',
   'Ask five people you trust who they would recommend, and post the role.','Talk to at least three people.','Give your top one or two a small paid test task.','Choose one. Agree on the start date, the pay and the first 30 days in writing.',
   'Walk them through the steps once. Let them do it while you watch.','Hand it over fully. Check the result, not the method.','Meet for 20 minutes a week: what is done, what is stuck, what is next.','Hand off a second task.','Look at your time again. Decide what to do with the hours you got back.']},
 systems:{q:['handoff','decide'],
  d:()=>'The three things you do most often are written down, and someone else could run them for a week.',
  w:()=>['List everything that happens from first contact to final payment.','Circle the step that loses the most time or money.','Write that step as a checklist, exactly as it should happen.','Use the checklist on the next three jobs and fix what is missing.',
   'Turn the messages you send most into templates.','Put every client, date and payment in one place.','Automate one thing: booking, invoices or reminders.','Write the checklist for bringing on a new client.',
   'Look for the next leak. Write that checklist.','Have someone else follow a checklist without your help.','Cancel the tools you pay for and do not use.','Put the checklists in one folder everyone can find.','Take one full day away. Whatever breaks is next quarter’s first fix.']},
 money:{q:['money_rules','pay','reserve'],
  d:()=>'You pay yourself on a set day, taxes and profit move out first, and you review the numbers every month.',
  w:x=>['Pull the last three months: what came in, what went out, what was left.','Separate business and personal money if they still share an account.','Open accounts for taxes and profit. Even a small first transfer counts.','Set two days a month when you move money and pay bills.',
   x.get('pay')?`Pay yourself on a set day. Your number: ${x.get('pay')}.`:'Set your own pay and the day it lands.','Go through every subscription and expense. Cut three.','Send every open invoice. Follow up on anything late.','Ask your accountant whether your tax set-aside is right.',
   'Hold your monthly money review. Write down one decision.','Change payment terms so money arrives sooner: deposits, autopay or shorter due dates.','Move the first amount into your reserve.','Look at profit by offer. Name your best and your worst.','Close the quarter: income, costs, profit, owner pay. Set next quarter’s numbers.']},
 debt:{q:['money_rules'],
  d:x=>x.amt?`${money(x.amt/4)} paid down, a quarter of the way there, with payments set to run on their own.`:'Every balance written down, one of them gone or close, and no new debt for everyday costs.',
  w:x=>['List every business debt: balance, rate, minimum and due date.','Write down what each debt paid for and whether it still earns money.',x.amt?`Pick the first one to attack and set an automatic extra payment. ${money(x.amt/52)} a week keeps you on pace.`:'Pick the first one to attack and set an automatic extra payment.','Call one lender and ask for a lower rate or better terms.',
   'Cut two business expenses and send that money to the first balance.','Follow up on every unpaid invoice. Put part of it on the balance.','Ask for deposits up front so new work pays for itself.','Write down the new balances next to the old ones.',
   'Raise the extra payment if the month allows it.','Sell equipment or stock you do not use.','Set a rule for what the card may be used for.','Start a small reserve so a slow month does not go on the card.','Add up what you paid down. Set next quarter’s number.']},
 funding:{q:['known','income'],
  d:()=>'Your numbers and documents are in order, and strong applications or conversations are out in the world.',
  w:()=>['Write down how much you need, what it buys and how it pays for itself.','Gather bank statements, tax returns and a profit and loss statement.','List ten options: grants, lenders, local programs, investors.','Check the rules for each and cut the list to the best four.',
   'Write a one-page summary: problem, client, results, money, request.','Ask someone in finance to poke holes in it.','Send the first application or book the first meeting.','Send the second one.',
   'Follow up and ask what would make the answer a yes.','Improve the summary with what you heard.','Send the last two.','Compare any offers: total cost, control you give up, timing.','Decide: take it, keep applying or grow without it. Write down why.']},
 keep:{q:['working','client'],
  d:x=>x.cnt?`${q4(x.cnt)} of your ${x.cnt.toLocaleString('en-US')} ${x.unit}, and asking is now part of how you finish a job.`:'Past clients are coming back, and asking for referrals is part of how you finish a job.',
  w:()=>['List every client from the last 12 months. Mark who bought twice.','Call three of them. Ask what worked and what almost made them leave.','Fix the thing you heard most.','Ask five happy clients for a review while it is fresh.',
   'Write a short check-in message for 30 days after every job.','Reach out to ten past clients with a useful next step.','Make referring easy: one sentence they can forward.','Thank everyone who has ever sent you someone.',
   'Create a repeat option: a plan, a package or a yearly visit.','Offer it to your best ten clients.','Ask for five more reviews and put the best ones where buyers look.','Do something for your top three clients that they will remember.','Count repeat sales, reviews and referrals. Make the ask a permanent step.']},
 space:{q:['known','owners'],
  d:()=>'You know the numbers behind the space, you have seen real options, and you have a clear yes, no or not yet.',
  w:()=>['Write down why you need the space and what it has to earn each month.','List every cost: rent, deposit, build-out, insurance, utilities, staff.','Set the most you can pay without touching payroll or taxes.','Pick two areas and visit them at the hours you would be open.',
   'See at least three spaces.','Test the idea small: a pop-up, a shared space or a short rental.','Ask two owners nearby what surprised them.','Check permits, zoning and licenses with the city.',
   'Get two quotes for the work the space needs.','Have a lawyer read the lease before you sign anything.','Negotiate rent, free months or build-out help.','Plan how you will tell customers, and set an opening date.','Decide: sign, wait or walk away. Write the next 90 days from that.']},
 time:{q:['off','hours'],
  d:x=>x.get('off')?`The business really closes when you said it does: ${x.get('off')}.`:'Set closing hours you keep, and one full day a week that belongs to you.',
  w:x=>['Track your hours for one week. All of them.',x.get('hours')?`Compare that with the week you want: ${x.get('hours')}. Name the gap.`:'Write down the hours you want to work. Name the gap.','List what you did that nobody needed.','Set closing hours and tell your clients.',
   'Block one full day off a week and keep it.','Group calls and meetings into two days.','Turn off work alerts after closing.','Say no to one job that does not fit.',
   'Hand off or drop the task you dread most.','Take a full weekend off with someone else covering.','Put your next real vacation on the calendar and tell clients.','Protect two mornings a week for your most important work.','Track one more week. Compare it with week 1 and keep what gave you time back.']},
 habit:window.Plan90.T.habit};

const AREA={Offer:['launch','pricing'],Clients:['clients','keep'],Money:['money','revenue','debt','funding'],Marketing:['marketing'],Operations:['systems','space'],Team:['hire'],Systems:['systems'],Joy:['time']};
const KEEP={
 Offer:['Ask three clients what they would pay more for.','Rewrite your main offer in one sentence.','Drop the offer you like least.'],
 Clients:['Call three past clients.','Ask two clients for a referral.','Say no to one client who does not fit.'],
 Money:['Send every open invoice and follow up on late ones.','Cut two expenses.','Hold one full money review.'],
 Marketing:['Update your main page so the next step is clear.','Share one client result a week.','Ask one partner for an introduction.'],
 Operations:['Write down the steps of your most common job.','Fix the step that breaks most.','Have someone else run it once.'],
 Team:['Write down who owns what.','Hand off one small task.','Meet for 20 minutes a week with whoever helps you.'],
 Systems:['Put clients, dates and payments in one place.','Turn your most-sent message into a template.','Automate one reminder or invoice.'],
 Joy:['Write down the work you love most. Do more of it this month.','Take one full day off.','Do one project just because it excites you.']};

/* ---- the money page ---- */
const one=t=>{const m=[...String(t).matchAll(/(\$\s?)?(\d[\d,]*(?:\.\d+)?)\s?(k|thousand|million|m)?\b/gi)];if(m.length!==1)return 0;let v=parseFloat(m[0][2].replace(/,/g,''));const u=(m[0][3]||'').toLowerCase();if(u==='k'||u==='thousand')v*=1000;if(u==='m'||u==='million')v*=1e6;return v>=(m[0][1]||u?1:100)?v:0};
const monthly=/(\/|\ba |\bper |\beach |\bevery )\s?(mo|month)\b|\bmonthly\b/i,weekly=/(\/|\ba |\bper |\beach |\bevery )\s?(wk|week)\b|\bweekly\b/i,yearly=/(\/|\ba |\bper |\beach |\bevery )\s?(yr|year)\b|\b(yearly|annual(ly)?)\b/i;
const pct=t=>{const n=String(t||'').match(/\d+/g);return n?+n[n.length-1]:0};
function extra(getV,has){
 const s=k=>has(getV(k))?String(getV(k)).trim():'',inc=s('income'),pay=s('pay');
 let M=one(inc);M=M&&(monthly.test(inc)?M:weekly.test(inc)?M*52/12:M/12);
 let W=one(pay);W=W&&(yearly.test(pay)?W/12:weekly.test(pay)?W*52/12:W);
 const tax=pct(s('tax')),profit=pct(s('profit'));
 const offers=s('offers').split('\n').map(l=>l.trim()).filter(Boolean).slice(0,5).map(l=>{const m=l.match(/\$\s?\d[\d,]*(?:\.\d+)?\s?(k\b)?/gi)||[],price=m.length===1?one(m[0]):0;return{l,price,rec:monthly.test(l),n:M&&price?Math.ceil(M/price-1e-9):0}});
 const left=M?M-M*(tax+profit)/100-W:0;
 return{month:M,year:M*12,week:M*12/52,pay:W,tax,profit,left,offers,split:!!(M&&(tax||profit||W)),s};
}
const fact=x=>x.month?`Your revenue goal comes to ${money(x.month)} a month, or about ${money(x.week)} a week.`:'';
const over=x=>x.split&&x.left<0?`At this size, your pay, taxes and profit add up to ${money(-x.left)} a month more than comes in. Raise the target, lower the pay or change the shares before you start.`:'';

function pages(p,k){
 const {doc,P,RGB,np,band,lines,fill,lab,X,IW,B,hw,x2,INK,clean,nice}=k,e=p.extra,s=e.s;
 np();band('The numbers','What has to come in, where it goes and how you keep score.',p.S.name(s));
 let y=106;const bw=(IW-12)/3;
 [['A year',e.year],['A month',e.month],['A week',e.week]].forEach((b,i)=>{const x=X+i*(bw+6);fill(i===1?RGB.mus:RGB.sh2,x,y,bw,62);lab(b[0],x+14,y+16,i===1?RGB.blk:RGB.red);P.A(doc,26,i===1?RGB.blk:RGB.cob);doc.text(b[1]?money(b[1]):'$ ____________',x+14,y+48)});y+=68;
 const h=132;fill(RGB.sh2,X,y,hw,h);fill(RGB.cob,X,y,4,h);P.A(doc,14,RGB.blk);doc.text('WHERE EACH MONTH GOES',X+14,y+22);
 const rows=[['Taxes'+(e.tax?', '+e.tax+'%':''),e.tax&&e.month?e.month*e.tax/100:0],['Profit'+(e.profit?', '+e.profit+'%':''),e.profit&&e.month?e.month*e.profit/100:0],['Owner pay',e.pay]];
 rows.forEach((r,i)=>{const yy=y+41+i*15;P.H(doc,9,'normal',INK);doc.text(r[0],X+14,yy);P.H(doc,9.5,'bold',RGB.cob);doc.text(r[1]?money(r[1]):'$ __________',X+hw-14,yy,{align:'right'})});
 doc.setDrawColor(...RGB.rule);doc.setLineWidth(.8);doc.line(X+14,y+77,X+hw-14,y+77);
 P.H(doc,9,'bold',RGB.blk);doc.text('Left to run the business',X+14,y+90);doc.setTextColor(...(e.left<0?RGB.red:RGB.cob));doc.text(e.split?(e.left<0?'-'+money(-e.left):money(e.left)):'$ __________',X+hw-14,y+90,{align:'right'});
 P.H(doc,7.8,'normal',e.left<0?RGB.red:INK);doc.text(lines(over(e)||'Based on the shares you chose, taken from everything that comes in. Check your tax number with your accountant.',hw-28,3),X+14,y+105);
 fill(RGB.sh2,x2,y,hw,h);fill(RGB.mus,x2,y,4,h);P.A(doc,14,RGB.blk);doc.text('WHAT THAT LOOKS LIKE IN SALES',x2+14,y+22);
 const of=e.offers.filter(o=>o.n);let yy=y+41;
 if(of.length){of.slice(0,4).forEach(o=>{P.H(doc,9,'normal',INK);doc.text(lines(o.l,hw-128,1),x2+14,yy);P.H(doc,9,'bold',RGB.cob);doc.text(o.n.toLocaleString('en-US')+(o.rec?' at a time':' a month'),x2+hw-14,yy,{align:'right'});yy+=16});P.H(doc,7.8,'normal',INK);doc.text(lines('How many of each would reach the monthly number alone. A mix means fewer of each.',hw-28,2),x2+14,y+110)}
 else{P.H(doc,9,'normal',INK);doc.text(lines('List each offer with its price, one per line, and set a revenue number. This box then shows how many you need to sell each month.',hw-28,5),x2+14,yy)}
 y+=h+6;
 /* scorecard */
 fill(RGB.blk,X,y,IW,24);P.A(doc,13,RGB.mus);doc.text('THE 13-WEEK SCORECARD',X+12,y+17);P.H(doc,7.8,'normal',RGB.sh);doc.text('Fill it in on '+(p.checkin||s('weekly')||'your check-in day')+'. It takes five minutes.',X+IW-12,y+15.5,{align:'right'});y+=27;
 const cols=[['WEEK',104],['MONEY IN'+(e.week?'  (AIM '+money(e.week)+')':''),124],['CONVERSATIONS',84],['OFFERS SENT',84],['YESES',72],['DAILY ACTION',92]];
 let x=X;P.H(doc,6.6,'bold',RGB.red);cols.forEach(c=>{doc.text(c[0],x+6,y+9);x+=c[1]});y+=14;
 const rh=Math.min(27,(B-y)/13);
 p.weeks.forEach(w=>{x=X;cols.forEach((c,i)=>{fill(i?[255,255,255]:RGB.cob,x,y,c[1]-2,rh-2);if(!i){P.A(doc,11,RGB.mus);doc.text('WEEK '+w.n,x+6,y+rh/2+3);P.H(doc,7,'normal',RGB.sh);doc.text(clean(w.from.toLocaleDateString(undefined,{month:'short',day:'numeric'})),x+c[1]-8,y+rh/2+2.5,{align:'right'})}else if(i===5){P.H(doc,8,'normal',RGB.mid);doc.text('/ 7',x+c[1]-10,y+rh/2+2.5,{align:'right'})}x+=c[1]});y+=rh});

 /* how it runs: only what they answered */
 const notes=[['Your best client',s('client')],['The problem you solve',s('problem')],['Who owns what',s('owners')],['First thing to hand off',s('handoff')],['How decisions get made',s('decide')],['Work you say no to',s('nos')],['Money rules',s('money_rules')],['Where new clients come from',s('channel')],['Weekly meeting',s('weekly')&&'Every '+s('weekly')],['Monthly money review',s('monthly')],['Quarterly planning',s('quarterly')],['When you are closed',s('off')],['Hours a week you work',s('hours')],['Reserve to build',s('reserve')]].filter(n=>n[1]);
 if(!notes.length)return;
 const page=()=>{np();band('How it runs','The rules you set, on one page. Read it before you say yes to anything new.',p.S.name(s));y=106};page();
 for(let i=0;i<notes.length;i+=2){const pair=notes.slice(i,i+2),w=pair.length===2?hw:IW;P.H(doc,9.2);const ls=pair.map(n=>n[1].split('\n').filter(l=>l.trim()).flatMap(l=>lines(l,w-28)).slice(0,9)),hh=Math.max(...ls.map(l=>l.length))*11.5+34;if(y+hh>B)page();
  pair.forEach((n,j)=>{const xx=X+j*(hw+6);fill(RGB.sh2,xx,y,w,hh);fill([RGB.cob,RGB.mus,RGB.pink,RGB.red][(i/2)%4],xx,y,4,hh);lab(n[0],xx+14,y+17);P.H(doc,9.2,'normal',INK);doc.text(ls[j],xx+14,y+32,{lineHeightFactor:1.25})});y+=hh+6}
 if(B-y>90){fill([255,255,255],X,y,IW,B-y);lab('What we decided this quarter',X+14,y+16);doc.setDrawColor(...RGB.rule);doc.setLineWidth(.6);for(let l=y+38;l<B-8;l+=20)doc.line(X+14,l,X+IW-14,l)}
}

SETS.business={KINDS,T,G:window.Plan90.G,AREA,KEEP,NOHABIT:['debt','revenue','clients','pricing','money','funding','space','launch','hire'],MONEY:['debt','revenue'],
 cost:'leaking',fallback:['known','working'],becoming:'What the business is becoming',nowords:'A BUSINESS THAT KEEPS ITS PLAN',
 checkin:['How many days did the daily action happen?','What came in, and what went out?','Which moves got done, and which did not?','What is the one thing holding the business up?'],
 miss:'If a client emergency eats the week, do not double up. Keep the daily action, pick the one move closest to money, and start again on your check-in day.',
 name:s=>{const n=s('name_biz').split('\n')[0];return n.length>34?'':n},
 extra,pages,
 html:(p,{esc})=>p.extra.month?`<p class="rv"><b>${esc(fact(p.extra))}</b> ${esc(over(p.extra)||'The PDF shows where it goes and how many sales that takes.')}</p>`:'',
 text:p=>[fact(p.extra),over(p.extra)].filter(Boolean).map(l=>l+'\n').join('')+(p.extra.month?'\n':'')};
})();

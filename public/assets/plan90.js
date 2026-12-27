/* Life Plan: turns the answers in the workbook into a week-by-week 90-day plan.
   Runs entirely in the browser. Nothing typed into the workbook is sent anywhere by this file. */
(function(){
'use strict';

/* ---- what kind of goal is it? First match wins, so order matters. The reader can change it on the page. ---- */
const KINDS=[
 ['debt','Paying off debt',/\b(debts?|debt-free|pay(ing)? (it |them |my |our |the )?.{0,30}\b(off|down)|paid off|credit cards?|student loans?|car (loan|note)|loans?)\b/i],
 ['create','Making something',/\b(write|writing|finish|publish|record|release|film|shoot|complete)\b.{0,30}\b(books?|novel|albums?|ep|songs?|mixtape|film|movie|screenplay|script|memoir|devotional|poems?|poetry)\b|\b(manuscript|screenplay)\b/i],
 ['launch','Starting or growing a business',/\b(launch|start|starting|open|build|grow|run|scale)\b.{0,30}\b(business|shop|store|company|brand|podcast|agency|studio|practice|ministry|nonprofit|channel|side hustle|food truck|salon|restaurant)\b/i],
 ['save','Saving money',/\b(savings?|emergency fund|invest(ing)?|retirement|roth|401k|down payment|nest egg)\b|\b(save|saving)\b(?!.{0,12}\b(marriage|relationship|time)\b)/i],
 ['house','Buying a home',/\b(buy|buying|purchase|own|close on|build)\b.{0,25}\b(house|home|condo|land|property|townhouse)\b|homeowner|mortgage/i],
 ['job','A new job or role',/\b(jobs?|promotion|promoted|career|hired|new position|new role|resume)\b/i],
 ['income','Earning more',/\b(revenue|clients?|customers?|sales|income|six figures|salary|profit|bring home|get a raise|a raise|raise (my|our) (rates?|prices?))\b|\b(earn|make)\b.{0,10}\$/i],
 ['faith','Faith',/\b(faith|pray|praying|prayer|god|church|bible|scripture|devotions?|spiritual(ly)?|worship|jesus|christ)\b/i],
 ['travel','A trip',/\b(travel|trips?|vacation|visit|passport|cruise|honeymoon|abroad)\b/i],
 ['marriage','Marriage or partner',/\b(marriage|married|marry|spouse|wife|husband|date nights?|dating|relationship|engaged|wedding)\b/i],
 ['family','Family',/\b(kids?|children|child|sons?|daughters?|family|mom|dad|mother|father|parents?|baby|brothers?|sisters?|grand(mother|father|parents|kids))\b/i],
 ['fitness','Moving and getting stronger',/\b(marathon|5k|10k|triathlon|run|running|gym|work ?outs?|exercise|lift|strength|stronger|walk|walking|get fit|in shape|train|training|pull-?ups?|push-?ups?)\b/i],
 ['food','Food and health',/\b(weight|pounds|lbs?|eat|eating|diet|sugar|blood pressure|a1c|cholesterol|cook|cooking|healthy|healthier|health)\b/i],
 ['rest','Sleep, rest and stress',/\b(sleep|rest|sabbath|stress|burn ?out|anxiety|therapy|therapist|peace|boundaries|unplug|screen time|slow down)\b/i],
 ['learn','Learning something',/\b(learn|degree|certif\w*|licen[sc]e|course|class(es)?|school|graduate|college|language|spanish|french|read|books|piano|guitar)\b/i],
 ['friends','Friends and community',/\b(friends?|friendships?|community|host|hosting|volunteer|mentor)\b/i],
 ['home','The home you have',/\b(declutter|organi[sz]e|renovat\w*|remodel|kitchen|bathroom|basement|garden|yard|garage|clean|decorate|closets?|house|home|apartment)\b/i],
 ['fun','Fun',/\b(fun|hobby|hobbies|play|concerts?|adventure)\b/i],
 ['habit','A habit to keep up',/$^/],
 ['general','Something else',/$^/]];
const baseOf=(t,K=KINDS)=>(K.find(k=>k[2].test(t))||K[K.length-1])[0];
/* "four nights a week", "every morning": the goal is a rhythm, so the plan builds the rhythm */
const often=t=>(t.match(/\b(?:every (?:single )?(?:day|night|morning|evening|week|sunday|saturday)|daily|(?:once|twice|(?:\d|one|two|three|four|five|six) (?:times|days|nights|mornings|evenings))(?: (?:a|per|each|every))? week)\b/i)||[''])[0].toLowerCase();
const NOHABIT=['debt','save','income','house','job','launch'];
const kindOf=(t,S=LIFE)=>{const b=baseOf(t,S.KINDS);return often(t)&&!S.NOHABIT.includes(b)?'habit':b};

/* ---- numbers in the goal: "$12,000", "12k", "24 books" ---- */
const money=n=>'$'+Math.ceil(n).toLocaleString('en-US');
function numbers(t,kind,MONEY=['debt','save','income','launch']){
 const o={};
 if(MONEY.includes(kind)){
  const m=[...t.matchAll(/(\$\s?)?(\d[\d,]*(?:\.\d+)?)\s?(k|thousand|million|m)?\b/gi)].filter(x=>x[1]||/^(k|thousand|million)$/i.test(x[3]||''));
  if(m.length===1&&!/(\/|\ba |\bper |\beach |\bevery )\s?(mo|month|week|wk|day|hour|paycheck)|\b(monthly|weekly|hourly|daily)\b/i.test(t)){
   let v=parseFloat(m[0][2].replace(/,/g,''));const u=(m[0][3]||'').toLowerCase();
   if(u==='k'||u==='thousand')v*=1000;if(u==='m'||u==='million')v*=1e6;
   if(v>=100)o.amt=v}}
 const c=t.match(/(?:^|[^\d,.$])(\d{1,3}(?:,\d{3})+|\d+)\s+(?:(?!of |percent )[a-z]+ )?(books|clients|customers|members|subscribers|followers|leads|reviews|orders|contracts|songs|episodes|videos|classes|courses|trips|dates|date nights|dinners|chapters|sales)\b/i);
 const cn=c&&+c[1].replace(/,/g,'');if(cn>=4){o.cnt=cn;o.unit=c[2].toLowerCase()}
 return o;
}

/* ---- the plans. d = where you stand on day 90. w = thirteen weekly moves. ---- */
const T={
 debt:{q:['debt','money_rules'],
  d:x=>x.amt?`${money(x.amt/4)} paid off, a quarter of the way there, with every payment automatic.`:'Every balance written down, the first one gone or close to it, and every payment automatic.',
  w:x=>['List every debt on one page: balance, interest rate, minimum payment.','Go through last month’s spending and circle what you would not buy again.',
   x.amt?`Pick the first debt to attack. Set an automatic extra payment. ${money(x.amt/52)} a week keeps you on pace.`:'Pick the first debt to attack and set an automatic extra payment, even a small one.','Call one lender and ask for a lower rate.',
   'Write down the new balances next to the old ones.','Cancel or pause two things you pay for and send that money to the first debt.','Sell one thing you no longer use and put it all on the balance.','Plan the next month’s spending before the month starts.',
   'Check the balances again. Raise the extra payment if there is room.','Have a no-spend week, outside of food, bills and gas.','Decide where the next unexpected money goes before it arrives.','Set aside a small cushion so a surprise does not go on a card.','Add up what you paid in 90 days. Set the next quarter’s number.']},
 save:{q:['money_rules'],
  d:x=>x.amt?`${money(x.amt/4)} put away, a quarter of the goal, moving on its own every payday.`:'Money moving to savings on its own every payday, and a number you can point to.',
  w:x=>['Write down what you have saved today and the exact amount you want.','Open a separate account for this goal and give it the goal’s name.',
   x.amt?`Set an automatic transfer for payday. ${money(x.amt/52)} a week keeps you on pace.`:'Set an automatic transfer for payday, even if it starts small.','Look at last month’s spending and find one bill to lower.',
   'Check the balance against the goal. Adjust the transfer.','Call about one bill: phone, insurance or internet.','Pick one spending habit to cut in half this month.','Plan next month’s spending before the month starts.',
   'Raise the transfer, even by ten dollars.','Have a no-spend week, outside of food, bills and gas.','Decide what share of extra money goes here before it shows up.','Sell one thing and move the money the same day.','Add up what you saved in 90 days. Set the next quarter’s number.']},
 income:{q:['income','work_future'],
  d:x=>x.amt?`A clear path to ${money(x.amt/12)} a month, with your real monthly number tracked and offers going out every week.`:x.cnt?`${Math.ceil(x.cnt/4)} of your ${x.cnt} ${x.unit}, and a list of who you are asking next.`:'Your real monthly number tracked, a higher ask made, and offers going out every week.',
  w:x=>['Write down what you brought in over each of the last three months.',x.amt?`Compare that with ${money(x.amt/12)}, the monthly number behind your goal. Name the gap.`:'Pick a monthly number and name the gap between it and today.','List every way you earn now and which one pays best for your time.','Write a list of 20 people or companies you could ask.',
   'Ask the first five. A short, personal message is enough.','Set your new rate, price or salary number and practice saying it out loud.','Follow up with everyone who has not answered.','Ask three happy clients or coworkers for a referral or a written recommendation.',
   'Look at what worked. Do twice as much of that this week.','Ask five more people from the list.','Make the bigger ask: the raise, the higher price or the larger project.','Drop or hand off one thing that pays little and takes a lot.','Add up the last three months. Compare with week 1 and set the next number.']},
 launch:{q:['work_future','known_future','known_us'],
  d:x=>x.cnt?`Open and selling, with ${Math.ceil(x.cnt/4)} of your ${x.cnt} ${x.unit}.`:'Something real is live, and people outside your circle have used it or paid for it.',
  w:()=>['Write one sentence: who it is for and what it does for them.','Talk to five people it is for. Ask what they do about this problem today.','Choose the smallest version you could offer in the next 60 days.','Set the price, the budget and a launch date. Put the date on the calendar.',
   'Build the first piece. Rough is fine.','Handle the paperwork: name, bank account, any license you need.','Show the rough version to three people and write down what confuses them.','Fix the top three things they told you.',
   'Set up the one place people can buy, book or listen.','Tell 20 people personally that it is coming, with the date.','Launch it. Finished is better than flawless.','Ask your first customers what they would change.','Write down what sold, what it cost and what you do next quarter.']},
 job:{q:['work_future','work_now'],
  d:()=>'Your story is ready, your name is in front of the right people, and real conversations are on the calendar.',
  w:()=>['Write down the role you want, the pay you need and what you will not accept.','List five results from your current work, with numbers where you can.','Update your resume and LinkedIn around those five results.','Make a list of 15 places or leaders you want to work with.',
   'Ask three people in that kind of role for a 20-minute call.','Apply for or raise your hand for the first three openings.','Practice your three hardest interview answers out loud.','Ask two people for a reference while there is no rush.',
   'Follow up on every open conversation.','Close one skill gap: a short class, a project or a mentor.','Have three more calls or send three more applications.','Write down your number and practice the pay conversation.','Review every conversation. Keep the best leads and set the next step for each.']},
 house:{q:['place_future','home','non_neg'],
  d:()=>'You know what you can afford, your paperwork is in order, and you have a savings number and a target date.',
  w:()=>['Write your must-haves, your nice-to-haves and the areas you would live in.','Pull your free credit reports and check them for mistakes.','Work out a monthly payment you could live with, including taxes and insurance.','List every debt and every account in one place.',
   'Talk to one lender. Ask what would make you a strong buyer.','Look up first-time buyer and down payment programs where you live.','Set the savings number and an automatic transfer toward it.','Visit three open houses to learn what your money buys.',
   'Compare rates from a second lender.','Interview two agents and pick one you trust.','Gather pay stubs, tax returns and bank statements in one folder.','Practice the new payment: save the difference for a month.','Set your target month to buy and the number you need by then.']},
 create:{q:['known_future','known_us','bucket_now'],
  d:x=>x.cnt?`${Math.ceil(x.cnt/4)} of your ${x.cnt} ${x.unit} finished, and a working time you actually keep.`:'A complete rough draft exists, and someone you trust has seen it.',
  w:()=>['Write one paragraph on what you are making and who it is for.','Pick a time and place to work on it, three times a week. Put it on the calendar.','Make the outline or the full list of parts.','Finish the first part badly. Do not edit it.',
   'Finish the second part. Count sessions, not quality.','Share one piece with someone you trust.','Keep going to the halfway point without fixing anything.','Block one long session and get past the hard part.',
   'Write a list of what is still missing.','Finish the missing pieces.','Go through the whole thing once, start to end, and take notes.','Fix the three biggest problems you found.','Send the draft to two people and pick the date it goes out.']},
 learn:{q:['known_future','known_us'],
  d:x=>x.cnt?`${Math.ceil(x.cnt/4)} of your ${x.cnt} ${x.unit} done, and a study time that is part of your week.`:'You can do something you could not do on day one, and the next step is booked.',
  w:x=>['Write down what you want to be able to do, and why it matters.','Choose one course, book or teacher. Only one.','Pick your study times and put them on the calendar.',x.cnt?`Finish the first one. ${Math.ceil(x.cnt/4)} by day 90 is your pace.`:'Finish the first lesson or chapter and use it the same day.',
   'Teach someone else one thing you learned.','Find one person learning the same thing, or further ahead.','Do the part you have been avoiding.','Use it in real life once this week.',
   'Test yourself. Write down what is still weak.','Spend this week only on the weak spot.','Do one bigger project, reading or conversation with it.','Show your work to someone who will be honest.','Write down what you can do now. Sign up for the next step.']},
 travel:{q:['travel','bucket_now'],
  d:()=>'The dates are set, the first booking is made, and the money is being put away every week.',
  w:()=>['Pick the place, the month and who is going.','Look up what it costs: getting there, sleeping, eating, doing.','Set the total and divide it by the weeks you have.','Open a trip fund and set an automatic transfer.',
   'Ask for the time off and confirm the dates.','Check passports, visas and anything else that takes time.','Compare prices and set an alert.','Book the first thing you cannot easily undo.',
   'Book where you are staying.','Choose three things you do not want to miss.','Reserve anything that sells out.','Check the fund against the total and adjust.','Write the simple version of the plan and share it with everyone going.']},
 fitness:{q:['body_future','body_us'],
  d:()=>'Moving three or four times a week without talking yourself into it, and measurably stronger than day one.',
  w:()=>['Write down where you are today: how far, how long or how heavy. Check with your doctor if you need to.','Pick three days and times to move. Put them on the calendar.','Do all three, even if one is only ten minutes.','Lay out your clothes and shoes the night before, all week.',
   'Repeat your day-one test and write down the difference.','Add ten minutes or a little weight to one session.','Find someone to do one session with.','Add a fourth day, and make it an easy one.',
   'Repeat the test. Raise the target a little.','Do the session you like least first this week.','Go one step past your longest or heaviest so far.','Take an easier week. Sleep more and stretch.','Do the day-one test again. Compare the numbers and pick the next target.']},
 food:{q:['body_future','body_us'],
  d:()=>'Most meals planned, a few meals you make without thinking, and a doctor’s number or a feeling that is moving the right way.',
  w:()=>['Write down what you eat for seven days. No changes yet.','Book the checkup you have been putting off and ask what to focus on.','Plan and shop for five dinners.','Swap one daily drink for water.',
   'Look at the food notes again. Pick the one habit costing you most.','Cook twice what you need, twice this week, and eat it for lunch.','Clear out what you do not want to be eating at 10 PM.','Learn two new meals you would make again.',
   'Check in on the number or feeling you are tracking.','Plan for the hard moment: travel, late nights or the weekend.','Eat at the table, phone away, once a day.','Make a list of ten go-to meals and put it on the fridge.','Compare this week with week 1. Keep the three changes that worked.']},
 rest:{q:['restday','stopped'],
  d:()=>'A steady bedtime, one protected block of rest every week, and fewer things on your plate than day one.',
  w:()=>['Write down when you sleep and wake for seven days.','Pick a bedtime you can keep five nights a week.','Charge your phone outside the bedroom.','List everything you have said yes to. Mark what drains you.',
   'Say no to, or hand off, one thing on that list.','Block one half day of real rest and protect it.','Take a walk without your phone three times this week.','Talk to someone about what is heaviest: a friend, pastor or counselor.',
   'Look at your sleep notes again. Move bedtime if you need to.','Take a full rest day this week.','Drop one more commitment that does not fit.','Set a time your workday ends, and keep it all week.','Write down what gave you peace these 90 days. Put it on next quarter’s calendar.']},
 marriage:{q:['daily_ritual','date','closer'],
  d:x=>x.cnt?`${Math.ceil(x.cnt/4)} of your ${x.cnt} ${x.unit}, plus one honest conversation you had been putting off.`:x.couple?'A standing date, a daily moment that is just the two of you, and one hard conversation handled well.':'Regular time together on the calendar, and one honest conversation you had been putting off.',
  w:x=>[x.couple?'Tell each other what a good week together looks like.':'Write down what a good week with this person looks like.','Put a standing date on the calendar and protect it.','Ten minutes a day with phones away. Ask one real question.','Say one specific thank-you every day this week.',
   x.couple?'Ask each other: what do you need more of from me? Just listen.':'Ask: what do you need more of from me? Then just listen.','Do something that you both used to love.','Take one thing off the other person’s plate without being asked.','Have the conversation you have been putting off. Pick a calm time.',
   'Plan one full day together.','Spend time with a couple you both admire.','Dream out loud: where do you want to be in five years?','Get help on anything that keeps coming back: a mentor, pastor or counselor.','Talk about what changed these 90 days and which habit you are keeping.']},
 family:{q:['family','kids','traditions','closer'],
  d:()=>'A weekly time your family can count on, and one-on-one time with the people who matter most.',
  w:()=>['Write the names of the people this goal is about, and what each one needs.','Pick one weekly family time and put it on the calendar.','Call or sit down with one person you have been missing.','Have three meals together with phones away.',
   'Spend one-on-one time with one person. Let them choose what to do.','Ask an older relative for a story and record it.','Show up for something that matters to them.','Say what you usually leave unsaid. A note counts.',
   'Plan one day trip or special meal.','Start one tradition you could keep for years.','Repair one thing: an apology, a visit or a long call.','Hand one responsibility to someone who is ready for it.','Ask your family what they want to keep doing. Put it on next quarter’s calendar.']},
 friends:{q:['closer','community','circle','couples'],
  d:()=>'A few friendships you tend on purpose, and a regular place where people expect you.',
  w:()=>['List the five people you want to be closer to.','Reach out to two of them with a real invitation: a day and a place.','Share one meal or walk with someone on the list.','Find one group, class or team that meets regularly.',
   'Go. Then decide to go three more times.','Invite three people over. Keep the food simple.','Check on someone who has gone quiet.','Help someone on the list with something practical.',
   'Reach out to the last two names on your list.','Host again, and have each person bring someone.','Tell a friend something true about how you are doing.','Offer to help run something in your group.','Look at the list again. Put a repeating time with your closest people on the calendar.']},
 faith:{q:['practices','why','giveaway'],
  d:()=>'A daily practice you keep on ordinary days, people to walk with, and a regular way you serve.',
  w:()=>['Choose one time and one place to pray, read or sit quietly each day.','Pick what you will read for the next 30 days.','Write down three things you are asking for or wrestling with.','Be in the room every week this month, wherever you worship.',
   'Look back at what you wrote. Note what has moved.','Ask one person you trust to walk with you in this.','Serve somewhere once this week.','Take a half day of rest with no work in it.',
   'Choose what to read or study for the next month.','Give something away, besides money.','Talk about your faith with someone who has questions.','Do the practice you usually skip, every day this week.','Write what changed in 90 days, and the practice you are keeping.']},
 home:{q:['home','place_now','non_neg'],
  d:()=>'The room that bothered you most is done, and the house has a simple weekly rhythm.',
  w:()=>['Walk through every room and write down what bothers you.','Pick one room to finish first. Set a budget for it.','Clear it out: keep, give, sell or toss.','Take the give-away pile out of the house.',
   'Get prices, or gather what you need for that room.','Fix the small broken thing you walk past every day.','Do the biggest job in the room, or book the person who will.','Finish the room. Take a picture.',
   'Pick the second room and clear it out.','Set a 20-minute reset, same time every week.','Finish the second room’s biggest job.','Add one thing that makes it feel like you: art, light or plants.','Have people over. Then choose the next room.']},
 fun:{q:['bucket_now','travel'],
  d:()=>'Something to look forward to every week, and one real adventure behind you.',
  w:()=>['List ten things you used to love or have always wanted to try.','Do the easiest one this week.','Block one evening a week that is only for fun.','Invite someone to do one with you.',
   'Try something you have never done.','Buy the ticket or book the class.','Spend a whole afternoon outside.','Do one thing from the list you loved as a kid.',
   'Plan one bigger adventure with a date on it.','Go somewhere within two hours that you have never been.','Make something with your hands.','Host a night for the people who make you laugh.','Do the big one, or book it. Then write ten more for the list.']}};
T.habit={q:[],
 d:x=>`${x.often?x.often.charAt(0).toUpperCase()+x.often.slice(1):'On a set rhythm'}, on ordinary weeks, without having to talk yourself into it.`,
 w:x=>['Count how often this happens now. No judgment, just the number.','Pick the exact days and time, and put them on the calendar.','Do it at least once more than you did in week 1.','Set it up the night before so starting is easy.',
  'Look at which days worked. Move the ones that didn’t.','Add one more day a week.','Decide what the short version looks like for a hard day.','Remove the one thing that interrupts it most.',
  x.often?`Go for the full goal this week: ${x.often}.`:'Go for the full goal this week.','Do it again. Two full weeks in a row.','Keep it going through a busy week, using the short version if you need it.','Invite someone into it, or tell someone how it is going.','Count again and compare with week 1. Decide what it looks like next quarter.']};
/* goals no kind fits. Three versions, so two such goals never get the same page. */
const G=[
 {d:()=>'The first big piece is finished, and you know exactly what comes next.',
  w:()=>['Write down what finished looks like, so a stranger could check it.','List everything that has to happen. Circle the first three.','Do the first one this week.','Find one person who has already done this and ask what they wish they knew.',
   'Finish the second item on your list.','Block two sessions a week for this and keep them.','Do the part you have been avoiding.','Finish the third item. Circle the next three.',
   'Drop anything on the list that turned out not to matter.','Ask for help with whatever is stuck.','Finish the biggest item left.','Show someone what you have so far and ask what is missing.','Compare today with week 1 and write the next 90 days.']},
 {d:()=>'You have real proof it is moving: a number, a finished piece or a changed habit.',
  w:()=>['Write one line on why this goal matters to you this year.','Choose one number or sign that shows it is moving. Write down today’s.','Set one fixed time a week that belongs to this goal.','Remove the thing that most often gets in the way.',
   'Check your number. Write it next to the first one.','Take one step that involves another person.','Spend a little money or time on the tool that makes it easier.','Do one session that is twice as long as usual.',
   'Check the number again. Keep what works and stop what doesn’t.','Tell someone where you are, honestly.','Take the step that makes it hard to turn back.','Finish one loose end.','Check the number a last time and set the next one.']},
 {d:()=>'It has gone from an idea to something with dates, a budget and a first result.',
  w:()=>['Break this goal into four parts, one for each quarter of the year.','Write the quarter-one part as a single sentence.','Work out what it needs: money, time or people.','Get the first of those lined up.',
   'Make the smallest real version you can.','See what happened and change one thing.','Do it again, a little bigger.','Ask someone who will be honest what they think.',
   'Write down what you know now that you didn’t in week 1.','Fix the weakest part.','Finish the quarter-one part.','Rest from this one. Let the others lead this week.','Turn the next quarter’s part into dates.']}];

const AREA={Health:['fitness','food','rest'],Work:['job','launch','income','create'],Money:['debt','save','income','house'],Home:['home','house'],Relationships:['family','friends','marriage'],Marriage:['marriage'],Fun:['fun','travel'],Growth:['learn','create','job'],Faith:['faith']};
/* one small move a month for a low area no goal touches */
const KEEP={
 Health:['Book the checkup you have been putting off.','Take a 20-minute walk three times a week.','Keep one bedtime for the whole month.'],
 Work:['Write down what you want more of and less of at work.','Have one honest conversation about it.','Change or hand off one thing that drains you.'],
 Money:['Write down every balance and every bill on one page.','Set one automatic transfer, however small.','Lower one bill and move the difference.'],
 Home:['Clear one drawer, one closet and one counter.','Fix the broken thing you walk past every day.','Have someone over.'],
 Relationships:['Call one person you miss.','Put one standing meal or walk on the calendar.','Have the conversation you have been putting off.'],
 Marriage:['Put one date on the calendar and keep it.','Ten minutes a day with phones away.','Plan one full day together.'],
 Fun:['Do one thing just because you like it.','Say yes to something you would usually skip.','Plan one day with nothing useful in it.'],
 Growth:['Pick one book or class.','Give it an hour a week.','Teach someone what you learned.'],
 Faith:['Choose one quiet time and place.','Ask one person to walk with you in it.','Serve somewhere once.']};
const LIFE={KINDS,T,G,AREA,KEEP,NOHABIT,cost:'audit_low',fallback:['known_future','known_us'],becoming:'Who you are becoming',nowords:'SOMEONE WHO KEEPS THE PLAN'};
/* other editions register here, see plan90-business.js */
const SETS={};
const PHASE=[{t:'Set it up',s:'Get the facts, clear the way and start small.',a:1,b:4,n:30,qs:['What moved?','What did you avoid, and why?','What changes for the next 30 days?']},
 {t:'Build it',s:'Do the real work while the habit carries you.',a:5,b:8,n:60,qs:['Which goal is ahead, and which is behind?','What should you stop doing?','Who can help with the last 30 days?']},
 {t:'Make it stick',s:'Finish what you started and set up what comes next.',a:9,b:13,n:90,qs:['What is different from day one?','What are you proud of?','What are the next 90 days for?']}];

const day=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const has=v=>v!==undefined&&v!==null&&String(v).trim()!=='';

/* api: {C, AREAS, getV, isEach, nameOf, parse} from the page. Returns null when there is nothing to plan from. */
function build(api){
 const {C,AREAS,getV,isEach,nameOf,parse}=api,roles=C?['a','b']:[null],S=SETS[api.edition]||LIFE,{T,G,AREA,KEEP}=S;
 const start=parse(getV('start'))||new Date();start.setHours(0,0,0,0);
 const wheels=roles.map(r=>getV('wheel',r)||{});
 const scores=AREAS.map(a=>{const v=wheels.map(w=>w[a]).filter(Boolean);return{a,v:v.length?v.reduce((x,y)=>x+y,0)/v.length:0,each:wheels.map(w=>w[a]||0)}});
 const low=scores.filter(s=>s.v).sort((x,y)=>x.v-y.v);
 const picks=getV('plan_kinds')||{},goals=[];
 ['g1','g2','g3'].forEach(k=>{const t=getV(k);if(!has(t))return;const p=picks[k];goals.push({k,t:String(t).trim(),kind:p&&p.t===t&&(T[p.c]||p.c==='general')?p.c:kindOf(String(t),S)})});
 const touched=()=>new Set(goals.flatMap(g=>AREAS.filter(a=>(AREA[a]||[]).includes(g.kind==='habit'?baseOf(g.t,S.KINDS):g.kind))));
 /* fewer than three goals: fill in from the lowest scores, and say so */
 for(const s of low){if(goals.length>=3||s.v>6)break;if(touched().has(s.a))continue;goals.push({t:`Bring ${s.a} up from ${fmt(s.v)} out of 10`,kind:AREA[s.a][0],auto:true})}
 if(!goals.length)return null;
 const seen=new Set(),quoted=new Set();let gi=0;
 goals.forEach((g,i)=>{
  g.n=i+1;const x=Object.assign(numbers(g.t,g.kind,S.MONEY),{get:k=>{const v=getV(k);if(!has(v))return '';const l=String(v).trim().split('\n')[0].replace(/[.\s]+$/,'');return l.length<=60?l:''},couple:C,often:often(g.t)});
  const tpl=g.kind!=='general'&&!seen.has(g.kind)?T[g.kind]:G[[1,0,2][gi++]];seen.add(g.kind);
  g.day90=tpl.d(x);g.moves=tpl.w(x);
  const src=(T[g.kind==='habit'?baseOf(g.t,S.KINDS):g.kind]||{}).q||S.fallback;
  for(const k of src){if(quoted.has(k))continue;let q=null;
   if(isEach(k)){const r=roles.find(r=>has(getV(k,r)));if(r)q={who:nameOf(r),t:getV(k,r)}}else if(has(getV(k)))q={t:getV(k)};
   if(q){quoted.add(k);g.said={who:q.who,t:String(q.t).replace(/\s*\n+\s*/g,'; ').trim()};break}}
 });
 const weeks=Array.from({length:13},(_,i)=>({n:i+1,from:day(start,i*7),to:day(start,i*7+6),moves:goals.map(g=>({g:g.n,t:g.moves[i]})),steps:[]}));
 const later=[];
 (getV('steps')||[]).filter(s=>s&&has(s.s)).forEach((s,i)=>{const d=parse(s.d);let w=i;if(d){w=Math.floor(Math.round((d-start)/864e5)/7);if(w>12){later.push({t:s.s,d});return}w=Math.max(0,w)}weeks[w].steps.push({t:s.s,d})});
 const t=touched(),gap=low.find(s=>s.v<=5&&!t.has(s.a));
 const phases=PHASE.map((p,i)=>Object.assign({},p,{review:day(start,p.n),weeks:weeks.slice(p.a-1,p.b),keep:gap?KEEP[gap.a][i]:null}));
 const each=k=>roles.filter(r=>has(getV(k,r))).map(r=>({who:r&&nameOf(r),t:String(getV(k,r)).trim()}));
 const one=k=>has(getV(k))?String(getV(k)).trim():'';
 return{start,end:day(start,90),dated:!!parse(getV('start')),goals,phases,weeks,later,scores,low:low.slice(0,2),gap,cost:each(S.cost),S,extra:S.extra?S.extra(getV,has):null,
  words:((C?getV('us_words'):getV('words'))||[]).filter(has),daily:one('daily'),checkin:one('checkin'),tell:one('tell'),drop:C?'':[one('body_drop'),one('stopped')].filter(Boolean).join('; '),
  parts:C?each('my_part'):[],ritual:C?one('daily_ritual'):'',moneyDay:C?one('money_meeting'):'',
  tired:roles.filter(r=>{const e=getV('energy',r);return e&&e<=4}).map(r=>({who:r&&nameOf(r),v:getV('energy',r)}))};
}
const fmt=v=>Number.isInteger(v)?String(v):v.toFixed(1);

/* ---- plain text, for Copy as text ---- */
function text(p,nice){
 let o='YOUR 90-DAY PLAN\n'+nice(p.start)+' to '+nice(p.end)+'\n'+(p.daily?'Every day: '+p.daily+'\n':'')+'\n';
 if(p.S.text)o+=p.S.text(p);
 p.goals.forEach(g=>o+=`Goal ${g.n}: ${g.t}\nBy day 90: ${g.day90}\n\n`);
 p.phases.forEach((h,i)=>{o+=`MONTH ${i+1}: ${h.t.toUpperCase()}\n`;h.weeks.forEach(w=>{o+=`Week ${w.n} (${nice(w.from)} to ${nice(w.to)})\n`+weekLines(w,nice).map(l=>'[ ] '+l).join('\n')+'\n'});
  if(h.keep)o+=`This month for ${p.gap.a}: ${h.keep}\n`;o+=`Day ${h.n} review, ${nice(h.review)}: ${h.qs.join(' ')}\n\n`});
 if(p.later.length)o+='AFTER DAY 90\n'+p.later.map(s=>s.t+' (by '+nice(s.d)+')').join('\n')+'\n\n';
 return o}
const weekLines=(w,nice)=>w.steps.map(s=>'Your step: '+s.t+(s.d?' (by '+nice(s.d)+')':'')).concat(w.moves.map(m=>'Goal '+m.g+': '+m.t));

/* ---- on the page ---- */
function html(p,api){
 const {esc,nice}=api;
 if(!p)return '<p class="p9none">Write at least one goal in the 90-day plan above, or score your areas in the audit, and your plan builds itself here.</p>';
 const opts=g=>p.S.KINDS.map(k=>`<option value="${k[0]}"${k[0]===g.kind?' selected':''}>${k[1]}</option>`).join('');
 return (p.S.html?p.S.html(p,api):'')+`<div class="p9goals">${p.goals.map(g=>`<div><span class="px">Goal 0${g.n}${g.auto?' · suggested from your audit':''}</span><h3>${esc(g.t)}</h3><p><b>By day 90:</b> ${esc(g.day90)}</p>${g.auto?'':`<label>This goal is about<select data-kind="${g.k}">${opts(g)}</select></label>`}</div>`).join('')}</div>`+
 p.phases.map((h,i)=>`<details data-ph="${i}"${i?'':' open'}><summary><span class="px">Month ${i+1} · weeks ${h.a} to ${h.b}</span><b>${h.t}</b><i>${h.s}</i></summary><ol>${h.weeks.map(w=>`<li><span class="px">Week ${w.n} · ${esc(nice(w.from))}</span>${w.steps.map(s=>`<p class="own"><b>Your step</b>${esc(s.t)}${s.d?' (by '+esc(nice(s.d))+')':''}</p>`).join('')}${w.moves.map(m=>`<p><b>Goal ${m.g}</b>${esc(m.t)}</p>`).join('')}</li>`).join('')}</ol><p class="rv"><b>Day ${h.n} review · ${esc(nice(h.review))}</b> ${h.qs.join(' ')}${h.keep?`<br><b>${esc(p.gap.a)} is ${fmt(p.gap.v)} out of 10 and no goal covers it.</b> This month: ${esc(h.keep)}`:''}</p></details>`).join('');
}

/* ---- in the PDF. np() starts a fresh framed page. ---- */
function draw(doc,p,api){
 const {P,RGB,clean,nice,np,C,ED}=api,X=26,IW=560,INK=[45,44,41],B=732;
 const lines=(t,w,max)=>{let l=doc.splitTextToSize(clean(t),w);if(max&&l.length>max){l=l.slice(0,max);let s=l[max-1];while(s&&doc.getTextWidth(s+'...')>w)s=s.slice(0,-1);l[max-1]=s.trimEnd()+'...'}return l};
 const fill=(c,x,y,w,h)=>{doc.setFillColor(...c);doc.rect(x,y,w,h,'F')};
 const lab=(t,x,y,c)=>{P.H(doc,7,'bold',c||RGB.red);doc.text(clean(t).toUpperCase(),x,y)};
 const box=(x,y,s)=>{doc.setDrawColor(...RGB.blk);doc.setLineWidth(.8);doc.rect(x,y,s,s)};
 const band=(big,small,right,c)=>{fill(c||RGB.cob,X,30,IW,70);P.A(doc,36,RGB.mus);doc.text(clean(big).toUpperCase(),X+14,72);P.H(doc,8.5,'normal',RGB.sh);doc.text(clean(small),X+14,89);
  if(right){P.A(doc,13,RGB.sh);doc.text(clean(right).toUpperCase(),X+IW-14,58,{align:'right'})}};

 /* 1. overview */
 np();band(C?'Our 90-day plan':'Your 90-day plan',p.dated?'Built from the answers in this handbook.':'No start date was picked, so this counts from the day it was printed.',nice(p.start)+'  to  '+nice(p.end));
 let y=106;const hw=(IW-6)/2,h1=96;
 fill(RGB.sh2,X,y,hw,h1);fill(RGB.sky,X,y,4,h1);lab('Where you are',X+14,y+16,RGB.tea);
 if(p.low.length){P.A(doc,15,RGB.blk);doc.text(lines('Lowest: '+p.low.map(s=>s.a+' '+fmt(s.v)).join(', ')+' out of 10',hw-28,1),X+14,y+36)}
 P.H(doc,8.6,'normal',INK);const cost=p.cost.map(c=>(c.who?c.who+': ':'')+c.t);
 if(cost.length){let yy=y+(p.low.length?51:34);const mx=cost.length>1?2:4;cost.forEach(c=>{const l=lines('"'+c.replace(/\s*\n+\s*/g,' ')+'"',hw-28,mx);doc.text(l,X+14,yy);yy+=l.length*10.5+2})}
 else if(!p.low.length)doc.text(lines('Score your eight areas in the audit and your starting point shows up here.',hw-28),X+14,y+34);
 const x2=X+hw+6;fill(RGB.sh2,x2,y,hw,h1);fill(RGB.mus,x2,y,4,h1);lab(p.S.becoming,x2+14,y+16);
 P.A(doc,24,RGB.cob);doc.text(lines(p.words.length?p.words.join(' / ').toUpperCase():p.S.nowords,hw-28,2),x2+14,y+44);
 y+=h1+6;
 const parts=p.parts;fill(RGB.mus,X,y,IW,62);lab(ED.we,X+14,y+16,RGB.blk);P.A(doc,20,RGB.blk);const dl=lines((p.daily||'________________________').toUpperCase(),IW-28,2);if(dl.length>1)P.A(doc,16);doc.text(dl.length>1?lines(p.daily.toUpperCase(),IW-28,2):dl,X+14,y+(dl.length>1?33:42));y+=68;
 for(const g of p.goals){
  P.A(doc,16);const gl=lines(g.t.toUpperCase(),IW-86,2);P.H(doc,9.5,'bold');const nl=lines(g.day90,IW-150,2);P.H(doc,8.6);const sl=g.said?lines('"'+g.said.t+'"',IW-150,2):[];
  const h=18+gl.length*18+nl.length*12+(sl.length?sl.length*11+5:0)+12;
  fill(RGB.sh2,X,y,IW,h);fill(RGB.cob,X,y,58,h);P.A(doc,34,RGB.mus);doc.text('0'+g.n,X+29,y+h/2+12,{align:'center'});
  P.A(doc,16,RGB.blk);doc.text(gl,X+72,y+25);let yy=y+25+gl.length*18;
  lab('By day 90',X+72,yy);P.H(doc,9.5,'bold',RGB.blk);doc.text(nl,X+136,yy);yy+=nl.length*12+5;
  if(sl.length){lab(g.said.who?clean(g.said.who).slice(0,11)+' said':'You said',X+72,yy,RGB.tea);P.H(doc,8.6,'normal',INK);doc.text(sl,X+136,yy)}
  if(g.auto){P.H(doc,6.5,'bold',RGB.red);doc.text('SUGGESTED FROM YOUR AUDIT',X+IW-10,y+12,{align:'right'})}
  y+=h+6}
 const cw=(IW-12)/3;p.phases.forEach((h,i)=>{const x=X+i*(cw+6);fill(RGB.cob,x,y,cw,64);lab('Month '+(i+1)+'  -  page '+(api.page()+i+1),x+12,y+15,RGB.sky);P.A(doc,17,RGB.mus);doc.text(h.t.toUpperCase(),x+12,y+34);P.H(doc,7.4,'normal',RGB.sh);doc.text(lines(h.s,cw-20,2),x+12,y+46)});y+=70;
 const first=p.weeks.flatMap(w=>w.steps);
 if(first.length&&y+34+first.length*20<B-(parts.length?52:0)){const h=30+first.length*20;fill(RGB.sh2,X,y,IW,h);fill(RGB.red,X,y,4,h);P.A(doc,13,RGB.blk);doc.text('START WITH THE STEPS YOU ALREADY CHOSE',X+14,y+20);
  first.forEach((s,i)=>{const yy=y+30+i*20;box(X+14,yy,9);P.H(doc,9.5,'bold',RGB.blk);doc.text(lines(s.t,IW-150,1),X+31,yy+8);if(s.d){P.H(doc,8.6,'normal',INK);doc.text('by '+clean(nice(s.d)),X+IW-12,yy+8,{align:'right'})}});y+=h+6}
 if(parts.length&&y+50<B){const w=(IW-(parts.length-1)*6)/parts.length;parts.forEach((q,i)=>{const x=X+i*(w+6);fill(RGB.sh2,x,y,w,46);fill(RGB.pink,x,y,4,46);lab(q.who+'’s part',x+14,y+15);P.H(doc,8.8,'normal',INK);doc.text(lines(q.t,w-28,2),x+14,y+28)});y+=52}
 if(p.later.length&&y+30<B){lab('After day 90',X+2,y+12);P.H(doc,8.6,'normal',INK);doc.text(lines(p.later.map(s=>s.t+' (by '+nice(s.d)+')').join('; '),IW-90,2),X+80,y+12)}

 /* 2. one page a month */
 p.phases.forEach((h,i)=>{
  np();band('Month '+(i+1)+'. '+h.t,h.s,nice(h.weeks[0].from)+'  to  '+nice(h.weeks[h.weeks.length-1].to));
  const n=p.goals.length,lw=70,gw=(IW-lw)/n;let y=106;
  fill(RGB.blk,X,y,IW,30);p.goals.forEach((g,j)=>{const x=X+lw+j*gw;P.A(doc,10,RGB.mus);doc.text('GOAL 0'+g.n,x+8,y+12);P.H(doc,7.2,'normal',RGB.sh);doc.text(lines(g.t,gw-14,1),x+8,y+23)});y+=33;
  const foot=h.keep?142:104,room=B-foot-y,rows=h.weeks.map(w=>{P.H(doc,9);const m=w.moves.map(m=>lines(m.t,gw-32));P.H(doc,9,'bold');const st=w.steps.map(s=>lines(s.t+(s.d?'  (by '+nice(s.d)+')':''),IW-lw-92,2));return{w,m,st,min:Math.max(...m.map(l=>l.length))*11+18+st.reduce((a,l)=>a+l.length*11+8,0)}});
  const spare=Math.max(0,Math.min(44,(room-rows.reduce((a,r)=>a+r.min+3,0))/rows.length));
  for(const r of rows){const rh=r.min+spare;fill(RGB.sh2,X,y,IW,rh);fill(RGB.cob,X,y,lw,rh);
   P.A(doc,17,RGB.mus);doc.text('WEEK '+r.w.n,X+8,y+22);P.H(doc,7,'normal',RGB.sh);const sd=d=>clean(d.toLocaleDateString(undefined,{month:'short',day:'numeric'}));doc.text(sd(r.w.from)+' -',X+8,y+34);doc.text(sd(r.w.to),X+8,y+43);
   let yy=y;r.st.forEach(l=>{const sh=l.length*11+7;fill(RGB.mus,X+lw,yy,IW-lw,sh);box(X+lw+8,yy+5,8);lab('Your step',X+lw+22,yy+12,RGB.red);P.H(doc,9,'bold',RGB.blk);doc.text(l,X+lw+78,yy+12);yy+=sh+1});
   r.m.forEach((l,j)=>{const x=X+lw+j*gw;if(j){doc.setDrawColor(...RGB.rule);doc.setLineWidth(.7);doc.line(x,yy+6,x,y+rh-6)}box(x+8,yy+8,9);P.H(doc,9,'normal',INK);doc.text(l,x+23,yy+16)});
   y+=rh+3}
  y=B-foot+4;
  if(h.keep){fill(RGB.sky,X,y,IW,34);lab(p.gap.a+' is '+fmt(p.gap.v)+' out of 10, and no goal covers it',X+12,y+13,RGB.tea);box(X+12,y+18,9);P.H(doc,9,'bold',RGB.blk);doc.text(lines('This month: '+h.keep,IW-50,1),X+27,y+26);y+=38}
  fill(RGB.red,X,y,IW,22);P.A(doc,13,RGB.mus);doc.text('DAY '+h.n+' REVIEW',X+12,y+16);P.H(doc,8.5,'bold',RGB.sh);doc.text(clean(nice(h.review)),X+IW-12,y+14.5,{align:'right'});y+=24;
  const qw=(IW-12)/3;h.qs.forEach((q,j)=>{const x=X+j*(qw+6);fill([255,255,255],x,y,qw,72);P.H(doc,8.2,'bold',RGB.blk);doc.text(lines(q,qw-18,2),x+9,y+14);doc.setDrawColor(...RGB.rule);doc.setLineWidth(.6);[42,60].forEach(o=>doc.line(x+9,y+o,x+qw-9,y+o))});
 });

 /* an edition can add its own pages here */
 if(p.S.pages)p.S.pages(p,{doc,P,RGB,np,band,lines,fill,lab,box,X,IW,B,hw,x2,INK,clean,nice});

 /* 3. how it holds together */
 np();band('Keep it going','Print this page and put it where you will see it.',p.checkin?'Check in every '+p.checkin:'Pick a weekly check-in day');
 y=106;fill(RGB.mus,X,y,IW,204);lab(ED.we+'  -  mark each day you do it',X+14,y+16,RGB.blk);P.A(doc,17,RGB.blk);doc.text(lines((p.daily||'________________________').toUpperCase(),IW-28,1),X+14,y+36);
 for(let i=0;i<90;i++){const c=i%15,r=Math.floor(i/15),x=X+14+c*35.6,yy=y+48+r*25,m=(i+1)%30===0;fill(m?RGB.red:RGB.sh,x,yy,33,22);P.H(doc,6.5,'bold',m?RGB.sh:RGB.mid);doc.text(String(i+1),x+3,yy+8)}
 y+=210;
 const h2=164;fill(RGB.sh2,X,y,hw,h2);fill(RGB.cob,X,y,4,h2);P.A(doc,15,RGB.blk);doc.text('THE WEEKLY CHECK-IN',X+14,y+24);
 let yy=y+42;(p.S.checkin||['Did I do the daily action? How many days?','Which moves got done, and which did not?','What got in the way?','What are the three moves for next week?']).forEach((q,i)=>{if(C)q=q.replace('Did I','Did we');P.A(doc,11,RGB.red);doc.text(String(i+1),X+14,yy);P.H(doc,9,'normal',INK);const l=lines(q,hw-46);doc.text(l,X+30,yy);yy+=l.length*11+5});
 P.H(doc,8.6,'bold',RGB.blk);
 const miss=p.S.miss?p.S.miss:p.tired.length&&!C?`Your energy is ${p.tired[0].v} out of 10 right now. If a week gets away from you, keep the daily action and move one item forward, not three.`:'If a week gets away from you, do not double up. Keep the daily action, pick the one move that matters most, and start again on your check-in day.';
 doc.text(lines(miss,hw-28,4),X+14,yy+4);
 fill(RGB.sh2,x2,y,hw,h2);fill(RGB.red,x2,y,4,h2);P.A(doc,15,RGB.blk);doc.text('SCORE IT AGAIN',x2+14,y+24);
 const cx=[158,196,234,264].map(o=>x2+o-24);P.H(doc,6.5,'bold',RGB.mid);['TODAY','DAY 30','DAY 60','DAY 90'].forEach((t,i)=>doc.text(t,x2+[132,170,208,246][i],y+38,{align:'center'}));
 p.scores.forEach((s,i)=>{const r=y+43+i*14.6;P.H(doc,8.2,'bold',RGB.blk);doc.text(clean(s.a).toUpperCase(),x2+14,r+9);P.H(doc,8.6,'bold',RGB.cob);doc.text(C?s.each.map(v=>v||'-').join(' / '):s.v?String(s.v):'-',x2+132,r+9,{align:'center'});[170,208,246].forEach(o=>{fill([255,255,255],x2+o-15,r,30,12.4)})});
 y+=h2+6;
 const notes=[];if(p.tell)notes.push(['Who is holding you to it',p.tell+'. Send them this page in week 1 and ask them to check on day 30, 60 and 90.']);
 p.parts.forEach(q=>notes.push([q.who+'’s part',q.t]));
 if(p.drop)notes.push(['What you are letting go of',p.drop]);
 if(p.ritual)notes.push(['Your daily moment together',p.ritual]);if(p.moneyDay)notes.push(['Money meeting','Every '+p.moneyDay]);
 for(let i=0;i<notes.length;i+=2){const pair=notes.slice(i,i+2),w=pair.length===2?hw:IW;P.H(doc,9);const ls=pair.map(q=>lines(q[1].replace(/\s*\n+\s*/g,'; '),w-28,4));const h=Math.max(...ls.map(l=>l.length))*11+30;if(y+h>B)break;
  pair.forEach((q,j)=>{const x=X+j*(hw+6);fill(RGB.sh2,x,y,w,h);fill(RGB.pink,x,y,4,h);lab(q[0],x+14,y+15);P.H(doc,9,'normal',INK);doc.text(ls[j],x+14,y+29)});y+=h+6}
 if(B-y>70){fill([255,255,255],X,y,IW,B-y);lab('Notes',X+14,y+16);doc.setDrawColor(...RGB.rule);doc.setLineWidth(.6);for(let yy=y+38;yy<B-8;yy+=20)doc.line(X+14,yy,X+IW-14,yy)}
}

window.Plan90={SETS,often,money,build,html,text,draw,weekLines,kindOf,KINDS,T,G};
})();

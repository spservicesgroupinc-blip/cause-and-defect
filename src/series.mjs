export const advisory='<a class="advisory" href="/about/">[Content advisory: Contains public records, basic math, and zero sympathy]</a>'
export const rules=`<section class="narrow rules">
 <h1>Cause &amp; Defect: The Ground Rules</h1>
 <div class="copy">
 <p>We are not here to protect your feelings, soften the language, or pretend broken systems are "complex."</p>
 <p>For the last fifty years, we systematically engineered fathers out of the home, handed child-rearing and public education over to a single-gender bureaucracy of risk-averse administrators, and then acted shocked when an entire generation grew up medicated, fragile, and allergic to accountability.</p>
 <p>Modern society treats discomfort like a crime and calls it progress. We treat it like a symptom. <strong>Cause &amp; Defect</strong> traces today’s cultural and institutional madness back to the exact policies, court incentives, and funding structures that built it.</p>
 <p>The tone is blunt. The math is real. If the receipts offend you, take it up with the public record.</p>
 </div></section>`
const stages=[
 ['The Exit','1970s–90s family law &amp; Title IV-D','How did custody arrangements and child support incentives shape fathers’ roles at home?','State custody data and federal Title IV-D matching fund formulas.'],
 ['The Monopoly','Single-Gender Institutional Pipeline','Who teaches and runs public schools, and how has that changed over time?','NCES reports on teacher and administrator demographics.'],
 ['The Classroom','Pathologizing Normal Boyhood','When do competition, restlessness, and roughhousing become grounds for discipline or a referral?','CDC data on ADHD diagnosis and treatment by sex, and district discipline policies.'],
 ['The Culture','The Feelings-First Adult','Do family and school experiences shape how adults respond to discomfort and disagreement?','Youth mental health surveys, workplace HR reports, and college speech codes.']
]
export function series(stories,link){
 return `<div class="stages">${stages.map(([title,cause,question,sources],i)=>{
 const next=stories.find(s=>s.seriesPart===i+1&&!s.preview)
 return `<section id="link-${i+1}"><b>Link 0${i+1}</b><h2>${title}</h2><h3>${cause}</h3><p>${question}</p>
 ${next?link('/article/'+next.slug+'/','Read investigation'):`<aside>Research leads &nbsp; / &nbsp; ${sources}</aside>`}</section>`
 }).join('')}</div>`
}

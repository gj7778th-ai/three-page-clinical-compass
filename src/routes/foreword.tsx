import { createFileRoute, Link } from "@tanstack/react-router";
import { Foreword as UploadedForeword } from "@/components/Foreword";

export const Route = createFileRoute("/foreword")({
  head: () => ({ meta: [{ title: "Foreword – GP Atlas" }, { name: "description", content: "About GP Atlas and the foreword from the Clinical Team, with clinical, procedural and copyright notices." }, { property: "og:title", content: "Foreword – GP Atlas" }, { property: "og:description", content: "About GP Atlas and its clinical, procedural and copyright notices." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Foreword,
});

const WHO = ["Medical students and graduates.", "International Medical Graduates (IMGs).", "General Practitioners and Family Physicians.", "GP registrars and family medicine trainees.", "Doctors preparing for postgraduate and licensing examinations.", "Hospital medical officers and doctors across healthcare settings.", "Experienced clinicians committed to lifelong learning and professional development."];
const CARDS = [["Comprehensive General & Family Practice", "Master the breadth of general and family medicine across all ages, genders, clinical presentations and healthcare settings. From preventive health and screening to acute care, chronic disease, mental health, paediatrics, women's health, men's health, geriatrics, emergency medicine and complex multimorbidity."], ["Postgraduate Medical Knowledge", "Explore medical specialties and subspecialties in depth, with structured learning resources covering foundational sciences, pathophysiology, diagnosis, investigations, interpretation, treatment and advanced clinical concepts."], ["Evidence-Based Medicine", "Learn through contemporary clinical guidelines, peer-reviewed research, authoritative medical references and internationally recognised best-practice recommendations."], ["Understand, Don't Just Memorise", "Build genuine understanding through detailed explanations, clinical reasoning, differential diagnoses, diagnostic algorithms, management pathways, practical examples and clinical pearls."], ["Examination Preparation Without Borders", "Challenge yourself with extensive, realistic and progressively demanding examination material, including MCQs, EMQs, KFPs, CCEs, clinical cases and complex problem-solving exercises."], ["Real-World Clinical Application", "Bridge the gap between textbook knowledge and everyday practice. Develop expertise in history-taking, physical examination, diagnostic reasoning, investigations, treatment decisions, referrals, safety-netting and continuity of care."], ["Clinical Cases & Diagnostic Challenges", "Work through realistic scenarios, challenging presentations, diagnostic puzzles and complex patient cases. Learn to recognise patterns, identify red flags, avoid diagnostic pitfalls and make sound clinical decisions."], ["Lifelong Learning & Professional Development", "Keep your knowledge current, identify learning gaps, explore emerging evidence and continually refine your clinical skills."]] as const;
const EXAMS = ["Australian Medical Council (AMC).", "Royal Australian College of General Practitioners (RACGP).", "Australian College of Rural and Remote Medicine (ACRRM).", "Medical Council of Canada (Canadian Medical Council).", "Royal New Zealand College of General Practitioners (RNZCGP).", "College of Family Physicians of Canada (CCFP certification).", "Royal College of General Practitioners (RCGP), UK.", "General Medical Council (GMC), UK licensing and registration-related examinations, including PLAB.", "Membership of the Royal Colleges of Physicians (MRCP).", "Membership of the Royal College of Emergency Medicine (MRCEM).", "Membership of the Royal College of Paediatrics and Child Health (MRCPCH).", "International family medicine and general practice examinations.", "MD in Family Medicine.", "Master's in Family Medicine.", "Diploma in Family Medicine.", "Urgent care qualifications.", "Other postgraduate, specialist, licensing and professional examinations worldwide."];

function Blurb() {
  return (
    <section aria-labelledby="about-gp-atlas" className="space-y-6">
      <div className="rounded-2xl bg-primary px-6 py-10 text-center text-primary-foreground shadow-lg">
        <p className="text-sm font-bold uppercase tracking-[0.3em] opacity-80" id="about-gp-atlas">About GP Atlas</p>
        <h1 className="mt-2 text-5xl font-extrabold tracking-tight sm:text-6xl">GP ATLAS</h1>
        <p className="mt-4 text-xl font-bold sm:text-2xl">One Stop General &amp; Family Practice. One Stop Postgraduate Medicine.</p>
        <p className="mt-1 text-xl font-bold sm:text-2xl">Look No Further.</p>
        <p className="mt-4 text-lg font-semibold opacity-90">Navigate Medicine. Master Knowledge. Elevate Your Practice.</p>
      </div>
      <p className="text-2xl font-semibold leading-snug text-primary">Why search a thousand sources when everything you need to understand, learn, revise and master medicine is in one place?</p>
      <p>Welcome to GP Atlas — your comprehensive, evidence-based medical learning and professional development companion, designed to take you beyond memorisation towards genuine clinical understanding, sound clinical reasoning and professional excellence.</p>
      <p>Whether you practise in a community clinic, general practice surgery, family medicine centre, urgent care facility, rural or remote setting, hospital or multidisciplinary healthcare environment, GP Atlas brings together the knowledge and skills needed to deliver confident, competent and evidence-based care.</p>
      <p>No matter where you work — a clinic, an urgent care centre or a hospital emergency department, a disaster zone, with troops in the field, with a charity or humanitarian mission, or as a sports club doctor — you will find GP Atlas useful.</p>
      <p>Explore general and family practice in unparalleled depth, alongside the breadth of postgraduate medicine. From common everyday presentations to rare and complex conditions, preventive healthcare, chronic disease management, acute emergencies, diagnostic dilemmas, investigations, therapeutics and specialist knowledge, GP Atlas is your gateway to a comprehensive medical learning experience.</p>
      <p className="rounded-lg bg-muted px-5 py-4 text-center text-xl font-bold text-primary">Learn differently. Think critically. Practise confidently. Excel internationally.</p>
      <h2 className="border-b-2 border-primary/30 pb-2 pt-4 text-3xl font-bold text-primary">Who is GP Atlas for?</h2>
      <ul className="grid gap-2 sm:grid-cols-2">{WHO.map((w) => <li key={w} className="flex gap-2 rounded-lg bg-card p-3 shadow-sm"><span className="shrink-0 font-bold text-sec-green">✓</span><span className="min-w-0">{w}</span></li>)}</ul>
      <h2 className="border-b-2 border-primary/30 pb-2 pt-4 text-3xl font-bold text-primary">What awaits you?</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {CARDS.map(([t, d], i) => (
          <div key={t} className={`rounded-xl border-t-4 bg-card p-5 shadow-sm ${i === 4 ? "sm:col-span-2" : ""} ${["border-primary", "border-sec-green", "border-sec-orange", "border-sec-red"][i % 4]}`}>
            <h3 className="text-lg font-bold text-primary">{i + 1}. {t}</h3>
            <p className="mt-2">{d}</p>
            {i === 4 && <><p className="mt-3 font-semibold text-sec-orange">Prepare for examinations including:</p><ul className="mt-1 grid list-disc gap-x-6 gap-y-1 pl-5 sm:grid-cols-2">{EXAMS.map((e) => <li key={e}>{e}</li>)}</ul></>}
          </div>
        ))}
      </div>
      <h2 className="border-b-2 border-primary/30 pb-2 pt-4 text-3xl font-bold text-primary">Medicine is vast. Your learning doesn&apos;t have to be fragmented.</h2>
      <p>No more jumping between textbooks, websites, guidelines, lecture notes and scattered question banks.</p>
      <p>GP Atlas brings together general and family practice, postgraduate medical education, evidence-based resources, clinical reasoning, examination preparation and professional development under one roof.</p>
      <p>Whether your ambition is to pass your next examination, enter general practice, advance your postgraduate career, improve your everyday clinical performance or expand your medical knowledge, GP Atlas is your companion throughout your professional journey.</p>
      <p className="text-center text-xl font-bold text-sec-red">Don&apos;t just study medicine. Understand it. Question it. Challenge yourself. Master it.</p>
      <div className="rounded-2xl bg-primary px-6 py-8 text-center text-primary-foreground shadow-lg">
        <p className="text-3xl font-extrabold">GP ATLAS</p>
        <p>One Stop General &amp; Family Practice. One Stop Postgraduate Medicine. Look No Further.</p>
        <p className="mt-1 font-semibold">Your Knowledge. Your Confidence. Your Clinical Excellence. Without Borders.</p>
      </div>
    </section>
  );
}

function Foreword() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 text-[17px] leading-relaxed sm:text-lg">
      <Link to="/book" className="text-sm text-muted-foreground hover:underline">← Contents</Link>
      <nav aria-label="On this page" className="my-4 flex flex-wrap gap-2 text-sm font-semibold">
        <a href="#about-gp-atlas" className="rounded-full bg-muted px-4 py-1.5 text-primary hover:bg-secondary">About GP Atlas</a>
        <a href="#foreword" className="rounded-full bg-muted px-4 py-1.5 text-primary hover:bg-secondary">Foreword</a>
        <a href="#how-to-use" className="rounded-full bg-muted px-4 py-1.5 text-primary hover:bg-secondary">How to use</a>
        <a href="#why-book" className="rounded-full bg-muted px-4 py-1.5 text-primary hover:bg-secondary">Why this style</a>
        <a href="#notices" className="rounded-full bg-muted px-4 py-1.5 text-primary hover:bg-secondary">Notices</a>
      </nav>
      <section id="how-to-use" className="mb-6 scroll-mt-4 rounded-xl border-l-4 border-sec-teal bg-card p-5 shadow-sm">
        <h2 className="text-2xl font-bold text-sec-teal">How to use GP Atlas</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6">
          <li><b className="text-primary">Start with the patient's words.</b> Open the Book and choose a chapter, or search for a symptom such as cough, fever or tiredness. Each presentation sheet follows the consultation: history, examination, differentials, investigations, management and safety-netting.</li>
          <li><b className="text-primary">Check if the patient is unwell first.</b> Unstable patients start with ABCDE. Part 2, Emergencies in Primary Care, has the drugs, doses and steps you need at the bedside.</li>
          <li><b className="text-primary">Use the skills chapters.</b> History Taking, Physical Examination, Pathology and Imaging, ECG and GP Aids (calculators and scores) support every sheet.</li>
          <li><b className="text-primary">Go deeper with guides.</b> Clinical Guides and Decision Pathways cover longer topics, both general and by specialty.</li>
          <li><b className="text-primary">Practise for exams.</b> Exam Studio has MCQs, EMQs, KFPs, CCE, OSCE and StAMPS stations, plus a short timed mock exam.</li>
          <li><b className="text-primary">Move around easily.</b> Every sheet has Back to chapter, Book and Previous/Next buttons at the top and bottom.</li>
        </ol>
      </section>
      <section id="why-book" className="mb-6 scroll-mt-4 rounded-xl border-l-4 border-sec-purple bg-card p-5 shadow-sm">
        <h2 className="text-2xl font-bold text-sec-purple">How and why this book style helps you learn</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          <li><b className="text-primary">It follows the consultation.</b> Every sheet runs in the order you see a patient: is the patient unwell, history, examination, differentials, tests, management and safety-netting. Studying in this order trains the steps you use at work.</li>
          <li><b className="text-primary">Same layout, every page.</b> Because each sheet looks alike, you always know where to look, so your effort goes into the medicine.</li>
          <li><b className="text-primary">Starts from the patient's words.</b> Titles such as "I have a cough" teach you to reason from symptoms to causes, as real patients present.</li>
          <li><b className="text-primary">Coloured key words.</b> Bold colours mark symptoms, tests, medicines and warnings so you can scan fast and remember the key points.</li>
          <li><b className="text-primary">Short dot points and tables.</b> Small chunks are easier to read, revise and recall than long paragraphs.</li>
          <li><b className="text-primary">Learn, then test yourself.</b> Read a chapter, then practise in Exam Studio. Recalling answers fixes knowledge far better than re-reading.</li>
          <li><b className="text-primary">Linked like a real book.</b> Chapters with Back, Previous and Next buttons let you read straight through or jump between related topics.</li>
        </ul>
      </section>
      <Blurb />
      <div className="my-12 flex items-center gap-4 text-primary/50" aria-hidden="true"><span className="h-px flex-1 bg-current" />✦<span className="h-px flex-1 bg-current" /></div>
      <article className="space-y-5">
        <h1 id="foreword" className="text-center text-5xl font-extrabold tracking-tight text-primary">Foreword</h1>
        <div className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <p className="first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-bold first-letter:leading-none first-letter:text-primary">General practice is the broadest discipline in medicine. In a single session a GP may assess a febrile infant, adjust insulin for an older person with kidney disease, counsel a young person in distress, complete a workers' compensation certificate and remove a skin cancer. GP Atlas was built to support that breadth: one desktop reference that follows the way a consultation actually unfolds, from the first impression of a well or unwell patient, through a structured history and focused examination, to investigations, management, the domains of general practice and explicit safety-netting.</p>
        <p>Each presentation sheet follows the same layout so that it can be read quickly between patients, and each draws mainly on Australian sources — RACGP guidance, the Australian Journal of General Practice, Therapeutic Guidelines, the Australian Medicines Handbook and the Australian Immunisation Handbook — alongside UK, Canadian and international guidelines where they add value. Exam Studio offers practice in the formats used by the RACGP and ACRRM fellowship examinations, alongside AMC, GMC, Medical Council of Canada, RCGP, RNZCGP and CCFP preparation. These are educational practice resources, not official examination papers or college endorsements.</p>
        <p>We thank the general practitioners, registrars, students and patients whose questions shaped this work, and we welcome your corrections and suggestions.</p>
        <p className="text-right text-lg font-semibold italic text-primary">— The Clinical Team of GP Atlas</p>
        </div>
        <h2 id="notices" className="pt-6 text-3xl font-bold text-primary">Important notices</h2>
        <section className="rounded-xl border-l-4 border-sec-green bg-card p-5 shadow-sm">
          <h3 className="text-xl font-bold text-sec-green">Always improving</h3>
          <p className="mt-2">We are continuously reviewing, editing and improving GP Atlas. Two more parts are in the pipeline and will be added soon.</p>
        </section>
        <section className="rounded-xl border-l-4 border-sec-red bg-card p-5 shadow-sm">
          <h3 className="text-xl font-bold text-sec-red">A work in progress — use your clinical judgement</h3>
          <p className="mt-2">GP Atlas is designed as a one-stop shop for general practitioners, family practitioners and hospital doctors. The app is continuously being developed: content is regularly changed, updated, revised and improved. Every effort is being made to ensure accuracy, but errors or omissions may occur. Always use your best clinical judgement in patient care.</p>
        </section>
        <section className="rounded-xl border-l-4 border-sec-orange bg-card p-5 shadow-sm">
          <h3 className="text-xl font-bold text-sec-orange">Currency of evidence</h3>
          <p className="mt-2">Medical knowledge, guidelines, medicine availability, PBS listings and MBS items change continually. Although care has been taken to reflect evidence current at the time of writing, some content may be out of date by the time you read it. Check recommendations against current primary sources before use.</p>
        </section>
        <section className="rounded-xl border-l-4 border-primary bg-card p-5 shadow-sm">
          <h3 className="text-xl font-bold text-primary">Clinical judgement and local guidelines</h3>
          <p className="mt-2">GP Atlas is an educational aid. It does not replace clinical judgement, the individual circumstances of a patient, or local protocols, pathways and formularies. Always confirm doses, contraindications and interactions with an authoritative current source, and follow your local health service and state or territory requirements.</p>
        </section>
        <section className="rounded-xl border-l-4 border-sec-red bg-card p-5 shadow-sm">
          <h3 className="text-xl font-bold text-sec-red">Procedures</h3>
          <p className="mt-2">Descriptions of practical procedures and skin surgery are not a substitute for training. Perform a procedure only when you have appropriate training, supervision until competent, valid consent, suitable equipment, and the skills and resources to recognise and manage complications — including resuscitation and rescue (for example, anaphylaxis, local anaesthetic toxicity, bleeding or airway compromise) and a clear escalation pathway.</p>
        </section>
        <section className="rounded-xl border-l-4 border-sec-green bg-card p-5 shadow-sm">
          <h3 className="text-xl font-bold text-sec-green">Copyright</h3>
          <p className="mt-2">© 2026 Vita Clinical Education. All rights reserved. The text, sheet layouts, structures, clinical templates, question banks and design patterns in this work are protected. No part may be reproduced, copied, adapted, stored or transmitted in any form, and its patterns and formats may not be imitated, without prior written permission from Vita Clinical Education.</p>
        </section>
      </article>
      <div className="mt-10"><UploadedForeword /></div>
    </main>
  );
}

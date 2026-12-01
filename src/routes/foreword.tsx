import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/foreword")({
  head: () => ({ meta: [{ title: "Foreword – GP Atlas" }, { name: "description", content: "About GP Atlas and the foreword from the Clinical Team, with clinical, procedural and copyright notices." }] }),
  component: Foreword,
});

const WHO = ["Medical students and graduates.", "International Medical Graduates (IMGs).", "General Practitioners and Family Physicians.", "GP registrars and family medicine trainees.", "Doctors preparing for postgraduate and licensing examinations.", "Hospital medical officers and doctors across healthcare settings.", "Experienced clinicians committed to lifelong learning and professional development."];
const CARDS = [["Comprehensive General & Family Practice", "Master the breadth of general and family medicine across all ages, genders, clinical presentations and healthcare settings. From preventive health and screening to acute care, chronic disease, mental health, paediatrics, women's health, men's health, geriatrics, emergency medicine and complex multimorbidity."], ["Postgraduate Medical Knowledge", "Explore medical specialties and subspecialties in depth, with structured learning resources covering foundational sciences, pathophysiology, diagnosis, investigations, interpretation, treatment and advanced clinical concepts."], ["Evidence-Based Medicine", "Learn through contemporary clinical guidelines, peer-reviewed research, authoritative medical references and internationally recognised best-practice recommendations."], ["Understand, Don't Just Memorise", "Build genuine understanding through detailed explanations, clinical reasoning, differential diagnoses, diagnostic algorithms, management pathways, practical examples and clinical pearls."], ["Examination Preparation Without Borders", "Challenge yourself with extensive, realistic and progressively demanding examination material, including MCQs, EMQs, KFPs, CCEs, clinical cases and complex problem-solving exercises."], ["Real-World Clinical Application", "Bridge the gap between textbook knowledge and everyday practice. Develop expertise in history-taking, physical examination, diagnostic reasoning, investigations, treatment decisions, referrals, safety-netting and continuity of care."], ["Clinical Cases & Diagnostic Challenges", "Work through realistic scenarios, challenging presentations, diagnostic puzzles and complex patient cases. Learn to recognise patterns, identify red flags, avoid diagnostic pitfalls and make sound clinical decisions."], ["Lifelong Learning & Professional Development", "Keep your knowledge current, identify learning gaps, explore emerging evidence and continually refine your clinical skills."]] as const;
const EXAMS = ["Australian Medical Council (AMC).", "Royal Australian College of General Practitioners (RACGP).", "Australian College of Rural and Remote Medicine (ACRRM).", "Royal College of General Practitioners (RCGP), UK.", "General Medical Council (GMC), UK licensing and registration-related examinations, including PLAB.", "Membership of the Royal Colleges of Physicians (MRCP).", "Membership of the Royal College of Emergency Medicine (MRCEM).", "Membership of the Royal College of Paediatrics and Child Health (MRCPCH).", "International family medicine and general practice examinations.", "Other postgraduate, specialist, licensing and professional examinations worldwide."];

function Blurb() {
  return (
    <section aria-labelledby="about-gp-atlas" className="sheet mt-3 space-y-5 leading-relaxed">
      <p className="text-sm font-bold uppercase tracking-wide text-sec-orange" id="about-gp-atlas">About GP Atlas</p>
      <h1 className="sheet-title text-5xl">GP ATLAS</h1>
      <p className="text-xl font-bold text-primary">One Stop General &amp; Family Practice. One Stop Postgraduate Medicine.<br />Look No Further.</p>
      <p className="font-semibold text-sec-green">Navigate Medicine. Master Knowledge. Elevate Your Practice.</p>
      <p>Why search a thousand sources when everything you need to understand, learn, revise and master medicine is in one place?</p>
      <p>Welcome to GP Atlas — your comprehensive, evidence-based medical learning and professional development companion, designed to take you beyond memorisation towards genuine clinical understanding, sound clinical reasoning and professional excellence.</p>
      <p>Whether you practise in a community clinic, general practice surgery, family medicine centre, urgent care facility, rural or remote setting, hospital or multidisciplinary healthcare environment, GP Atlas brings together the knowledge and skills needed to deliver confident, competent and evidence-based care.</p>
      <p>Explore general and family practice in unparalleled depth, alongside the breadth of postgraduate medicine. From common everyday presentations to rare and complex conditions, preventive healthcare, chronic disease management, acute emergencies, diagnostic dilemmas, investigations, therapeutics and specialist knowledge, GP Atlas is your gateway to a comprehensive medical learning experience.</p>
      <p className="font-bold text-primary">Learn differently. Think critically. Practise confidently. Excel internationally.</p>
      <h2 className="text-2xl font-bold text-primary">Who is GP Atlas for?</h2>
      <ul className="list-disc space-y-1 pl-6">{WHO.map((w) => <li key={w}>{w}</li>)}</ul>
      <h2 className="text-2xl font-bold text-primary">What awaits you?</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {CARDS.map(([t, d], i) => (
          <div key={t} className="rounded-md border bg-card p-3">
            <h3 className="font-bold text-sec-green">{i + 1}. {t}</h3>
            <p className="mt-1 text-sm">{d}</p>
            {i === 4 && <><p className="mt-2 text-sm font-semibold">Prepare for examinations including:</p><ul className="list-disc pl-5 text-sm">{EXAMS.map((e) => <li key={e}>{e}</li>)}</ul></>}
          </div>
        ))}
      </div>
      <h2 className="text-2xl font-bold text-primary">Medicine is vast. Your learning doesn&apos;t have to be fragmented.</h2>
      <p>No more jumping between textbooks, websites, guidelines, lecture notes and scattered question banks.</p>
      <p>GP Atlas brings together general and family practice, postgraduate medical education, evidence-based resources, clinical reasoning, examination preparation and professional development under one roof.</p>
      <p>Whether your ambition is to pass your next examination, enter general practice, advance your postgraduate career, improve your everyday clinical performance or expand your medical knowledge, GP Atlas is your companion throughout your professional journey.</p>
      <p className="font-bold text-sec-red">Don&apos;t just study medicine. Understand it. Question it. Challenge yourself. Master it.</p>
      <div className="rounded-md bg-primary p-4 text-center text-primary-foreground">
        <p className="text-2xl font-bold">GP ATLAS</p>
        <p>One Stop General &amp; Family Practice. One Stop Postgraduate Medicine. Look No Further.</p>
        <p className="mt-1 font-semibold">Your Knowledge. Your Confidence. Your Clinical Excellence. Without Borders.</p>
      </div>
    </section>
  );
}

function Foreword() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/book" className="text-sm text-muted-foreground hover:underline">← Contents</Link>
      <Blurb />
      <hr className="my-8 border-t-2" />
      <article className="sheet space-y-5 leading-relaxed">
        <h1 className="sheet-title text-4xl">Foreword</h1>
        <p>General practice is the broadest discipline in medicine. In a single session a GP may assess a febrile infant, adjust insulin for an older person with kidney disease, counsel a young person in distress, complete a workers' compensation certificate and remove a skin cancer. GP Atlas was built to support that breadth: one desktop reference that follows the way a consultation actually unfolds, from the first impression of a well or unwell patient, through a structured history and focused examination, to investigations, management, the domains of general practice and explicit safety-netting.</p>
        <p>Each presentation sheet follows the same layout so that it can be read quickly between patients, and each draws mainly on Australian sources — RACGP guidance, the Australian Journal of General Practice, Therapeutic Guidelines, the Australian Medicines Handbook and the Australian Immunisation Handbook — alongside UK, Canadian and international guidelines where they add value. Exam Studio offers practice in the formats used by the RACGP and ACRRM fellowship examinations.</p>
        <p>We thank the general practitioners, registrars, students and patients whose questions shaped this work, and we welcome your corrections and suggestions.</p>
        <p className="font-semibold">— The Clinical Team of GP Atlas</p>

        <h2 className="text-2xl font-bold text-primary">Currency of evidence</h2>
        <p>Medical knowledge, guidelines, medicine availability, PBS listings and MBS items change continually. Although care has been taken to reflect evidence current at the time of writing, some content may be out of date by the time you read it. Many sheets are marked <b>“AI-drafted, unreviewed”</b>; these have not yet had full clinical review and must be checked against current primary sources before use.</p>

        <h2 className="text-2xl font-bold text-primary">Clinical judgement and local guidelines</h2>
        <p>GP Atlas is an educational aid. It does not replace clinical judgement, the individual circumstances of a patient, or local protocols, pathways and formularies. Always confirm doses, contraindications and interactions with an authoritative current source, and follow your local health service and state or territory requirements.</p>

        <h2 className="text-2xl font-bold text-primary">Procedures</h2>
        <p>Descriptions of practical procedures and skin surgery are not a substitute for training. Perform a procedure only when you have appropriate training, supervision until competent, valid consent, suitable equipment, and the skills and resources to recognise and manage complications — including resuscitation and rescue (for example, anaphylaxis, local anaesthetic toxicity, bleeding or airway compromise) and a clear escalation pathway.</p>

        <h2 className="text-2xl font-bold text-primary">Copyright</h2>
        <p>© GP Atlas. All rights reserved. The text, sheet layouts, structures, clinical templates, question banks and design patterns in this work are protected. No part may be reproduced, copied, adapted, stored or transmitted in any form, and its patterns and formats may not be imitated, without prior written permission from the GP Atlas team.</p>
      </article>
    </main>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/foreword")({
  head: () => ({ meta: [{ title: "Foreword – GP Atlas" }, { name: "description", content: "Foreword from the Clinical Team of GP Atlas, with clinical, procedural and copyright notices." }] }),
  component: Foreword,
});

function Foreword() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/book" className="text-sm text-muted-foreground hover:underline">← Contents</Link>
      <article className="sheet mt-3 space-y-5 leading-relaxed">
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

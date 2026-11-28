import { Callout, Email, LegalPage, P, PageLink, Phone, Site, Table, UL, WhatsApp, type LegalSection } from "./LegalPrimitives";

const secLink = (id: string, label: string) => (
  <a href={`#${id}`} className="text-[#8A6E58] underline underline-offset-2 decoration-[#D9CBBE] hover:text-[#222222]">
    {label}
  </a>
);

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <>
        <P>
          WHY NOT YOU (হোয়াই নট ইউ) is a psychology services organisation registered in Bangladesh as a sole
          proprietorship under e-Trade Licence No. TRAD/DNCC/012499/2026, issued by Dhaka North City Corporation and
          valid until 30 June 2027. The proprietor is Roksana Sultana. Our professional services are provided by
          qualified psychologists and counsellors.
        </P>
        <P>
          WHY NOT YOU decides how and why your personal information is used, which makes us the data controller (data
          fiduciary) for the information described in this policy.
        </P>
        <Table
          head={["Contact", "Details"]}
          rows={[
            ["Registered office", "Plot 21, Avenue 1, Block F, Section 2, Mirpur, Dhaka 1216, Bangladesh"],
            ["Email (privacy and general)", <Email />],
            ["Phone", <Phone />],
            ["WhatsApp", <WhatsApp />],
            ["Website", <Site />],
          ]}
        />
        <P>
          For any question about your data, write to us with the subject line "Privacy request". The person responsible
          for data protection at WHY NOT YOU will answer.
        </P>
      </>
    ),
  },
  {
    id: "what-this-covers",
    title: "What this policy covers",
    body: (
      <>
        <P>
          This policy applies to everyone who visits whynotyoupsy.com or uses any WHY NOT YOU service, in Bangladesh or
          abroad.
        </P>
        <P>
          It covers online psychological tests and questionnaires and their reports; intelligence and aptitude
          assessments; selection and recruitment assessments that organisations buy for candidates and employees; online
          and in-person counselling; art therapy sessions and psychology workshops; articles, awareness posts and the New
          Generation pages; and messages you send us by email, phone, WhatsApp or social media.
        </P>
        <P>
          It does not cover other websites that we link to, including our payment partner's pages. Those have their own
          policies.
        </P>
      </>
    ),
  },
  {
    id: "commitments",
    title: "Our commitments in short",
    body: (
      <Table
        head={["We promise", "What it means for you"]}
        rows={[
          [
            "Consent before every service",
            "Before any test, assessment, session or workshop, we tell you what we will collect and ask for your consent. We record that consent.",
          ],
          [
            "Your test answers are not kept",
            "Your answers to an online questionnaire are used to produce your report and are then deleted. We do not keep a copy of your answers.",
          ],
          [
            "Reports are kept for one year",
            "Your report is kept for one year so that you can view or download it again, then permanently deleted. You may ask us to delete it sooner.",
          ],
          [
            "No card details reach us",
            "Payments are processed by SSLCOMMERZ. We never see or store your card number, PIN, OTP or wallet password.",
          ],
          [
            "We never sell your data",
            "We do not sell, rent or trade personal information, and we never use psychological information for advertising.",
          ],
          [
            "Children only with a parent",
            "Information about anyone under 18 is collected only with the consent and participation of a parent or legal guardian.",
          ],
          [
            "Confidentiality has stated limits",
            <>
              What you share stays within the professional team serving you, except in the safety and legal situations
              described in {secLink("confidentiality", "section 9")}.
            </>,
          ],
        ]}
      />
    ),
  },
  {
    id: "information-we-collect",
    title: "Information we collect",
    body: (
      <>
        <P>We collect only what each service needs. The table lists every category.</P>
        <Table
          head={["Service or activity", "What we collect", "Where it comes from"]}
          rows={[
            [
              "Account and booking",
              "Name, email address, phone number, age or date of birth when a service is age-specific, preferred language",
              "You",
            ],
            [
              "Online tests and questionnaires",
              "Your answers (deleted once your report is generated), the report, the date taken, and your consent record",
              "You",
            ],
            [
              "Intelligence and aptitude assessments",
              "Age band, your answers (deleted once scored), your score and report",
              "You, or your parent or guardian for a child",
            ],
            [
              "Selection and recruitment",
              "Candidate name, email, job level, consent record, assessment results and report; the organisation's name, contact person and billing details",
              "The candidate and the organisation",
            ],
            [
              "Counselling",
              "Contact details, the concern you choose to describe, session dates, the counsellor's brief session notes, consent records",
              "You",
            ],
            [
              "Art therapy and workshops",
              "Participant name, contact details, workshop chosen, attendance, any accessibility needs you tell us, photos only with written permission",
              "You or the organisation that books",
            ],
            [
              "Payments",
              "Transaction ID, amount, date, payment method type and status. Card numbers, PINs, OTPs and wallet passwords are never received by us",
              "SSLCOMMERZ",
            ],
            ["Messages", "The content of emails, WhatsApp and social media messages you send us, and our replies", "You"],
            [
              "Website use",
              <>
                IP address, browser and device type, pages visited, time of visit, cookies described in{" "}
                {secLink("cookies", "section 18")}
              </>,
              "Your browser",
            ],
          ]}
        />
        <P>
          We do not ask for your national ID number, religion, political views, caste, sexual life or biometric data, and
          we ask you not to send them to us.
        </P>
      </>
    ),
  },
  {
    id: "psychological-health-information",
    title: "Psychological and health information",
    body: (
      <>
        <P>
          Your answers to psychological questionnaires, your test reports, anything you share in counselling, and
          information about a child's development or behaviour are psychological and health information. We treat all of
          it as sensitive personal data. That means:
        </P>
        <UL
          items={[
            <>
              We collect it only with your explicit consent, given separately for each service, except in the emergency
              described in {secLink("confidentiality", "section 9")}.
            </>,
            "Only the professionals directly serving you can see it. Administrative and technical staff cannot read reports or session notes, except where needed to fix a technical fault, and then under a duty of confidentiality.",
            "It is never used for marketing, advertising, profiling for commercial purposes, or training artificial intelligence models.",
            <>
              It is never shared with an employer, school, family member or any other person without your written consent,
              except as {secLink("confidentiality", "section 9")} allows.
            </>,
            "Our tests describe patterns in your answers. They are not a medical or psychiatric diagnosis, and a report alone should not be used to make a diagnosis or a treatment decision.",
          ]}
        />
      </>
    ),
  },
  {
    id: "purposes-legal-basis",
    title: "Why we use your information and our legal basis",
    body: (
      <Table
        head={["Purpose", "Legal basis"]}
        rows={[
          [
            "Providing a test, assessment, report, session or workshop you asked for",
            "Your consent, and the contract between you and us",
          ],
          ["Processing psychological and health information", "Your explicit consent"],
          [
            "Taking payment, issuing receipts and handling refunds",
            "The contract, and our legal duty to keep financial records",
          ],
          ["Answering your messages and booking requests", "Your consent and our contract"],
          ["Protecting someone from serious and imminent harm", "Protecting a person's life or safety (vital interests)"],
          [
            "Keeping the website secure and preventing fraud",
            "Our legitimate interest in a safe service, balanced against your rights",
          ],
          ["Complying with a court order or a lawful request from an authority", "Legal obligation"],
          ["Sending news about services or workshops", "Your separate consent, which you can withdraw at any time"],
        ]}
      />
    ),
  },
  {
    id: "consent",
    title: "How consent works",
    body: (
      <>
        <P>
          Before every service we show a short consent statement that explains what will be collected, why, who will see
          it and how long it is kept. You give consent by ticking a box that is never pre-ticked, or in writing for
          in-person services.
        </P>
        <P>
          For each consent we record the date and time, the service, the version of the consent statement and, for a
          child, the name of the consenting parent or guardian. We keep this record as long as the information it covers,
          and for at least the period the law requires us to show that consent was given.
        </P>
        <P>
          You can withdraw consent at any time by writing to <Email />. Withdrawal stops future use. It does not undo use
          that already took place, such as a report already generated, but you may then ask us to delete that report.
        </P>
      </>
    ),
  },
  {
    id: "children",
    title: "Children and young people",
    body: (
      <>
        <P>Anyone under 18 is a child under this policy, in line with Bangladesh law.</P>
        <P>
          A child's information is collected only with the consent of a parent or legal guardian, and that parent or
          guardian takes part in the service. For online tests and intelligence assessments of children, the parent or
          guardian creates the booking, gives consent before the test begins, and receives the report. For counselling, a
          parent or guardian gives consent for the first session and is told how sessions will work.
        </P>
        <P>
          We also explain the service to the child in words suited to their age and respect a child who does not want to
          continue. We do not collect more about a child than the service needs, and we never use a child's information or
          image in publicity.
        </P>
        <P>If we learn that we hold a child's information without a parent's or guardian's consent, we delete it.</P>
        <P>
          In counselling with adolescents, we keep what the young person says private from parents where that is safe and
          helpful, and we agree this with the parent at the start. We will always tell a parent, guardian or the
          authorities when a child is at risk of serious harm, as {secLink("confidentiality", "section 9")} explains.
        </P>
      </>
    ),
  },
  {
    id: "confidentiality",
    title: "Confidentiality and its limits",
    body: (
      <>
        <P>
          Everything you share with our psychologists and counsellors is confidential. We disclose it without your consent
          only when:
        </P>
        <UL
          items={[
            "there is a serious and imminent risk to your life or safety, or to someone else's, and disclosure is needed to prevent harm. We will contact emergency services (999) or a person you have named;",
            "a child or vulnerable adult is being abused or is at risk of abuse;",
            "a court or an authority legally requires it, and then only what is required;",
            "you ask us to share it, in writing.",
          ]}
        />
        <P>Where it is safe, we will tell you before we disclose and explain why.</P>
        <Callout title="Not an emergency service">
          <P>
            WHY NOT YOU is not an emergency service. If you or someone else is in immediate danger, call{" "}
            <strong>999</strong>. Child Helpline <strong>1098</strong> and the National Helpline <strong>109</strong> for
            violence against women and children are free.
          </P>
        </Callout>
      </>
    ),
  },
  {
    id: "online-tests",
    title: "Online psychological tests and intelligence assessments",
    body: (
      <>
        <P>
          When you take an online test, your answers are scored by our system and used to generate your report. Once the
          report is generated, your individual answers are permanently deleted from our systems. We keep:
        </P>
        <UL
          items={[
            "the report, for one year from the date it is generated, so that you can view or download it again;",
            <>the consent record and payment record, as {secLink("retention", "section 19")} explains.</>,
          ]}
        />
        <P>After one year the report is permanently deleted. You may ask us to delete it earlier.</P>
        <P>
          Research use is always optional. Some of our questionnaires are new Bangla instruments that need research to
          confirm their accuracy. We will only keep your answers for that research if you tick a separate, optional
          research consent box. If you do, your answers are stored without your name, email or phone number, cannot be
          linked back to you, and are used only for statistical analysis of the questionnaire. Saying no makes no
          difference to your report or the service you receive.
        </P>
        <P>
          Intelligence and aptitude test results describe how you performed on one test on one day. They are not a measure
          of your worth, and we never publish or share individual results.
        </P>
      </>
    ),
  },
  {
    id: "selection-recruitment",
    title: "Selection and recruitment assessments",
    body: (
      <>
        <P>
          Organisations buy our selection and recruitment assessments for job candidates and employees. Each assessment
          involves three parties, and each has stated rights and duties.
        </P>
        <Table
          head={["Party", "What happens"]}
          rows={[
            [
              "The candidate",
              "Is told before starting which organisation requested the assessment, what it measures, who will see the results and how long they are kept, and gives consent. A candidate may decline. The candidate may ask us for a copy of their own report.",
            ],
            [
              "The organisation",
              "Receives the report only for the candidates it nominated. It agrees in writing to use the report only for the stated selection or development purpose, to keep it confidential, not to pass it to anyone else, and to delete it when no longer needed.",
            ],
            [
              "WHY NOT YOU",
              "Delivers and scores the assessment, deletes the candidate's individual answers after the report is generated, keeps the report for one year, and records the consent of the candidate and the agreement of the organisation.",
            ],
          ]}
        />
        <P>
          Our assessment reports are one source of information. They must not be the only basis for hiring, promotion,
          dismissal or any other employment decision, and organisations agree to combine them with interviews and other
          evidence. Our assessments do not ask about religion, ethnicity, political opinion, marital plans, pregnancy or
          health conditions, and reports must not be used to discriminate on any of these grounds.
        </P>
        <P>
          Scope, fees, number of candidates, delivery date and data handling are set out in a written agreement or
          confirmed order with the organisation before the assessment begins, and every later change is confirmed in
          writing. Where a candidate disputes a result, we review the scoring with the candidate and the organisation; we
          do not disclose test items or scoring keys, which are protected to keep the assessments valid.
        </P>
      </>
    ),
  },
  {
    id: "counselling",
    title: "Counselling",
    body: (
      <>
        <P>
          Counselling takes place online by video or phone, or in person. Before the first session you receive the
          counsellor's name and qualifications, the fee, the session length, the cancellation terms and an explanation of
          confidentiality and its limits, and you give consent.
        </P>
        <P>
          Sessions are never audio or video recorded unless you give separate written consent for a specific purpose, such
          as supervised training. Your counsellor keeps brief written session notes to provide safe continuing care.
          Session notes are kept for one year after your last session, then permanently deleted, unless a law requires us
          to keep them longer or you ask us in writing to keep them for your continuing care.
        </P>
        <P>
          For online sessions, find a private place, use your own device and a secure connection. We use video platforms
          with encrypted calls and never share the session link publicly. Changes to an appointment, its fee or its format
          are agreed with you and confirmed in writing by email or WhatsApp.
        </P>
      </>
    ),
  },
  {
    id: "art-therapy-workshops",
    title: "Art therapy sessions and workshops",
    body: (
      <>
        <P>
          For workshops on stress, parenting, leadership, mindfulness, art therapy and other psychological topics, we
          collect the registration details listed in {secLink("information-we-collect", "section 4")}. Fees may be paid
          online through SSLCOMMERZ, or in person or by agreed transfer after a phone conversation, and every payment
          receives a written confirmation.
        </P>
        <P>
          Artwork made in art therapy belongs to the person who made it. We photograph artwork or participants only with
          written permission, and we never publish a photo in which a participant can be identified without separate
          written consent. Children's faces are never published.
        </P>
        <P>
          Participants in group sessions are asked to keep what others share in the group confidential. We cannot
          guarantee that every participant will, and we tell participants this at the start.
        </P>
        <P>
          Where an organisation books a workshop, the agenda, number of participants, fee, venue and date are agreed in
          writing before the workshop, and the organisation receives only attendance records and, if agreed, an anonymous
          summary of feedback.
        </P>
      </>
    ),
  },
  {
    id: "articles-new-generation",
    title: "Articles, awareness posts and the New Generation pages",
    body: (
      <>
        <P>
          Our articles and posts are written for education and awareness, not as treatment advice for any individual. We
          never publish a client's story, words, image or case details in a way that could identify them. Where we use a
          real experience, we obtain written consent and change identifying details. Statistics and research findings in
          our articles are cited to their sources.
        </P>
        <P>
          Comments on our website and social media pages are public. Please do not share personal health information in a
          public comment; we may hide such comments to protect you and will offer a private channel instead.
        </P>
      </>
    ),
  },
  {
    id: "payments",
    title: "Payments",
    body: (
      <>
        <P>
          Online payments are processed by SSLCOMMERZ, operated by Software Shop Limited, a licensed payment gateway in
          Bangladesh that is certified to the Payment Card Industry Data Security Standard (PCI DSS). When you pay by card,
          mobile wallet or internet banking, you enter your payment details on the SSLCOMMERZ payment page, not on our
          website.
        </P>
        <P>
          We receive from SSLCOMMERZ only the transaction ID, amount, date, payment method type and whether the payment
          succeeded. We never receive or store your card number, expiry date, CVV, PIN, OTP or wallet password. No one from
          WHY NOT YOU will ever ask you for them; if someone does, do not share them and tell us.
        </P>
        <P>
          All prices are shown in Bangladesh Taka (BDT) before you pay, and include any applicable VAT unless stated
          otherwise. A service is confirmed only when the payment succeeds, and you receive a confirmation by email.
          Cancellations and refunds follow our Refund Policy at{" "}
          <PageLink to="/refunds">whynotyoupsy.com/refunds</PageLink>, and our Terms of Service at{" "}
          <PageLink to="/terms">whynotyoupsy.com/terms</PageLink> set out the conditions of each service.
        </P>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share information with",
    body: (
      <>
        <P>
          We share personal information only with the service providers we need to run WHY NOT YOU, only as much as each
          needs, and under contracts or terms that require them to protect it.
        </P>
        <Table
          head={["Provider", "Purpose", "What they receive"]}
          rows={[
            [
              "Hostinger (server located in Kuala Lumpur, Malaysia)",
              "Hosting the website, database and reports",
              "Information stored on the website",
            ],
            ["SSLCOMMERZ (Software Shop Limited, Bangladesh)", "Processing payments", "Payment and transaction details"],
            [
              "Google (Gmail)",
              "Email",
              "Messages you send us and our replies, including report delivery",
            ],
            ["Meta (WhatsApp, Facebook)", "Messages and our public pages", "Messages you send us there"],
            ["Cloudinary", "Storing images used in tests and on the website", "Test images; no personal information"],
            ["Video call platform used for a session", "Online counselling", "Your name or display name and the call"],
          ]}
        />
        <P>
          We also share information when the law requires it, when {secLink("confidentiality", "section 9")} applies, or
          when you ask us to. If WHY NOT YOU is ever transferred to another owner, your information will move only under
          this policy or with your consent.
        </P>
        <P>We never sell, rent or trade personal information, and we never share it with advertisers.</P>
      </>
    ),
  },
  {
    id: "international-transfers",
    title: "International transfers",
    body: (
      <P>
        Our website server is located in Malaysia, and some of our providers process information in other countries,
        including the United States. When information leaves Bangladesh, we use only providers that apply recognised
        security and confidentiality protections, we transfer only what the service needs, and we follow the conditions of
        the Personal Data Protection Act, 2026 and any rules made under it. You may ask us for a summary of the safeguards
        for any transfer.
      </P>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and analytics",
    body: (
      <>
        <P>
          Our website uses essential cookies to keep you signed in, remember your language and keep payments secure. These
          cannot be switched off because the site does not work without them.
        </P>
        <P>
          Where we use analytics or advertising measurement tools, such as Google Analytics or the Meta Pixel, they are
          switched on only after you agree through the cookie notice, and they are never active on test, assessment,
          report or counselling pages. You can change your choice at any time from the cookie notice or your browser
          settings.
        </P>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep information",
    body: (
      <>
        <Table
          head={["Information", "How long we keep it"]}
          rows={[
            ["Your answers to online questionnaires and assessments", "Deleted as soon as your report is generated"],
            [
              "Optional anonymous research answers (only with research consent)",
              "Until the research on that questionnaire is complete; they cannot be linked to you",
            ],
            ["Test, assessment and selection reports", "One year from the date generated, then permanently deleted"],
            [
              "Counselling session notes",
              "One year after your last session, unless law requires longer or you ask us to keep them",
            ],
            [
              "Consent records",
              "As long as the information they cover, and at least as long as the law requires us to prove consent",
            ],
            ["Payment and invoice records", "The period required by Bangladesh tax and accounting law"],
            ["Messages and booking details", "One year after the service ends"],
            ["Website security logs", "Up to 90 days, unless needed to investigate a security incident"],
          ]}
        />
        <P>When a period ends, we delete the information or make it permanently anonymous.</P>
      </>
    ),
  },
  {
    id: "security",
    title: "How we protect information",
    body: (
      <>
        <P>We protect personal information with technical and organisational measures suited to its sensitivity:</P>
        <UL
          items={[
            "all traffic to whynotyoupsy.com is encrypted with TLS (HTTPS);",
            "administrative areas require individual sign-in, and staff receive access only to what their role needs;",
            "reports and session notes are visible only to the professionals serving you;",
            "everyone who works with us is bound by a confidentiality duty;",
            "systems are updated regularly and backed up securely, and backups follow the same retention periods.",
          ]}
        />
        <P>No system is completely secure. If you believe your information has been put at risk, contact us immediately.</P>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "Your rights",
    body: (
      <>
        <P>You have the following rights over your personal information. A parent or guardian exercises them for a child.</P>
        <Table
          head={["Right", "What you can ask"]}
          rows={[
            ["Access", "Whether we hold information about you, and a copy of it"],
            ["Portability", "Your report and other information you gave us, in a common electronic format"],
            ["Correction", "That we correct or complete inaccurate information"],
            ["Deletion", "That we delete your information, including your report, before the end of its retention period"],
            ["Withdraw consent", "That we stop using information you consented to"],
            ["Objection and restriction", "That we stop or limit a particular use while a concern is resolved"],
            ["Human review", "That a psychologist reviews a report that was generated automatically"],
            [
              "Complaint",
              "To complain to us and to the data protection authority in Bangladesh, or the authority in your own country",
            ],
          ]}
        />
        <P>
          Send your request to <Email /> with the subject "Privacy request". To protect you, we may ask you to confirm
          your identity before acting. We reply within 30 days and do not charge for reasonable requests. If we cannot meet
          a request, for example because the law requires us to keep a payment record, we will tell you why.
        </P>
        <P>
          If you live in the European Union, the United Kingdom or another country with its own data protection law, you
          have the rights that law gives you, and we will honour them.
        </P>
      </>
    ),
  },
  {
    id: "automated-reports-ai",
    title: "Automated reports and artificial intelligence",
    body: (
      <>
        <P>
          Test and assessment reports are generated automatically from your answers using fixed scoring rules set by our
          psychologists. These reports describe results; they do not make decisions about you. For selection assessments,
          the decision always rests with the organisation and must be made by people, as{" "}
          {secLink("selection-recruitment", "section 11")} explains. You may ask for any report to be reviewed by a
          psychologist.
        </P>
        <P>
          We use AI tools to help our team draft replies to messages, plan posts and prepare documents. A member of our
          team is responsible for every message we send. If you ask whether you are speaking with a person or an automated
          assistant, we will tell you truthfully, and you can always ask to speak with a person. Psychological information
          from tests, reports and counselling is never entered into AI tools for training, and never used by AI to make
          decisions about you.
        </P>
      </>
    ),
  },
  {
    id: "data-breach",
    title: "If a data breach happens",
    body: (
      <P>
        If a breach is likely to put your rights or safety at risk, we will notify the data protection authority as the law
        requires and tell you without undue delay, explaining what happened, what information was affected, what we are
        doing and what you can do.
      </P>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <P>
        We will update this policy when our services or the law change. The date at the top shows the latest version. For
        significant changes, especially any change to how psychological information is used, we will notify you by email
        or a notice on the website before the change takes effect, and ask for fresh consent where the law requires.
      </P>
    ),
  },
  {
    id: "contact-complaints",
    title: "Contact, complaints and governing law",
    body: (
      <>
        <P>
          Write to <Email />, call <Phone />, message us on WhatsApp at <WhatsApp />, or write to WHY NOT YOU, Plot 21,
          Avenue 1, Block F, Section 2, Mirpur, Dhaka 1216, Bangladesh. We acknowledge complaints within 3 working days and
          aim to resolve them within 30 days.
        </P>
        <P>
          If you are not satisfied with our answer, you may complain to the data protection authority established under
          the Personal Data Protection Act, 2026. This policy is governed by the laws of Bangladesh, and the courts of
          Dhaka have jurisdiction, without removing any protection that the law of your own country gives you.
        </P>
      </>
    ),
  },
  {
    id: "laws-standards",
    title: "Laws and standards this policy follows",
    body: (
      <>
        <Table
          head={["Law or standard", "How it applies"]}
          rows={[
            [
              "Personal Data Protection Act, 2026 (Act No. 63 of 2026), Bangladesh, which replaced the Personal Data Protection Ordinance, 2025",
              "Consent, sensitive data, children's data, rights, cross-border transfers, breach notification and retention",
            ],
            ["Children Act, 2013, Bangladesh", "Definition of a child as a person under 18; the child's best interest"],
            [
              "Mental Health Act, 2018, Bangladesh",
              "Confidentiality and dignity of people receiving mental health care",
            ],
            [
              "Consumer Rights Protection Act, 2009, Bangladesh",
              "Clear prices, honest service descriptions and fair treatment of paying clients",
            ],
            [
              "Local Government (City Corporation) Act, 2009, Bangladesh",
              "Basis of our e-Trade Licence from Dhaka North City Corporation",
            ],
            [
              "EU General Data Protection Regulation (Regulation (EU) 2016/679)",
              "Rights of users in the European Union",
            ],
            ["UN Convention on the Rights of the Child, 1989", "Children's privacy and best interests"],
            [
              "American Psychological Association, Ethical Principles of Psychologists and Code of Conduct",
              "Confidentiality, informed consent, assessment and record keeping",
            ],
            [
              "International Test Commission, Guidelines on Computer-Based and Internet-Delivered Testing",
              "Security and fair use of online tests",
            ],
            [
              "Payment Card Industry Data Security Standard (PCI DSS), through SSLCOMMERZ",
              "Protection of card payment data",
            ],
          ]}
        />
        <P>
          If this policy and the law differ, the law prevails, and we will apply whichever gives you greater protection
          where the law allows.
        </P>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      lastUpdated="15 November 2026"
      intro={
        <P>
          This policy explains what personal information WHY NOT YOU collects when you use whynotyoupsy.com and our
          services, why we collect it, how long we keep it, who can see it, and what control you have over it.
          Psychological information is among the most personal information a person can share, so we hold ourselves to the
          strictest rule in each case: we ask before we collect, we collect only what a service needs, and we keep it no
          longer than this policy says.
        </P>
      }
      sections={sections}
    />
  );
}

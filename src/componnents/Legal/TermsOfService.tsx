import { Callout, Email, LegalPage, P, PageLink, Phone, Site, Table, UL, WhatsApp, type LegalSection } from "./LegalPrimitives";

const sections: LegalSection[] = [
  {
    id: "about-us",
    title: "About us",
    body: (
      <>
        <P>
          WHY NOT YOU (হোয়াই নট ইউ) is a psychology services organisation registered in Bangladesh as a sole
          proprietorship under e-Trade Licence No. TRAD/DNCC/012499/2026, issued by Dhaka North City Corporation. The
          proprietor is Roksana Sultana. Our registered office is at Plot 21, Avenue 1, Block F, Section 2, Mirpur, Dhaka
          1216, Bangladesh. You can reach us at <Email /> or <Phone />.
        </P>
        <P>
          In these Terms, "we", "us" and "our" mean WHY NOT YOU. "You" means the person using the website or a service,
          and includes an organisation where an organisation buys a service.
        </P>
      </>
    ),
  },
  {
    id: "other-documents",
    title: "Other documents that form part of these Terms",
    body: (
      <>
        <Table
          head={["Document", "What it covers", "Where to find it"]}
          rows={[
            [
              <PageLink to="/privacy">Privacy Policy</PageLink>,
              "How we collect, use, keep and protect personal information",
              <PageLink to="/privacy">whynotyoupsy.com/privacy</PageLink>,
            ],
            [
              <PageLink to="/refunds">Refund Policy</PageLink>,
              "Cancellations, refunds and how to request them",
              <PageLink to="/refunds">whynotyoupsy.com/refunds</PageLink>,
            ],
            [
              "Service details and consent statements",
              "The description, price, duration and consent text shown for each service before you book or begin",
              "On each service page",
            ],
            [
              "Written agreements with organisations",
              "Scope, fees and delivery for selection and recruitment assessments and organisational workshops",
              "Agreed with the organisation",
            ],
          ]}
        />
        <P>
          If a written agreement with an organisation conflicts with these Terms, the written agreement applies to that
          organisation's service.
        </P>
      </>
    ),
  },
  {
    id: "our-services",
    title: "Our services",
    body: (
      <>
        <P>
          We provide online psychological tests and questionnaires with reports; intelligence and aptitude assessments;
          selection and recruitment assessments for organisations; online and in-person counselling; art therapy
          sessions; psychology workshops for individuals and organisations; and articles and awareness content. The
          details of each service, including its price, are shown on the website before you book or pay.
        </P>
        <P>
          We may add, change or withdraw a service. If we withdraw a service you have already paid for and not received,
          we will refund you in full under our <PageLink to="/refunds">Refund Policy</PageLink>.
        </P>
      </>
    ),
  },
  {
    id: "what-our-services-are-not",
    title: "What our services are not",
    body: (
      <>
        <P>Please read this section carefully.</P>
        <Callout title="Important: emergency and non-diagnosis notice">
          <UL
            items={[
              <>
                <strong>Not an emergency service.</strong> If you or someone else is in immediate danger, call{" "}
                <strong>999</strong>. Child Helpline <strong>1098</strong> and the National Helpline <strong>109</strong>{" "}
                for violence against women and children are free. Do not rely on email, WhatsApp or the website in an
                emergency.
              </>,
              <>
                <strong>Not a diagnosis.</strong> Our tests and reports describe patterns in your answers. They are not a
                medical or psychiatric diagnosis and must not be used on their own to make a diagnosis, start or stop
                treatment, or change medication.
              </>,
              <>
                <strong>Not medical treatment.</strong> Our psychologists and counsellors do not prescribe medication.
                Where you may need medical or psychiatric care, we will suggest that you see a qualified doctor.
              </>,
              <>
                <strong>Not a guarantee of results.</strong> Counselling, therapy and workshops help many people, but
                outcomes depend on many factors. We do not promise any particular result.
              </>,
            ]}
          />
        </Callout>
      </>
    ),
  },
  {
    id: "who-can-use",
    title: "Who can use our services",
    body: (
      <>
        <P>
          You must be 18 or older to create an account, book or pay for a service. A child under 18 may use a service
          only when a parent or legal guardian books it, gives consent, and takes part as described in our{" "}
          <PageLink to="/privacy#children">Privacy Policy</PageLink>. The parent or guardian accepts these Terms on the
          child's behalf.
        </P>
        <P>
          Organisations that buy services must be lawfully established and must act through a person authorised to bind
          them.
        </P>
      </>
    ),
  },
  {
    id: "your-account",
    title: "Your account",
    body: (
      <P>
        You agree to give accurate information, to keep your password private, and to tell us at once if you think
        someone has used your account without permission. You are responsible for activity on your account. You may close
        your account at any time by writing to us; reports you are entitled to will be handled as our{" "}
        <PageLink to="/privacy">Privacy Policy</PageLink> explains.
      </P>
    ),
  },
  {
    id: "consent",
    title: "Consent before every service",
    body: (
      <P>
        Before each test, assessment, session or workshop, we show you what the service involves, what information will
        be collected, who will see the results and how long they are kept. You choose whether to give consent. We record
        your consent, and you may withdraw it at any time for future use, as our{" "}
        <PageLink to="/privacy#consent">Privacy Policy</PageLink> explains.
      </P>
    ),
  },
  {
    id: "prices-and-payment",
    title: "Prices and payment",
    body: (
      <>
        <P>
          All prices are shown in Bangladesh Taka (BDT) on the website before you pay and include applicable VAT unless
          stated otherwise. The price that applies is the one shown when you complete payment.
        </P>
        <P>
          Online payments are processed by SSLCOMMERZ, a licensed payment gateway operated by Software Shop Limited,
          which accepts cards, mobile financial services and internet banking. We do not receive or store your card
          number, PIN, OTP or wallet password.
        </P>
        <P>
          A service is confirmed only when your payment succeeds and you receive a confirmation by email. For workshops
          and organisational services, payment may also be made in person or by an agreed transfer after a phone
          conversation, and we confirm every such payment in writing.
        </P>
        <P>
          If a payment fails but money is deducted from your account, it is normally returned automatically by your bank
          or payment provider. If it is not returned within 7 working days, contact us with the transaction ID and we will
          resolve it with SSLCOMMERZ.
        </P>
        <P>
          Some services are free, including the questionnaires marked free on the{" "}
          <PageLink to="/tests">tests page</PageLink>. We will tell you before you begin if any free service later
          requires payment.
        </P>
      </>
    ),
  },
  {
    id: "delivery",
    title: "How services are delivered",
    body: (
      <>
        <Table
          head={["Service", "How it is delivered", "When"]}
          rows={[
            [
              "Online tests and questionnaires",
              "Online on the website, followed by a report you can view and download",
              "The report is available as soon as you finish, unless the service page says otherwise",
            ],
            [
              "Intelligence and aptitude assessments",
              "Online, timed or untimed as stated on the test page",
              "Result available when you finish",
            ],
            [
              "Selection and recruitment assessments",
              "Online links for each candidate; reports to the organisation",
              "Within the period agreed with the organisation",
            ],
            ["Counselling", "Video, phone or in person, at the booked time", "As booked and confirmed in writing"],
            ["Art therapy and workshops", "Online or at the stated venue", "On the date and time confirmed in writing"],
          ]}
        />
        <P>
          Reports are kept for one year so that you can download them again, as our{" "}
          <PageLink to="/privacy#retention">Privacy Policy</PageLink> explains. Please save a copy of any report you want
          to keep longer.
        </P>
      </>
    ),
  },
  {
    id: "your-responsibilities",
    title: "Your responsibilities",
    body: (
      <>
        <P>When you use our services, you agree to:</P>
        <UL
          items={[
            "answer tests honestly and by yourself, unless a parent or guardian is completing a form about a child;",
            "give accurate information when you book;",
            "attend sessions and workshops on time, in a private and safe place for online sessions;",
            "treat our staff, counsellors and other participants with respect;",
            "keep confidential what other participants share in group sessions;",
            "not record any session, by audio, video or screenshot, without the written consent of everyone involved;",
            "not use our services for any unlawful purpose.",
          ]}
        />
        <P>
          We may end a session, or refuse or suspend a service, if someone behaves abusively, threatens anyone, or breaks
          these Terms. Where we do this, our <PageLink to="/refunds">Refund Policy</PageLink> explains what happens to the
          payment.
        </P>
      </>
    ),
  },
  {
    id: "test-security-ip",
    title: "Test security and intellectual property",
    body: (
      <>
        <P>
          Our tests, questions, pictures, scoring rules, report texts, articles, logos and website design belong to WHY
          NOT YOU or are used with permission. They are protected by the Copyright Act of Bangladesh and international
          copyright law.
        </P>
        <P>
          You may use your own report for your personal purposes. You may not copy, photograph, record, publish, sell,
          share or translate any test item or scoring rule, or try to obtain them by any technical means. Sharing test
          items damages the accuracy of the tests for everyone, and we may take legal action to protect them.
        </P>
        <P>
          You may share links to our articles and quote short passages with credit to WHY NOT YOU and a link to the
          original page.
        </P>
      </>
    ),
  },
  {
    id: "selection-recruitment",
    title: "Selection and recruitment services for organisations",
    body: (
      <>
        <P>When an organisation buys our selection or recruitment assessments, the organisation agrees to:</P>
        <UL
          items={[
            "tell each candidate why they are being assessed and obtain the candidate's agreement to take part, alongside the consent we collect;",
            "use reports only for the selection or development purpose agreed, and keep them confidential;",
            "use our reports as one source of information alongside interviews and other evidence, and never as the only basis for hiring, promotion, dismissal or any other employment decision;",
            "not use any report to discriminate on grounds of religion, ethnicity, gender, disability, political opinion, marital status or pregnancy, or any other ground protected by law;",
            "comply with the labour and data protection laws that apply to it, including the Bangladesh Labour Act, 2006 where relevant;",
            "delete reports when they are no longer needed for the agreed purpose.",
          ]}
        />
        <P>
          The scope, number of candidates, fees, delivery dates and data handling are set out in a written agreement or a
          confirmed order before the work begins, and any change is confirmed in writing. Candidates may ask us for a copy
          of their own report. We do not disclose test items or scoring keys to organisations or candidates.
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
          Before your first session we tell you the counsellor's name and qualifications, the fee, the session length,
          the cancellation terms and the limits of confidentiality. Your counsellor may decide that another type of
          service or a referral would serve you better, and will explain why.
        </P>
        <P>
          Counselling sessions are confidential within the limits set out in our{" "}
          <PageLink to="/privacy#confidentiality">Privacy Policy</PageLink>, including situations where someone's safety
          is at serious risk. Appointments, changes and cancellations are confirmed in writing by email or WhatsApp.
          Cancellation and missed appointments are handled under our <PageLink to="/refunds">Refund Policy</PageLink>.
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
          No artistic skill is needed. Artwork you make belongs to you. We photograph participants or artwork only with
          written permission. For organisational workshops, the agenda, number of participants, fee, venue and date are
          agreed in writing before the workshop.
        </P>
        <P>
          We may change a workshop's venue, time or facilitator for reasons beyond our control. If a change does not suit
          you, you may cancel and receive a refund under our <PageLink to="/refunds">Refund Policy</PageLink>.
        </P>
      </>
    ),
  },
  {
    id: "communications",
    title: "Communications",
    body: (
      <P>
        We will send you booking confirmations, reports, reminders and service messages by email, SMS or WhatsApp. We send
        news and offers only if you agree, and you may stop them at any time. Our team may use digital tools, including AI
        tools, to help prepare messages; a member of our team is responsible for every message we send, and you can always
        ask to speak with a person.
      </P>
    ),
  },
  {
    id: "website-availability",
    title: "Website availability and links",
    body: (
      <>
        <P>
          We work to keep the website available and secure, but we cannot promise that it will always be available or
          free of errors. We may suspend it for maintenance. If a technical fault on our side stops you completing a paid
          test, we will let you retake it or refund you under our <PageLink to="/refunds">Refund Policy</PageLink>.
        </P>
        <P>
          The website may link to other websites, including our payment provider's pages. We are not responsible for
          their content or practices.
        </P>
      </>
    ),
  },
  {
    id: "limitation-of-liability",
    title: "Limitation of liability",
    body: (
      <>
        <P>
          We provide our services with reasonable skill and care, in line with the professional and ethical standards of
          psychology.
        </P>
        <P>
          To the extent the law allows, we are not liable for any loss that results from a person relying on a test result
          or report as a diagnosis or as the only basis for a decision, from information given to us that was incomplete
          or inaccurate, or from events outside our reasonable control. To the extent the law allows, our total liability
          to you for any service is limited to the amount you paid for that service.
        </P>
        <P>
          Nothing in these Terms limits any right you have under the Consumer Rights Protection Act, 2009 or any other law
          that cannot be limited by agreement, or our liability for death or personal injury caused by our negligence, or
          for fraud.
        </P>
      </>
    ),
  },
  {
    id: "indemnity",
    title: "Indemnity",
    body: (
      <P>
        If you or your organisation breaks these Terms or the law, for example by sharing test items or misusing a
        candidate's report, and this causes us loss or a claim from someone else, you agree to cover that loss and the
        reasonable costs of dealing with it.
      </P>
    ),
  },
  {
    id: "events-beyond-control",
    title: "Events beyond our control",
    body: (
      <P>
        We are not responsible for delay or failure caused by events beyond our reasonable control, such as natural
        disasters, floods, public disorder, government orders, internet or power failure, or failure of a payment provider.
        We will tell you as soon as we can and offer a new date or a refund under our{" "}
        <PageLink to="/refunds">Refund Policy</PageLink>.
      </P>
    ),
  },
  {
    id: "ending-these-terms",
    title: "Ending these Terms",
    body: (
      <P>
        You may stop using our services at any time. We may suspend or close an account that breaks these Terms, after
        telling you why unless the law or someone's safety prevents us. Sections that by their nature should continue,
        including those on intellectual property, limitation of liability and governing law, continue after these Terms
        end.
      </P>
    ),
  },
  {
    id: "complaints-disputes",
    title: "Complaints and disputes",
    body: (
      <>
        <P>
          If you are unhappy with any part of our service, write to <Email /> with the subject "Complaint". We acknowledge
          complaints within 3 working days and aim to resolve them within 30 days.
        </P>
        <P>
          If we cannot resolve a dispute between us, either side may refer it to mediation in Dhaka before going to court.
          You may also complain to the Directorate of National Consumer Rights Protection under the Consumer Rights
          Protection Act, 2009. Complaints about personal information may also be made to the data protection authority,
          as our <PageLink to="/privacy#contact-complaints">Privacy Policy</PageLink> explains.
        </P>
      </>
    ),
  },
  {
    id: "governing-law",
    title: "Governing law",
    body: (
      <P>
        These Terms are governed by the laws of Bangladesh. The courts of Dhaka have jurisdiction over any dispute, without
        removing any protection that the law of your own country gives you as a consumer.
      </P>
    ),
  },
  {
    id: "changes",
    title: "Changes to these Terms",
    body: (
      <P>
        We may update these Terms when our services or the law change. The date at the top shows the latest version.
        Changes do not affect services you have already paid for. For significant changes, we will tell you by email or a
        notice on the website before they take effect.
      </P>
    ),
  },
  {
    id: "general",
    title: "General",
    body: (
      <P>
        If any part of these Terms is found unenforceable, the rest remains in force. If we do not enforce a right at once,
        we have not given it up. These Terms, together with the documents in{" "}
        <a href="#other-documents" className="text-[#8A6E58] underline underline-offset-2">
          section 2
        </a>
        , are the whole agreement between you and us about our services. If these Terms are published in Bangla as well
        as English and the two differ, the English version applies.
      </P>
    ),
  },
  {
    id: "contact-us",
    title: "Contact us",
    body: (
      <P>
        WHY NOT YOU, Plot 21, Avenue 1, Block F, Section 2, Mirpur, Dhaka 1216, Bangladesh. Email: <Email />. Phone:{" "}
        <Phone />. WhatsApp: <WhatsApp />. Website: <Site />
      </P>
    ),
  },
];

export default function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      lastUpdated="16 November 2026"
      intro={
        <P>
          These Terms of Service are an agreement between you and WHY NOT YOU. They apply whenever you visit
          whynotyoupsy.com or use any of our services. Please read them before you book, pay for or use a service. By
          creating an account, paying for a service or using the website, you agree to these Terms. If you do not agree,
          please do not use the website or our services.
        </P>
      }
      sections={sections}
    />
  );
}

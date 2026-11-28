import { Email, LegalPage, P, PageLink, Phone, Table, UL, WhatsApp, type LegalSection } from "./LegalPrimitives";

const sections: LegalSection[] = [
  {
    id: "principles",
    title: "Our principles",
    body: (
      <P>
        We want refunds to be fair and simple. You pay only for services you receive. If we cannot deliver a service, or a
        technical fault on our side stops you from using it, you get your money back in full. Where a service has already
        been delivered, such as a report you have received or a session that took place, it cannot be returned, so a
        refund is not normally possible.
      </P>
    ),
  },
  {
    id: "refunds-by-service",
    title: "Refunds by service",
    body: (
      <>
        <Table
          head={["Service", "Full refund", "Partial or no refund"]}
          rows={[
            [
              "Online tests and questionnaires (paid)",
              "If you ask within 7 days of payment and have not started the test; or if a technical fault on our side stops you from completing it or receiving your report, and we cannot fix it within 3 working days",
              "No refund once you have started the test or your report has been generated, except for a technical fault on our side",
            ],
            [
              "Intelligence and aptitude assessments (paid)",
              "Same as online tests",
              "Same as online tests. Choosing the wrong age band is not a fault, but write to us before you start and we will move your booking to the right test",
            ],
            [
              "Counselling sessions",
              "If you cancel at least 24 hours before the session; if we cancel or the counsellor cannot attend; if a technical fault on our side prevents the session",
              "50% refund if you cancel less than 24 hours before the session. No refund if you do not attend without notice, or if a session is ended because of abusive behaviour",
            ],
            [
              "Art therapy sessions and workshops for individuals",
              "If you cancel at least 7 days before the start; if we cancel, postpone, or change the venue or time and the new arrangement does not suit you",
              "50% refund if you cancel 3 to 6 days before the start. No refund if you cancel less than 3 days before or do not attend, but you may send another person in your place or move to a later workshop once, if seats are available",
            ],
            [
              "Workshops booked by organisations",
              "As set out in the written agreement; if no term is agreed, full refund for cancellation at least 14 days before the workshop and if we cancel",
              "As set out in the written agreement; if no term is agreed, 50% for cancellation 7 to 13 days before, and no refund less than 7 days before",
            ],
            [
              "Selection and recruitment assessments for organisations",
              "Unused candidate assessments, if the organisation asks within 30 days of payment; any assessment we cannot deliver",
              "No refund for assessments a candidate has started or completed, or reports already delivered",
            ],
            ["Free services", "Not applicable, as no payment is taken", "Not applicable"],
          ]}
        />
        <P>
          You may always choose to move a paid booking to another date or to another service of the same or higher price,
          instead of taking a refund, by writing to us before the cancellation deadline.
        </P>
      </>
    ),
  },
  {
    id: "payment-problems",
    title: "Payment problems",
    body: (
      <Table
        head={["Problem", "What happens"]}
        rows={[
          ["You were charged twice for the same service", "The extra payment is refunded in full"],
          [
            "Money left your account but the payment failed",
            "This is normally reversed automatically by your bank or payment provider. If it is not reversed within 7 working days, send us the transaction ID and we will trace it with SSLCOMMERZ and refund any amount we received",
          ],
          ["You were charged the wrong amount", "The difference is refunded in full"],
          ["You paid for a service we have withdrawn", "Full refund"],
        ]}
      />
    ),
  },
  {
    id: "how-to-ask",
    title: "How to ask for a refund",
    body: (
      <>
        <P>
          Email <Email /> with the subject "Refund request", within 7 days of payment or of the service date, whichever is
          later. Please include:
        </P>
        <UL
          items={[
            "your name and the email address or phone number used for the booking;",
            "the service and the date of payment;",
            "the transaction ID from your payment confirmation;",
            "the reason for your request.",
          ]}
        />
        <P>
          We acknowledge your request within 2 working days and give you our decision within 5 working days. If we need
          more information, we will ask once and the time starts again when we receive it.
        </P>
      </>
    ),
  },
  {
    id: "how-and-when-paid",
    title: "How and when you are paid",
    body: (
      <>
        <P>
          Approved refunds are returned to the same card, mobile wallet or bank account used for payment, through
          SSLCOMMERZ. We do not refund in cash or to a different account, except for payments made in person or by
          transfer, which we return to the same person by the same method.
        </P>
        <P>
          We start processing an approved refund within 3 working days. After that, the time for the money to reach you
          depends on your bank or payment provider; card refunds usually take 7 to 10 working days, and mobile wallet
          refunds are usually faster. If you have not received a refund 15 working days after our approval, contact us and
          we will trace it.
        </P>
        <P>
          We refund the full amount you paid for the part of the service that is refundable. We do not deduct payment
          gateway charges from refunds caused by our cancellation or a fault on our side.
        </P>
      </>
    ),
  },
  {
    id: "disagree",
    title: "If you disagree with our decision",
    body: (
      <>
        <P>
          If you are not satisfied with our decision, reply to our email and ask for a review. A different member of our
          team will review it within 7 working days. If you are still not satisfied, you may complain to the Directorate of
          National Consumer Rights Protection under the Consumer Rights Protection Act, 2009, or follow the dispute steps
          in our <PageLink to="/terms#complaints-disputes">Terms of Service</PageLink>.
        </P>
        <P>
          We ask you to contact us before raising a chargeback with your bank, so that we can resolve the problem quickly.
          Where a chargeback is raised, we will provide the payment provider with the booking, consent and delivery records
          needed to resolve it.
        </P>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <P>
        We may update this Refund Policy. The date at the top shows the latest version. The policy in force when you paid
        applies to that payment.
      </P>
    ),
  },
  {
    id: "contact-us",
    title: "Contact us",
    body: (
      <P>
        WHY NOT YOU, Plot 21, Avenue 1, Block F, Section 2, Mirpur, Dhaka 1216, Bangladesh. Email: <Email />. Phone:{" "}
        <Phone />. WhatsApp: <WhatsApp />. e-Trade Licence No. TRAD/DNCC/012499/2026, Dhaka North City Corporation.
      </P>
    ),
  },
];

export default function RefundPolicy() {
  return (
    <LegalPage
      title="Refund Policy"
      lastUpdated="16 November 2026"
      intro={
        <P>
          This Refund Policy explains when you can cancel a WHY NOT YOU service, when you are entitled to a refund, and how
          to ask for one. It forms part of our <PageLink to="/terms">Terms of Service</PageLink>. It does not limit any
          right you have under the Consumer Rights Protection Act, 2009 or any other law of Bangladesh.
        </P>
      }
      sections={sections}
    />
  );
}

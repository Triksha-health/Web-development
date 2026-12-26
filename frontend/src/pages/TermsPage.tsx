import { Link } from "react-router-dom";
import LegalPage, { type LegalSection } from "../components/site/LegalPage";
import { usePageMeta } from "../seo";

/**
 * Terms of use for the website and the waitlist only. The wristband, app and
 * Health Book need their own terms before anyone uses them.
 */
const EMAIL = "yashwanth@trikshahealth.com";
const emailLink = <a href={`mailto:${EMAIL}`}>{EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: "about",
    title: "1. About these terms",
    body: (
      <>
        <p>
          These terms apply to your use of the website trikshahealth.com, the waitlist and the
          contact form. They are run by VTY Triksha Health Tech Pvt Ltd (“Triksha”, “we”, “us”),
          a company based in Hyderabad, Telangana, India. By using the website or joining the
          waitlist, you agree to them. If you do not agree, please do not use the website.
        </p>
        <p>
          Separate terms will apply to the Triksha wristband, app and Health Book. You will be
          asked to accept those before you use the product.
        </p>
      </>
    ),
  },
  {
    id: "not-medical",
    title: "2. Triksha is not medical advice",
    body: (
      <>
        <p>
          <strong>In an emergency, call 112.</strong> Do not use this website, the waitlist or
          the contact form to ask for urgent help. Nobody watches them for emergencies.
        </p>
        <p>
          Triksha is in development and is <strong>not a certified medical device</strong>. It is
          not yet cleared by CDSCO, India’s medical device regulator. It does not diagnose, treat
          or prevent any disease, and it does not replace your doctor.
        </p>
        <p>
          Nothing on this website is medical advice, and using it does not make you our patient.
          Always speak to a qualified doctor about your health. Do not delay seeing one, or change
          a treatment, because of something you read here.
        </p>
      </>
    ),
  },
  {
    id: "examples",
    title: "3. Examples and future plans",
    body: (
      <>
        <p>
          The alerts, charts, summaries and numbers shown on this website are illustrations with
          example data. They are not real patient data, and they do not show how well Triksha
          performs.
        </p>
        <p>
          We also describe things we are still building. Features, designs and dates can change,
          and a description here is not a promise that something will be available.
        </p>
      </>
    ),
  },
  {
    id: "who",
    title: "4. Who can use this website",
    body: (
      <p>
        You must be 18 or over to join the waitlist or send us a message. If you do so for a
        hospital, clinic or company, you confirm that you are allowed to act for it.
      </p>
    ),
  },
  {
    id: "waitlist",
    title: "5. The waitlist",
    body: (
      <>
        <p>
          Joining is free. It is not an order, a reservation or a contract to buy, and it does not
          guarantee you a place, a price or a date. You do not have to buy anything later, and we
          do not have to offer the product to everyone on the list.
        </p>
        <p>
          We send one email to confirm that you joined, and one when Triksha is ready for you. You
          can leave at any time with the link in your confirmation email.
        </p>
      </>
    ),
  },
  {
    id: "messages",
    title: "6. Messages you send us",
    body: (
      <>
        <p>
          You are welcome to write to us about a clinical pilot or anything else. Sending a message
          does not create a partnership or an agreement. A pilot would need its own written
          agreement.
        </p>
        <p>
          Please do not send patient details, medical reports or confidential information through
          the website. If you send us an idea or suggestion, we may use it without owing you
          payment.
        </p>
      </>
    ),
  },
  {
    id: "content",
    title: "7. Our content",
    body: (
      <>
        <p>
          The text, images, designs, name and logo on this website belong to Triksha or are used
          with permission. The names and logos of other organisations belong to them.
        </p>
        <p>
          You may read, print and share our pages for personal use, or quote them briefly if you
          name Triksha as the source. Please ask us before using our content in any other way.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    title: "8. Using the website fairly",
    body: (
      <>
        <p>Please do not:</p>
        <ul>
          <li>Break, overload or try to get into parts of the website that are not public.</li>
          <li>Send viruses, spam or automated form entries.</li>
          <li>Sign up someone else without their permission, or pretend to be someone else.</li>
          <li>Use the website for anything unlawful.</li>
        </ul>
        <p>
          We may block access or remove entries that break these rules. If you find a security
          problem, please tell us at {emailLink} before telling others, so that we can fix it.
        </p>
      </>
    ),
  },
  {
    id: "links",
    title: "9. Links to other websites",
    body: (
      <p>
        We link to other websites when we think they are useful. We do not control them and are
        not responsible for what they say or do.
      </p>
    ),
  },
  {
    id: "liability",
    title: "10. Our responsibility to you",
    body: (
      <>
        <p>
          We work to keep this website accurate and available, but we provide it free of charge
          and as it is. We cannot promise that it will always be available, complete or free of
          errors.
        </p>
        <p>
          As far as the law allows, we are not liable for loss that comes from using this website
          or relying on the information in it. Nothing in these terms limits a responsibility that
          the law does not allow us to limit, or takes away your rights as a consumer.
        </p>
      </>
    ),
  },
  {
    id: "privacy",
    title: "11. Privacy",
    body: (
      <p>
        How we handle your personal data is explained in our{" "}
        <Link to="/privacy">privacy policy</Link>.
      </p>
    ),
  },
  {
    id: "changes",
    title: "12. Changes to these terms",
    body: (
      <p>
        We may update these terms as Triksha develops. The date at the top shows the latest
        version, which applies from that date. If one part of these terms turns out not to be
        valid, the rest still applies.
      </p>
    ),
  },
  {
    id: "law",
    title: "13. Law and disputes",
    body: (
      <p>
        If something goes wrong, please write to us first so that we can try to put it right.
        These terms are governed by the laws of India, and the courts in Hyderabad, Telangana have
        jurisdiction, unless consumer law gives you the right to go to another court or
        commission.
      </p>
    ),
  },
  {
    id: "contact",
    title: "14. Contact",
    body: (
      <p>
        VTY Triksha Health Tech Pvt Ltd, Hyderabad, Telangana, India
        <br />
        Email: {emailLink}
        <br />
        Phone: <a href="tel:+917899940382">+91 78999 40382</a>
      </p>
    ),
  },
];

function TermsPage() {
  usePageMeta("/terms");

  return (
    <LegalPage
      kicker="Legal"
      title="Terms of use"
      intro="The terms for using this website, joining the waitlist and writing to us."
      updated="26 December 2026"
      inShort={[
        "Triksha is in development. It is not a certified medical device and nothing here is medical advice.",
        "Joining the waitlist is free and does not commit you to buy anything.",
        "The alerts, charts and numbers on this website are examples, not real patient data.",
        "The product will have its own terms. In an emergency, call 112.",
      ]}
      sections={sections}
    />
  );
}

export default TermsPage;

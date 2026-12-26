import { Link } from "react-router-dom";
import LegalPage, { type LegalSection } from "../components/site/LegalPage";
import { usePageMeta } from "../seo";

/**
 * Privacy policy for the website, the waitlist and the contact form.
 *
 * It describes what the code really does, so change the two together:
 *  - waitlist:       backend/models/Newsletter.js, controllers/newsletterController.js
 *  - contact form:   backend/models/Contact.js, controllers/contactController.js
 *  - visit counting: backend/models/Visit.js, utils/visitStats.js, src/lib/visits.ts
 * The product (wristband, app, Health Book) needs its own notice before it
 * collects health data from anyone.
 */
const PRIVACY_EMAIL = "yashwanth@trikshahealth.com";
const privacyLink = <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    id: "scope",
    title: "1. Who we are and what this covers",
    body: (
      <>
        <p>
          VTY Triksha Health Tech Pvt Ltd (“Triksha”, “we”, “us”), based in Hyderabad, Telangana,
          India, decides how and why the personal data described here is used.
        </p>
        <p>
          This policy covers the website trikshahealth.com, the waitlist, the contact form and
          emails you send us. It does not cover the Triksha wristband, app or Health Book. Those
          handle health data, so they will have their own privacy notice, and we will ask for
          your clear consent before collecting any health data.
        </p>
        <p>
          <strong>Please do not send us medical reports or health details</strong> through this
          website or by email. We do not need them to answer you.
        </p>
      </>
    ),
  },
  {
    id: "data",
    title: "2. What we collect",
    body: (
      <>
        <h3>When you join the waitlist</h3>
        <ul>
          <li>Your email address.</li>
          <li>Whether you are joining for yourself, a family member or your patients.</li>
          <li>The date you joined.</li>
          <li>
            The name of the website that brought you here, such as a search engine, and the
            campaign tag of the link if it had one. We do not note these if your browser asks not
            to be tracked.
          </li>
        </ul>
        <h3>When you use the contact form or email us</h3>
        <ul>
          <li>Your name, email address and message.</li>
          <li>Your hospital, clinic or organisation, if you give one.</li>
          <li>The date you wrote.</li>
        </ul>
        <h3>When you visit the website</h3>
        <p>
          We count visits ourselves, on our own server. For each page view we record the date and
          time, the page, the website you came from, the campaign tag of the link if it had one,
          and whether you used a phone, tablet or computer.
        </p>
        <p>
          We also record a short code, so that one person opening three pages is not counted as
          three people. It is made from your internet address (IP address) and browser type, which
          are not saved with it. It changes every day, so it cannot follow you from one day to the
          next. If your browser sends a “Do Not Track” or Global Privacy Control signal, we do not
          count your visit at all.
        </p>
        <h3>To keep the website safe</h3>
        <p>
          Our server uses your IP address for a short time, at most about an hour, to stop
          automated abuse of the forms. The companies that host our website and server may also
          keep their own technical logs, which can include IP addresses.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "3. Cookies",
    body: (
      <p>
        We do not use cookies to track visitors, we do not show advertising, and we do not share
        your visits with an analytics or advertising company. That is why this website has no
        cookie banner.
      </p>
    ),
  },
  {
    id: "purpose",
    title: "4. Why we use it",
    body: (
      <>
        <ul>
          <li>
            <strong>Waitlist details:</strong> to confirm that you joined, to email you once when
            Triksha is ready for you, and to understand who is interested in it.
          </li>
          <li>
            <strong>Contact details and messages:</strong> to reply to you and follow up on what
            you asked, such as a clinical pilot.
          </li>
          <li>
            <strong>Visit counts:</strong> to see how many people come, which pages they read and
            how they found us.
          </li>
          <li>
            <strong>IP addresses:</strong> to protect the website from abuse.
          </li>
        </ul>
        <p>
          We use your waitlist and contact details because you chose to give them to us for these
          purposes. We will not use them for a new purpose without asking you first. We do not use
          them to train our models, and we do not make automated decisions about you.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "5. Who else handles it",
    body: (
      <>
        <p>
          <strong>We never sell your personal data.</strong> Only the people at Triksha who need
          it can see it. We also rely on a few companies to run the service for us:
        </p>
        <ul>
          <li>
            <strong>Netlify</strong> serves the website pages.
          </li>
          <li>
            <strong>Microsoft Azure</strong> runs the server that receives the forms and counts
            visits.
          </li>
          <li>
            <strong>MongoDB Atlas</strong> stores the database.
          </li>
          <li>
            <strong>Zoho</strong> delivers and receives our email.
          </li>
        </ul>
        <p>
          Some of these companies work internationally, so your data may be processed outside
          India, where Indian law allows it. We may also have to share data with an authority when
          the law requires it.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "6. How long we keep it",
    body: (
      <>
        <ul>
          <li>
            <strong>Waitlist details:</strong> until you leave the waitlist or ask us to delete
            them. Every confirmation email has a link that deletes your entry straight away. You
            can also reply to that email.
          </li>
          <li>
            <strong>Contact messages:</strong> for as long as we need them to deal with your
            enquiry and any follow-up, or until you ask us to delete them.
          </li>
          <li>
            <strong>Visit counts:</strong> deleted automatically after about 13 months.
          </li>
        </ul>
        <p>
          We may keep something for longer if the law requires it. Where our providers keep
          backups, a deleted entry can remain in a backup until that backup is replaced.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "7. How we protect it",
    body: (
      <>
        <p>
          Data travels between your browser, our server and our database over encrypted
          connections. The list of sign-ups can only be opened by our team with a password, and
          the forms are limited to stop automated abuse.
        </p>
        <p>
          No system is perfectly secure. If a breach affects your personal data, we will tell you
          and the authorities as the law requires.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "8. Your choices and rights",
    body: (
      <>
        <p>You can ask us at any time to:</p>
        <ul>
          <li>
            <strong>Tell you</strong> what personal data we hold about you, what we do with it and
            who else has handled it.
          </li>
          <li>
            <strong>Correct or complete</strong> anything that is wrong or missing.
          </li>
          <li>
            <strong>Delete</strong> it.
          </li>
          <li>
            <strong>Stop using it.</strong> You can withdraw your consent as easily as you gave
            it. This does not affect what we did before you withdrew it.
          </li>
          <li>
            <strong>Record a nominee,</strong> a person who can use these rights for you if you
            die or are no longer able to.
          </li>
        </ul>
        <p>
          Email {privacyLink} from the address you signed up with, so that we know the request is
          yours. It is free. To leave the waitlist, the link in your confirmation email is the
          quickest way.
        </p>
        <p>
          India’s Digital Personal Data Protection Act, 2023 and the rules made under it in 2025
          are coming into force in stages. We offer you these rights now, without waiting for
          that. Until those parts apply, the Information Technology Act, 2000 and its rules
          continue to apply.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "9. Children",
    body: (
      <p>
        This website and the waitlist are for people aged 18 and over. We do not knowingly
        collect personal data from children. If you think a child has given us their details,
        write to us and we will delete them.
      </p>
    ),
  },
  {
    id: "links",
    title: "10. Links to other websites",
    body: (
      <p>
        Some pages link to other websites, such as LinkedIn and medical journals. We do not
        control them, and their own privacy policies apply once you are there.
      </p>
    ),
  },
  {
    id: "changes",
    title: "11. Changes to this policy",
    body: (
      <p>
        We will update this page when what we do changes, and show the date of the latest version
        at the top. If a change would mean using details we already hold in a new way, we will ask
        you first.
      </p>
    ),
  },
  {
    id: "contact",
    title: "12. Questions and complaints",
    body: (
      <>
        <p>If something about your data worries you, write to our Grievance Officer.</p>
        <p>
          <strong>Grievance Officer:</strong> Vemuri Yashwanth, Founder &amp; CEO
          <br />
          VTY Triksha Health Tech Pvt Ltd, Hyderabad, Telangana, India
          <br />
          Email: {privacyLink}
          <br />
          Phone: <a href="tel:+917899940382">+91 78999 40382</a>
        </p>
        <p>
          We will answer within 30 days. If you are not satisfied with our answer, you will also
          be able to complain to the Data Protection Board of India, as the parts of the 2023 Act
          that allow this come into force.
        </p>
        <p>
          The rules for using this website are in our <Link to="/terms">terms of use</Link>.
        </p>
      </>
    ),
  },
];

function PrivacyPolicy() {
  usePageMeta("/privacy");

  return (
    <LegalPage
      kicker="Legal"
      title="Privacy policy"
      intro="What this website and waitlist collect, why, how long we keep it, and how to have it deleted."
      updated="26 December 2026"
      inShort={[
        "We collect your email when you join the waitlist, and what you write when you contact us.",
        "We never sell your data, show advertising or use tracking cookies.",
        "The link in your waitlist email deletes your entry straight away.",
        "This website does not collect health data. The product will ask for separate consent.",
      ]}
      sections={sections}
    />
  );
}

export default PrivacyPolicy;

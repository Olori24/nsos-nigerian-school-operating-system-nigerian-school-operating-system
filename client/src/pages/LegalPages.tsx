import React from "react";
import { ArrowLeft } from "@/components/icons";

const EFFECTIVE_DATE = "31 December 2026";
const CONTACT_EMAIL = "bakande11@gmail.com";

type Section = { heading: string; paragraphs: string[] };

function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: Section[];
}) {
  return (
    <main className="min-h-screen bg-[#f6fbf9] text-[#0c1e3c]">
      <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#145b46] hover:underline"
        >
          <ArrowLeft size={16} /> Back to NSOS
        </a>
        <h1 className="mt-8 text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 text-sm text-[#4b5f80]">
          Effective date: {EFFECTIVE_DATE} · NSOS Technology
        </p>
        <p className="mt-6 leading-7 text-[#133366]">{intro}</p>
        {sections.map(section => (
          <section key={section.heading} className="mt-8">
            <h2 className="text-lg font-bold text-[#145b46]">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="mt-3 leading-7 text-[#133366]"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <footer className="mt-14 border-t border-[#d8ebe5] pt-6 text-sm text-[#4b5f80]">
          <p>
            Questions:{" "}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-[#145b46] hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-3 flex gap-4">
            <a href="/privacy" className="hover:underline">
              Privacy Policy
            </a>
            <a href="/terms" className="hover:underline">
              Terms of Service
            </a>
            <a href="/contact" className="hover:underline">
              Contact
            </a>
            <a href="/support" className="hover:underline">
              Support
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}

export function PrivacyPolicy() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="NSOS, Nigeria School Operating System, is provided by NSOS Technology for Nigerian schools. This policy explains how personal data is handled when a school, its staff, students and parents or guardians use NSOS. It is written with the Nigeria Data Protection Act 2023 (NDPA) in mind."
      sections={[
        {
          heading: "1. Roles: school as controller, NSOS Technology as processor",
          paragraphs: [
            "Each school that uses NSOS is the data controller for the personal data of its students, parents/guardians and staff: the school decides what data to collect and why. NSOS Technology acts as a data processor, processing that data only on the school's instructions to provide the NSOS service.",
            "For account and website data we collect directly (for example, a school administrator's sign-in details or an enquiry sent to us), NSOS Technology is the controller.",
          ],
        },
        {
          heading: "2. Children's data and parental consent",
          paragraphs: [
            "NSOS is used by schools for learners who may be children. Schools are responsible for obtaining and recording the consent of a parent or guardian where the NDPA requires it, and for telling parents/guardians how their child's data is used. NSOS provides the tools; it does not collect children's data directly from children for its own purposes, and children's data is never sold or used for advertising.",
          ],
        },
        {
          heading: "3. Data we process",
          paragraphs: [
            "Depending on the modules a school enables, this can include: student biodata and admission records; parent/guardian names and contact details; staff records and roles; attendance, timetable, assessment and report-card data; fee records and payment references; uploaded documents and photos; and communications sent through the platform.",
            "We also process account data (name, email address, sign-in method), security logs (sign-in events, IP address, device/browser information) and audit records of important actions taken in a school workspace.",
          ],
        },
        {
          heading: "4. Why data is processed",
          paragraphs: [
            "To provide the school workspace the school has asked for: enrolment and records management, teaching and assessment, fees and receipts, communication with parents/guardians, and school website/admissions features the school chooses to enable.",
            "Account and security data is used to authenticate users, prevent abuse, keep tenant workspaces isolated from one another, and investigate incidents.",
          ],
        },
        {
          heading: "5. Lawful basis",
          paragraphs: [
            "Schools determine the lawful basis for learner and staff data (typically consent obtained through the school, performance of the education contract, or legal obligations). NSOS Technology relies on contract and legitimate interests for providing and securing the service, and on consent where we ask for it directly.",
          ],
        },
        {
          heading: "6. Sub-processors and service providers",
          paragraphs: [
            "We use a small number of providers to run NSOS: Enzonic (application hosting and managed database), Rapidfile (private file storage), Google (optional Google sign-in), and Resend (transactional email such as sign-in links and invitations). Each provider processes data only to deliver its part of the service.",
            "Some providers may process data on servers outside Nigeria. Where that happens, we rely on the provider's contractual and security commitments and will tell schools about material changes to this list.",
          ],
        },
        {
          heading: "7. Cookies and sessions",
          paragraphs: [
            "NSOS uses essential cookies only: a secure session cookie to keep you signed in, and short-lived security cookies for sign-in flows (for example Google sign-in state). We do not use advertising or cross-site tracking cookies.",
          ],
        },
        {
          heading: "8. Security",
          paragraphs: [
            "Measures include encrypted connections (HTTPS), hashed sign-in links, role-based access checked on the server for every request, tenant isolation between schools, encrypted storage of sensitive school secrets such as bank details, private file storage with signed, expiring download links, audit logging, and regular backups.",
            "No system is perfectly secure. Schools should use strong passwords, limit staff roles to what each person needs, and tell us promptly about suspected unauthorised access.",
          ],
        },
        {
          heading: "9. Retention",
          paragraphs: [
            "School data is kept for as long as the school uses NSOS and instructs us to keep it, subject to legal retention duties. When a school leaves NSOS, we will export its data to the school on request and then delete it from production systems within a reasonable period, with backups expiring on their normal cycle. Security and audit logs are kept for a limited period for incident investigation.",
          ],
        },
        {
          heading: "10. Your rights",
          paragraphs: [
            "Under the NDPA, data subjects have rights including access, correction, deletion, restriction, objection and data portability, and the right to complain to the Nigeria Data Protection Commission.",
            "Parents/guardians, students and staff should normally exercise these rights through their school, which controls the data. If you contact us directly at " +
              CONTACT_EMAIL +
              ", we will forward the request to the relevant school and assist them in responding.",
          ],
        },
        {
          heading: "11. Data breaches",
          paragraphs: [
            "If we become aware of a personal data breach affecting school data, we will notify the affected school without undue delay so the school can meet its NDPA notification duties, and we will cooperate with the school's investigation. Suspected breaches can be reported to " +
              CONTACT_EMAIL +
              ".",
          ],
        },
        {
          heading: "12. Changes to this policy",
          paragraphs: [
            "We may update this policy as NSOS evolves or the law changes. Material changes will be dated above and communicated to school administrators. Continued use of NSOS after an update means the updated policy applies.",
          ],
        },
      ]}
    />
  );
}

export function TermsOfService() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="These terms govern use of NSOS, Nigeria School Operating System, provided by NSOS Technology. By creating a school workspace or using NSOS, you agree to these terms on behalf of yourself and, where applicable, your school."
      sections={[
        {
          heading: "1. The service",
          paragraphs: [
            "NSOS provides software for school administration, academics, finance record-keeping, communication and related workflows. Features available to a school depend on its plan and configuration. We may improve, add or retire features over time, and will give reasonable notice of material changes that reduce core functionality.",
          ],
        },
        {
          heading: "2. School responsibilities",
          paragraphs: [
            "The school is responsible for: the accuracy and lawfulness of data it enters; obtaining parental/guardian consent where required; deciding which staff get which roles; keeping account credentials secure; and complying with applicable Nigerian law, including the Nigeria Data Protection Act 2023.",
            "The school remains the data controller for its learners', parents'/guardians' and staff data, as described in our Privacy Policy.",
          ],
        },
        {
          heading: "3. Accounts and access",
          paragraphs: [
            "Accounts are personal to each user and must not be shared. School administrators control invitations and role assignments for their workspace. We may suspend access that poses a security risk or is used in breach of these terms, and will tell the school why where we reasonably can.",
          ],
        },
        {
          heading: "4. Acceptable use",
          paragraphs: [
            "You must not: attempt to access another school's workspace or data; upload unlawful, harmful or infringing content; use NSOS to send spam or unsolicited bulk messages; probe, overload or disrupt the service; or reverse-engineer the service except where the law permits.",
          ],
        },
        {
          heading: "5. Fees and payments",
          paragraphs: [
            "Where a school pays for NSOS, fees, billing period and payment method are as agreed in writing with NSOS Technology. Fee records inside NSOS for a school's own learners are the school's records; NSOS is not a bank or payment processor unless a specific payment feature is enabled under separate terms.",
          ],
        },
        {
          heading: "6. Data ownership, export and exit",
          paragraphs: [
            "School data belongs to the school. On request, and on termination, we will provide an export of the school's data in a commonly usable format within a reasonable period, after which production data will be deleted as described in the Privacy Policy. We recommend schools keep their own periodic exports.",
          ],
        },
        {
          heading: "7. Availability and support",
          paragraphs: [
            "We work to keep NSOS available and backed up, but the service is provided without a guarantee of uninterrupted availability. Planned maintenance will be scheduled to minimise disruption to the school day where practical. Support is available via " +
              CONTACT_EMAIL +
              ".",
          ],
        },
        {
          heading: "8. Intellectual property",
          paragraphs: [
            "NSOS, its software, branding and documentation belong to NSOS Technology or its licensors. These terms grant schools a non-exclusive, non-transferable right to use NSOS for their own operations while their agreement is active. School content and data remain the school's.",
          ],
        },
        {
          heading: "9. Liability",
          paragraphs: [
            "To the extent permitted by law, NSOS Technology is not liable for indirect or consequential losses, loss of profits, or losses caused by inaccurate data entered by users or by events outside our reasonable control. Nothing in these terms limits liability that cannot lawfully be limited. Schools should maintain their own records and backups of critical documents.",
          ],
        },
        {
          heading: "10. Termination",
          paragraphs: [
            "Either party may end the arrangement as agreed in writing. We may suspend or terminate a workspace for material breach of these terms after giving notice and a reasonable chance to fix the breach, except where immediate action is needed for security or legal reasons.",
          ],
        },
        {
          heading: "11. Governing law",
          paragraphs: [
            "These terms are governed by the laws of the Federal Republic of Nigeria. Disputes should first be raised with us at " +
              CONTACT_EMAIL +
              " so we can try to resolve them amicably.",
          ],
        },
        {
          heading: "12. Changes to these terms",
          paragraphs: [
            "We may update these terms from time to time. Material changes will be dated above and communicated to school administrators before they take effect where practical.",
          ],
        },
      ]}
    />
  );
}

export function ContactPage() {
  return (
    <LegalPage
      title="Contact NSOS"
      intro="NSOS means Nigeria School Operating System. Contact NSOS Technology for school setup, walkthroughs, privacy requests and security reports."
      sections={[
        {
          heading: "Email",
          paragraphs: [
            "Write to " + CONTACT_EMAIL + ". Tell us your school name, your role, and the one problem you want to solve first. We aim to reply within two working days.",
            "Do not email real student records, passwords, bank details or identity documents. We will agree a safer route first if documents are needed.",
          ],
        },
        {
          heading: "WhatsApp",
          paragraphs: [
            "Schools already in conversation with NSOS may continue on WhatsApp. New schools should start by email or the walkthrough form so the request is recorded and answered properly.",
          ],
        },
        {
          heading: "Privacy and security",
          paragraphs: [
            "For data rights requests, contact your school first where the school controls the data, and copy " + CONTACT_EMAIL + " if you need NSOS Technology to assist the school. Report suspected security issues to the same email with the subject Security report.",
          ],
        },
      ]}
    />
  );
}

export function SupportPage() {
  return (
    <LegalPage
      title="NSOS Support"
      intro="Support for NSOS, Nigeria School Operating System, for school owners, administrators, teachers and staff using a school workspace."
      sections={[
        {
          heading: "How to get help",
          paragraphs: [
            "Email " + CONTACT_EMAIL + " with your school name, your role, the screen you were on, what you expected, and what happened. Screenshots help only if they hide student personal data.",
            "We aim to reply within two working days. Urgent access or security issues should use the subject Urgent NSOS support.",
          ],
        },
        {
          heading: "Before you write",
          paragraphs: [
            "Check you are signed in with the correct school account, refresh once, and note the time the problem happened. Do not share your password or sign in link with anyone, including NSOS support.",
          ],
        },
        {
          heading: "Data safety",
          paragraphs: [
            "Do not send real student records by email or WhatsApp. Support will guide you to the correct screen inside NSOS or agree a safer transfer route.",
          ],
        },
      ]}
    />
  );
}

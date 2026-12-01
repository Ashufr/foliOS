"use client";

import styled from "@emotion/styled";

import { education, person } from "@/data/profile";

import { Card, externalLinkProps, Heading, Lead, LinkButton, Muted, Page, SectionTitle } from "../shared/ui";

/** A spoof of an "about this computer" window, describing Ashu instead. */
const SPECS: { label: string; value: string }[] = [
  { label: "Model", value: "Harashish v23 (\"Ashu\")" },
  { label: "Role", value: person.headline },
  { label: "Based in", value: person.location },
  { label: "Education", value: `${education.degree}, ${education.school} · ${education.grade}` },
  { label: "Processor", value: "Chaa-powered, burstable to 100% under deadlines" },
  { label: "Known issues", value: "Supports Manchester United" },
];

export default function AboutApp() {
  return (
    <Page>
      <div>
        <Heading>{person.name}</Heading>
        <Muted>Goes by {person.nickname}</Muted>
      </div>
      <Lead>{person.intro}</Lead>

      <Card>
        <SectionTitle>System information</SectionTitle>
        <Specs>
          {SPECS.map((spec) => (
            <div key={spec.label}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </Specs>
      </Card>

      <Links>
        {person.links.map((link, index) => (
          <LinkButton
            key={link.href}
            href={link.href}
            data-variant={index === 0 ? undefined : "secondary"}
            {...externalLinkProps(link.href)}
          >
            {link.label}
          </LinkButton>
        ))}
      </Links>
    </Page>
  );
}

const Specs = styled.dl`
  display: grid;
  gap: ${({ theme }) => theme.space(2)};
  margin: 0;

  div {
    display: grid;
    grid-template-columns: 7.5rem 1fr;
    gap: ${({ theme }) => theme.space(3)};
  }
  dt {
    color: ${({ theme }) => theme.color.textMuted};
    font-size: ${({ theme }) => theme.fontSize.sm};
  }
  dd {
    margin: 0;
    font-size: ${({ theme }) => theme.fontSize.sm};
  }
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space(2)};
`;

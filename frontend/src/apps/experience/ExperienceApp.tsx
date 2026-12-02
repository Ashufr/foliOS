"use client";

import styled from "@emotion/styled";

import { awards, education, roles } from "@/data/profile";

import { BulletList, Card, Heading, Muted, Page, SectionTitle } from "../shared/ui";

export default function ExperienceApp() {
  return (
    <Page>
      <Heading>Experience</Heading>

      <section>
        <SectionTitle>Roles</SectionTitle>
        <Timeline>
          {roles.map((role) => (
            <li key={`${role.title}-${role.period}`}>
              <strong>{role.title}</strong>
              <Muted>
                {role.org} · {role.period} · {role.location}
              </Muted>
              <p>{role.summary}</p>
            </li>
          ))}
        </Timeline>
      </section>

      <Card>
        <SectionTitle>Awards</SectionTitle>
        <BulletList>
          {awards.map((award) => (
            <li key={award}>{award}</li>
          ))}
        </BulletList>
      </Card>

      <Card>
        <SectionTitle>Education</SectionTitle>
        <strong>{education.school}</strong>
        <Muted>
          {education.degree} · {education.period} · {education.grade}
        </Muted>
      </Card>
    </Page>
  );
}

const Timeline = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.space(5)};
  margin: 0;
  padding: 0 0 0 ${({ theme }) => theme.space(5)};
  border-left: 2px solid ${({ theme }) => theme.color.accentSoft};
  list-style: none;

  li {
    position: relative;
  }
  /* Dot on the timeline line for each role. */
  li::before {
    content: "";
    position: absolute;
    top: 7px;
    left: calc(-${({ theme }) => theme.space(5)} - 7px);
    width: 12px;
    height: 12px;
    border: 2px solid ${({ theme }) => theme.color.surface};
    border-radius: 50%;
    background: ${({ theme }) => theme.color.accent};
  }
  p {
    margin: ${({ theme }) => theme.space(1)} 0 0;
  }
`;

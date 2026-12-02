"use client";

import styled from "@emotion/styled";

import { person } from "@/data/profile";

import { Card, externalLinkProps, Heading, LinkButton, Muted, Page } from "../shared/ui";

export default function ContactApp() {
  return (
    <Page>
      <div>
        <Heading>Say hi</Heading>
        <Muted>For roles, collaborations or just to talk about Kafka (or Man United).</Muted>
      </div>
      <Card>
        <Rows>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${person.email}`}>{person.email}</a>
          </dd>
          <dt>Based in</dt>
          <dd>{person.location}</dd>
        </Rows>
      </Card>
      <Actions>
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
      </Actions>
    </Page>
  );
}

const Rows = styled.dl`
  display: grid;
  grid-template-columns: 6rem 1fr;
  gap: ${({ theme }) => theme.space(2)} ${({ theme }) => theme.space(3)};
  margin: 0;
  font-size: ${({ theme }) => theme.fontSize.sm};

  dt {
    color: ${({ theme }) => theme.color.textMuted};
  }
  dd {
    margin: 0;
  }
  a {
    color: ${({ theme }) => theme.color.accent};
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.space(2)};
`;

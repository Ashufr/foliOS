"use client";

import styled from "@emotion/styled";

import { projects, type Project } from "@/data/profile";
import type { AppProps } from "@/os/types";

import { BulletList, Card, Chip, Chips, Heading, Lead, Muted, Page, SectionTitle } from "../shared/ui";

/**
 * File-browser style project list. `itemId` (from the window, a deep link or Sherdil) selects a
 * project, so "open the BRE project" lands directly on its detail view.
 */
export default function ProjectsApp({ itemId, onSelectItem }: AppProps) {
  const selected = itemId ? projects.find((project) => project.id === itemId) : undefined;
  return selected ? (
    <ProjectDetail project={selected} onBack={() => onSelectItem(null)} />
  ) : (
    <ProjectList onSelect={onSelectItem} />
  );
}

function ProjectList({ onSelect }: { onSelect: (id: string) => void }) {
  return (
    <Page>
      <div>
        <Heading>Projects</Heading>
        <Muted>Things Ashu has built at Bajaj Finserv Health and Vidal Health.</Muted>
      </div>
      <Grid>
        {projects.map((project) => (
          <li key={project.id}>
            <ProjectButton type="button" onClick={() => onSelect(project.id)}>
              <FolderGlyph aria-hidden>📁</FolderGlyph>
              <strong>{project.shortTitle}</strong>
              <span>{project.summary}</span>
            </ProjectButton>
          </li>
        ))}
      </Grid>
    </Page>
  );
}

function ProjectDetail({ project, onBack }: { project: Project; onBack: () => void }) {
  return (
    <Page>
      <BackButton type="button" onClick={onBack}>
        ← All projects
      </BackButton>
      <div>
        <Heading>{project.title}</Heading>
        <Muted>{project.org}</Muted>
      </div>
      <Lead>{project.summary}</Lead>
      <Card>
        <SectionTitle>What he built</SectionTitle>
        <BulletList>
          {project.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </BulletList>
      </Card>
      {project.stack.length > 0 && (
        <div>
          <SectionTitle>Stack</SectionTitle>
          <Chips>
            {project.stack.map((tech) => (
              <Chip key={tech}>{tech}</Chip>
            ))}
          </Chips>
        </div>
      )}
    </Page>
  );
}

const Grid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space(3)};
  margin: 0;
  padding: 0;
  list-style: none;
`;

const ProjectButton = styled.button`
  display: grid;
  gap: ${({ theme }) => theme.space(1)};
  width: 100%;
  height: 100%;
  padding: ${({ theme }) => theme.space(4)};
  border: 1px solid ${({ theme }) => theme.color.border};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.color.surfaceRaised};
  color: ${({ theme }) => theme.color.text};
  text-align: left;
  font: inherit;
  cursor: pointer;
  transition:
    border-color ${({ theme }) => theme.motion.fast},
    translate ${({ theme }) => theme.motion.fast};

  span {
    color: ${({ theme }) => theme.color.textMuted};
    font-size: ${({ theme }) => theme.fontSize.sm};
  }
  &:hover {
    border-color: ${({ theme }) => theme.color.accent};
    translate: 0 -2px;
  }
`;

const FolderGlyph = styled.span`
  font-size: 1.6rem;
`;

const BackButton = styled.button`
  align-self: flex-start;
  padding: ${({ theme }) => theme.space(1)} ${({ theme }) => theme.space(2)};
  border: 0;
  border-radius: ${({ theme }) => theme.radius.sm};
  background: transparent;
  color: ${({ theme }) => theme.color.accent};
  font: inherit;
  font-size: ${({ theme }) => theme.fontSize.sm};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.color.accentSoft};
  }
`;

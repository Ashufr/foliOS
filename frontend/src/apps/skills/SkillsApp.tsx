"use client";

import { skills } from "@/data/profile";

import { Chip, Chips, Heading, Muted, Page, SectionTitle } from "../shared/ui";

export default function SkillsApp() {
  return (
    <Page>
      <div>
        <Heading>Skills</Heading>
        <Muted>What Ashu works with day to day.</Muted>
      </div>
      {Object.entries(skills).map(([group, items]) => (
        <section key={group}>
          <SectionTitle>{group}</SectionTitle>
          <Chips>
            {items.map((skill) => (
              <Chip key={skill}>{skill}</Chip>
            ))}
          </Chips>
        </section>
      ))}
    </Page>
  );
}

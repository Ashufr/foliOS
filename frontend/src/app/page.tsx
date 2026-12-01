import { person, projects } from "@/data/profile";
import { FoliOS } from "@/os/FoliOS";

/**
 * The page renders the interactive foliOS desktop. A visually hidden summary is rendered on the
 * server too, so search engines, link previews and screen-reader users get the essentials as text.
 */
export default function Home() {
  return (
    <>
      <section className="sr-only" aria-label="About Harashish Chaine">
        <h1>{person.name}</h1>
        <p>
          {person.headline}. {person.intro}
        </p>
        <h2>Projects</h2>
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              {project.title}: {project.summary}
            </li>
          ))}
        </ul>
        <p>
          Contact: <a href={`mailto:${person.email}`}>{person.email}</a>,{" "}
          <a href={person.links[0].href}>LinkedIn</a>
        </p>
      </section>
      <FoliOS />
    </>
  );
}

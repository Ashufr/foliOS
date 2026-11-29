import { ChatWidget } from "@/components/chat/ChatWidget";

const LINKS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/harashish/" },
  { label: "Email", href: "mailto:harashish03@gmail.com" },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-6 px-4 py-24">
      <p className="text-sm font-medium text-pink-600 dark:text-pink-400">Hi, I&apos;m</p>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Harashish Chaine</h1>
      <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
        SDE I at Bajaj Finserv Health. I build rule engines, workflow orchestrators, event-driven backends and AI
        infrastructure. Friends call me Ashu.
      </p>
      <p className="max-w-xl text-zinc-600 dark:text-zinc-400">
        Want to know more? Ask Sherdil, my slightly nervous assistant, in the corner. 🐶
      </p>
      <nav className="flex gap-4">
        {LINKS.map((l) => (
          <a
            key={l.label}
            href={l.href}
            className="text-sm font-medium underline decoration-pink-400 underline-offset-4 hover:text-pink-600"
            target={l.href.startsWith("http") ? "_blank" : undefined}
            rel={l.href.startsWith("http") ? "noreferrer" : undefined}
          >
            {l.label}
          </a>
        ))}
      </nav>
      <ChatWidget />
    </main>
  );
}

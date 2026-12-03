"use client";

import styled from "@emotion/styled";
import { type MouseEvent, useEffect, useState } from "react";

import { RESUME_DOWNLOAD_NAME, RESUME_PATH } from "@/data/profile";

import { Heading, LinkButton, Muted, Page } from "../shared/ui";

type Status = "checking" | "available" | "missing";

/** Shows the resume (served from R2) when it's reachable, and a friendly placeholder otherwise. */
export default function ResumeApp() {
  const status = useFileStatus(RESUME_PATH);

  if (status === "available") {
    return (
      <Viewer>
        <Toolbar>
          <LinkButton href={RESUME_PATH} download={RESUME_DOWNLOAD_NAME} onClick={downloadResume}>
            Download PDF
          </LinkButton>
        </Toolbar>
        <Frame src={RESUME_PATH} title="Resume of Harashish Chaine" />
      </Viewer>
    );
  }

  return (
    <Page>
      <Heading>Resume</Heading>
      <Muted>
        {status === "checking"
          ? "Fetching the resume…"
          : "The resume isn't uploaded yet. Sherdil looked everywhere, even under the bed. Ask him about Ashu's work in the meantime."}
      </Muted>
    </Page>
  );
}

/**
 * Browsers ignore `download` on cross-origin links, so fetch the PDF and save it under its proper name.
 * If that fails, the click falls through to the link, which opens the PDF.
 */
async function downloadResume(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
  try {
    const response = await fetch(RESUME_PATH);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const url = URL.createObjectURL(await response.blob());
    const link = Object.assign(document.createElement("a"), { href: url, download: RESUME_DOWNLOAD_NAME });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.warn("[foliOS] resume download failed", error);
    window.open(RESUME_PATH, "_blank", "noopener");
  }
}

/** Checks once (HEAD request) whether a static file exists, so the app never shows a broken PDF frame. */
function useFileStatus(path: string): Status {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    const controller = new AbortController();
    fetch(path, { method: "HEAD", signal: controller.signal })
      .then((response) => setStatus(response.ok ? "available" : "missing"))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          console.warn("[foliOS] resume check failed", error);
          setStatus("missing");
        }
      });
    return () => controller.abort();
  }, [path]);

  return status;
}

const Viewer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

const Toolbar = styled.div`
  display: flex;
  justify-content: flex-end;
  padding: ${({ theme }) => theme.space(2)} ${({ theme }) => theme.space(3)};
  border-bottom: 1px solid ${({ theme }) => theme.color.border};
`;

const Frame = styled.iframe`
  flex: 1;
  width: 100%;
  border: 0;
  background: ${({ theme }) => theme.color.surfaceSunken};
`;

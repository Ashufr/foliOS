import { describe, expect, it } from "vitest";

import { CATALOG, matchCommand } from "./index";

const target = (message: string) => {
  const match = matchCommand(message, CATALOG);
  return match?.action.type === "open" ? match.action.target : (match?.action.type ?? null);
};

describe("matchCommand (Tier 0 intents)", () => {
  it.each([
    ["open resume", "resume"],
    ["Show me his projects", "projects"],
    ["please open the contact page", "contact"],
    ["take me to experience", "experience"],
    ["open the BRE project", "projects/bre"],
    ["show rule engine", "projects/bre"],
    ["open ai gateway", "projects/ai-gateway"],
    ["open Ashu's resume!", "resume"],
    ["launch skills", "skills"],
    ["show credits", "settings/general"],
    ["open inspiration", "settings/general"],
    ["show rishit's portfolio", "settings/general"],
  ])("opens the right thing for %j", (message, expected) => {
    expect(target(message)).toBe(expected);
  });

  it.each([
    ["resume kholo", "resume"],
    ["projects dikhao", "projects"],
    ["contact page khol do", "contact"],
  ])("understands Hinglish commands: %j", (message, expected) => {
    expect(target(message)).toBe(expected);
  });

  it.each([
    ["open resme", "resume"],
    ["show projcts", "projects"],
  ])("tolerates typos: %j", (message, expected) => {
    expect(target(message)).toBe(expected);
  });

  it.each([["resume"], ["projects"], ["cv"]])("treats a bare app name as a command: %j", (message) => {
    expect(matchCommand(message, CATALOG)).not.toBeNull();
  });

  it.each([
    ["give me a tour"],
    ["start the walkthrough"],
    ["show me around"],
    ["how does this site work"],
  ])("recognises tour requests: %j", (message) => {
    expect(target(message)).toBe("start_tour");
  });

  it.each([
    ["What projects has he worked on?"],
    ["Does Ashu play cricket?"],
    ["tell me about his work at Bajaj"],
    ["hi"],
    ["is he good at volleyball and chess and football"],
    ["open the terminal"],
    ["his tour of the office was fun"],
    ["what inspired this site?"],
    ["who is rishit shivesh"],
    [""],
  ])("leaves questions and unknown things to the model: %j", (message) => {
    expect(matchCommand(message, CATALOG)).toBeNull();
  });
});

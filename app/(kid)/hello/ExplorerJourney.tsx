"use client";

import { useState } from "react";
import { WARMUP } from "@/lib/content/warmup";
import { initialFormState } from "@/lib/forms";
import { markMissionFound } from "../today/actions";
import { finishOnboarding } from "./actions";
import { CardStep } from "./CardStep";
import { CelebrateStep } from "./CelebrateStep";
import { MeetPipStep } from "./MeetPipStep";
import { PromiseStep } from "./PromiseStep";
import { ReadyStep } from "./ReadyStep";
import { StepDots } from "./StepDots";
import { WakePipStep } from "./WakePipStep";
import { WarmupStep } from "./WarmupStep";

const TOTAL = 7;
const FOUND_WORDS: Record<string, string> = { leaf: "a green leaf", plant: "a green plant", other: "something green" };

type ExplorerJourneyProps = {
  nickname: string;
  avatarEmoji: string;
  since: string;
  sparkTitle: string | null;
  sparkEmoji: string | null;
};

/** "Become a Nature Explorer": seven short steps, one per screen (docs/design.md section 3.2). */
export function ExplorerJourney(props: ExplorerJourneyProps) {
  const [step, setStep] = useState(1);
  const [found, setFound] = useState("something green");
  const [badges, setBadges] = useState<string[]>([]);
  const next = () => setStep((s) => Math.min(TOTAL, s + 1));

  async function saveWarmup(choice: string): Promise<string | null> {
    const form = new FormData();
    form.set("sparkId", WARMUP.id);
    try {
      const result = await markMissionFound(initialFormState, form);
      if (result.error) return result.error;
      setFound(FOUND_WORDS[choice] ?? "something green");
      setBadges(result.newBadges ?? []);
      next();
      return null;
    } catch {
      return "Oops! That didn't save. Let's try again.";
    }
  }

  return (
    <div className="flex min-h-[80vh] flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <StepDots step={step} total={TOTAL} />
        <form action={finishOnboarding}>
          <button type="submit" className="btn-ghost whitespace-nowrap text-sm">
            Grown-ups: skip
          </button>
        </form>
      </div>
      <div key={step} className="rise-in flex flex-1 flex-col justify-center">
        {step === 1 ? <WakePipStep onNext={next} /> : null}
        {step === 2 ? <MeetPipStep nickname={props.nickname} onNext={next} /> : null}
        {step === 3 ? <PromiseStep onNext={next} /> : null}
        {step === 4 ? <CardStep nickname={props.nickname} avatarEmoji={props.avatarEmoji} since={props.since} onNext={next} /> : null}
        {step === 5 ? <WarmupStep onFound={saveWarmup} /> : null}
        {step === 6 ? <CelebrateStep nickname={props.nickname} found={found} badges={badges} onNext={next} /> : null}
        {step === 7 ? <ReadyStep sparkTitle={props.sparkTitle} sparkEmoji={props.sparkEmoji} /> : null}
      </div>
    </div>
  );
}

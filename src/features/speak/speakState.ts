import { markStepDone } from "../../lib/routineDb";
import { takesToDelete } from "../../lib/speakQueue";
import { getSpeakScheduler, rateTake, type TakeGrade } from "../../lib/speakSrs";
import type { Take } from "../../lib/recorder";
import type { Passage, PassageRef } from "../../types/store";
import { spoken } from "./spokenState";

const store = () => import("../../lib/db").then((m) => m.db);

/**
 * Save a rated take: the recording, the passage's new schedule and the review log. Old
 * takes beyond the first and the latest few are deleted. Marks today's Speak along done.
 */
export async function saveTake(
  ref: PassageRef,
  id: string,
  take: Take,
  grade: TakeGrade,
): Promise<Passage> {
  const db = await store();
  const scheduler = await getSpeakScheduler();
  const now = new Date();
  const result = await db.transaction("rw", db.passages, db.reviews, db.recordings, async () => {
    const before = await db.passages.get(id);
    const { passage, log } = rateTake(scheduler, before, ref, grade, now);
    const recordingId = await db.recordings.add({
      passageId: id,
      kind: "take",
      created: now,
      mimeType: take.mimeType,
      durationMs: Math.round(take.durationMs),
      data: take.data,
    });
    await db.passages.put(passage);
    await db.reviews.add({
      ...log,
      target: "passage",
      targetId: id,
      ...(recordingId === undefined ? {} : { recordingId }),
    });
    const takes = await db.recordings.where("passageId").equals(id).toArray();
    await db.recordings.bulkDelete(takesToDelete(takes));
    return passage;
  });
  await markStepDone("speak");
  spoken.value = new Map(spoken.value).set(id, result);
  return result;
}

import { AnimationSequence } from '../../types';
import { directAnimationScene, StoryDirectorRequest } from './aiDirector';
import { refineAnimation, RefinementResult } from './aiRefinement';

export interface GenerationRequest extends StoryDirectorRequest {}

export async function generateAnimationSequence(req: GenerationRequest): Promise<AnimationSequence> {
  // Use the advanced AI Director & Scene Compiler pipeline:
  // User Prompt -> AI Director -> Structured Scene Beats -> Scene Compiler -> Frame-by-frame Tracks -> Synchronized Sequence
  return await directAnimationScene(req);
}

export function refineAnimationWithAI(sequence: AnimationSequence, instruction: string): RefinementResult {
  return refineAnimation(sequence, instruction);
}

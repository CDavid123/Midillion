import type {Answer} from '../lib/match';

export type Prompt = {id: string; text: string; answers: readonly Answer[]};

export const a = (name: string, ...aliases: string[]): Answer => ({name, aliases});

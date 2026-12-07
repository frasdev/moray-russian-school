export type PaceMode = '15m' | '30m';
export type StressMode = 'always' | 'learning' | 'hidden';
export type LemmaStatus = 'unknown' | 'learning' | 'known';
export type StrandType = 'input' | 'output' | 'language_focused' | 'fluency';

export interface CyrillicWordExample {
  word: string;
  ipa: string;
  glossEs: string;
  noteEs?: string;
}

export interface CyrillicLetterItem {
  upper: string;
  lower: string;
  ipa: string;
  articulationEs: string;
  trapEs?: string;
  examples: CyrillicWordExample[];
}

export interface CyrillicGroup {
  id: 'true_friends' | 'false_friends' | 'new_and_sibilants' | 'paired_vowels_signs';
  title: string;
  subtitle: string;
  ruleEs: string;
  letters: CyrillicLetterItem[];
}

export interface CyrillicDrillItem {
  id: string;
  word: string;
  ipa: string;
  promptEs: string;
  requiredGroupIds: Array<CyrillicGroup['id']>;
  soundHintEs: string;
  contextClueEs: string;
  options: string[];
  correctIndex: number;
  feedbackEs: string;
}

export interface HvptClip {
  speaker: 'Elena (Voz A)' | 'Dmitri (Voz B)' | 'Nativa (Referencia)';
  audioUrl: string;
}

export interface HvptTrialItem {
  id: string;
  contrastId: 'palatalization' | 'y_vs_i' | 'b_vs_v_devoicing' | 'stress_akanye';
  contrastLabel: string;
  promptEs: string;
  choiceA: { label: string; ipa: string; glossEs: string };
  choiceB: { label: string; ipa: string; glossEs: string };
  correctChoice: 'A' | 'B';
  speaker: string;
  audioUrl: string;
  explanationEs: string;
}

export interface VoiceSample {
  id: string;
  label: string;
  focusEs: string;
  textRu: string;
  f5StressText: string;
  translationEs: string;
  audioUrl: string;
}

export interface StoryToken {
  surface: string;
  lemma: string;
  pos: 'noun' | 'verb' | 'adj' | 'pron' | 'prep' | 'adv' | 'conj' | 'part' | 'num';
  morphLabelEs: string;
  glossEs: string;
  ipa: string;
  caseTag?: 'Nom' | 'Prep' | 'Acus' | 'Gen' | 'Inst' | 'Dat';
  aspectPair?: string;
  falseFriendNote?: string;
}

export interface StorySentence {
  id: string;
  textRu: string;
  translationEs: string;
  audioUrl: string;
  tokens: StoryToken[];
}

export interface ComprehensionQuestion {
  id: string;
  questionEs: string;
  optionsEs: string[];
  correctIndex: number;
  explanationEs: string;
}

export interface Story {
  id: string;
  order: number;
  phase: 'Fase 0' | 'Fase 1';
  caseFocus: string;
  titleRu: string;
  titleEs: string;
  wordCount: number;
  targetNoteEs: string;
  sentences: StorySentence[];
  questions: ComprehensionQuestion[];
}

export interface PiDrillItem {
  id: string;
  kind: 'referential' | 'affective';
  category: 'Acusativo OVS' | 'Caso Preposicional' | 'Genitivo / DOM' | 'Aspecto Pasado' | 'Dativo Experimentante';
  nonPositional: boolean;
  sentenceRu: string;
  audioUrl?: string;
  questionEs: string;
  optionsEs: string[];
  correctIndex?: number;
  whyEs: string;
}

export interface CaseReferenceRow {
  caseName: string;
  questionEs: string;
  functionEs: string;
  sgExampleRu: string;
  plNoteEs: string;
}

export interface SrsCardSeed {
  id: string;
  template: 'cloze' | 'aspect' | 'listening_mined';
  category: string;
  lemma: string;
  promptEs: string;
  sentenceRu: string;
  clozeHintEs?: string;
  answerRu: string;
  translationEs: string;
  explanationEs: string;
  audioUrl?: string;
}

export interface SrsCardRecord extends SrsCardSeed {
  stability: number;
  stabilityFast: number;
  difficulty: number;
  state: number;
  scheduleStatus: 'new' | 'learning' | 'review';
  dueAt: string;
  lastReviewAt: string | null;
  reps: number;
  lapses: number;
  scheduledDays: number;
  learningStep: number;
  createdAt: string;
}

export interface RevlogRecord {
  id?: number;
  cardId: string;
  rating: number;
  stateBefore: number;
  reviewedAt: string;
  scheduledDays: number;
}

export interface PiResultRecord {
  id?: number;
  drillId: string;
  category: string;
  nonPositional: boolean;
  correct: boolean;
  answeredAt: string;
}

export interface HvptResultRecord {
  id?: number;
  trialId: string;
  contrastId: string;
  correct: boolean;
  answeredAt: string;
}

export interface StrandLogRecord {
  id?: number;
  strand: StrandType;
  minutes: number;
  loggedAt: string;
  note?: string;
}

export interface FluencyResultRecord {
  id?: number;
  storyId: string;
  wpm: number;
  comprehensionPct: number;
  counted: boolean;
  recordedAt: string;
}

export interface UserSettings {
  id: 'default';
  pace: PaceMode;
  stressMode: StressMode;
  dailyNewLimit: number;
  desiredRetention: number;
  phase0Completed: boolean;
  visitedCyrillicGroups?: Array<CyrillicGroup['id']>;
  showPhonetics?: boolean;
}

export type ConversationVoice = 'female_studio' | 'male_studio';

export interface ConversationDialogueLine {
  id: string;
  speaker: ConversationVoice;
  speakerName: string;
  speakerNameEs: string;
  textRu: string;
  pronEs: string;
  translationEs: string;
  noteEs?: string;
  audioUrl: string;
}

export interface ConversationChunk {
  id: string;
  voice: ConversationVoice;
  textRu: string;
  pronEs: string;
  meaningEs: string;
  usageEs: string;
  audioUrl: string;
}

export interface BuilderTile {
  textRu: string;
  pronEs: string;
  glossEs: string;
  audioUrl: string;
}

export interface BuilderChallenge {
  id: string;
  voice: ConversationVoice;
  promptEs: string;
  targetRu: string;
  pronEs: string;
  correctTiles: BuilderTile[];
  distractorTiles: BuilderTile[];
  tipEs: string;
  audioUrl: string;
}

export interface ListenRespondTurn {
  id: string;
  promptAudioId: string;
  promptSpeaker: ConversationVoice;
  promptRu: string;
  promptPronEs: string;
  promptEs: string;
  promptAudioUrl: string;
  modelReplyAudioId: string;
  modelReplySpeaker: ConversationVoice;
  modelReplyRu: string;
  modelReplyPronEs: string;
  modelReplyEs: string;
  modelReplyAudioUrl: string;
  hintEs: string;
}

export interface ConversationUnit {
  id: string;
  order: number;
  titleEs: string;
  subtitleEs: string;
  goalEs: string;
  dialogue: ConversationDialogueLine[];
  chunks: ConversationChunk[];
  builderChallenges: BuilderChallenge[];
  listenRespond: ListenRespondTurn[];
}

export interface CombinatorEnding {
  id: string;
  endingRu: string;
  endingPronEs: string;
  endingEs: string;
  fullId: string;
  voice: ConversationVoice;
  fullTextRu: string;
  fullPronEs: string;
  fullTranslationEs: string;
  audioUrl: string;
}

export interface CombinatorStem {
  id: string;
  textRu: string;
  pronEs: string;
  meaningEs: string;
  endings: CombinatorEnding[];
}

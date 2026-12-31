export interface DailyWord {
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
}

const WORD_BANK: DailyWord[] = [
  {
    word: 'Integrity',
    partOfSpeech: 'noun',
    meaning: 'Being honest and having strong moral principles.',
    example: 'He handled the project with complete integrity.',
  },
  {
    word: 'Resilient',
    partOfSpeech: 'adjective',
    meaning: 'Able to recover quickly from setbacks or tough times.',
    example: 'She stayed resilient and bounced back stronger.',
  },
  {
    word: 'Clarity',
    partOfSpeech: 'noun',
    meaning: 'The quality of being clear, easy to understand, and focused.',
    example: 'Writing down your goals gives you clarity.',
  },
  {
    word: 'Diligent',
    partOfSpeech: 'adjective',
    meaning: 'Showing careful and steady effort in your work.',
    example: 'Consistent, diligent practice beats last-minute cramming.',
  },
  {
    word: 'Composure',
    partOfSpeech: 'noun',
    meaning: 'The state of feeling calm and in control of yourself.',
    example: 'He kept his composure during the tough interview.',
  },
  {
    word: 'Pragmatic',
    partOfSpeech: 'adjective',
    meaning: 'Dealing with things sensibly and realistically.',
    example: 'We took a pragmatic approach to ship the app on time.',
  },
];

export function getDailyWords(date = new Date()): DailyWord[] {
  const dayOfYear = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
      Date.UTC(date.getFullYear(), 0, 0)) /
      86400000
  );
  const start = (dayOfYear * 2) % WORD_BANK.length;
  return [WORD_BANK[start], WORD_BANK[(start + 1) % WORD_BANK.length]];
}

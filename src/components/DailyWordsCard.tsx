import { getDailyWords } from '../utils/dailyWords';

export function DailyWordsCard() {
  const words = getDailyWords();

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
      <p className="text-xs font-medium uppercase tracking-wider text-white/50">
        Daily Words
      </p>
      <div className="mt-3 space-y-3">
        {words.map((item) => (
          <div key={item.word}>
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-white">{item.word}</span>
              <span className="text-xs italic text-white/50">
                {item.partOfSpeech}
              </span>
            </div>
            <p className="text-sm text-white/80">{item.meaning}</p>
            <p className="mt-0.5 text-xs text-white/50">“{item.example}”</p>
          </div>
        ))}
      </div>
    </div>
  );
}

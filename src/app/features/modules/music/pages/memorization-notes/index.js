import { Chords } from './chord.dic'

const MemorizationNotes = () => (
  <div className="mx-auto max-w-7xl">
    <div className="mb-6">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-kimoyo-300">Música</p>
      <h1 className="heading mt-1 text-2xl">Acordes</h1>
      <p className="mt-1 text-vibranium-400">
        Pasa el cursor (o toca) una tarjeta para ver las notas del acorde.
      </p>
    </div>
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
      {Chords.map((chord) => (
        <button
          type="button"
          key={chord.chord}
          className="panel-glow group flex aspect-square flex-col items-center justify-center p-4 focus:outline-none focus-visible:border-kimoyo-400"
        >
          <span className="font-display text-3xl font-black text-metal transition-all duration-500 group-hover:-translate-y-2 group-hover:text-4xl group-focus:-translate-y-2">
            {chord.chord}
          </span>
          <span className="mt-3 flex gap-3 font-display text-lg text-kimoyo-300 opacity-0 transition-all duration-500 group-hover:opacity-100 group-focus:opacity-100">
            {[chord.note1, chord.note2, chord.note3, chord.note4]
              .filter(Boolean)
              .map((n, i) => (
                <span key={i}>{n}</span>
              ))}
          </span>
        </button>
      ))}
    </div>
  </div>
)

export default MemorizationNotes

import { Chords } from './chord.dic'

const MemorizationNotes = () => (
  <div className="mx-auto max-w-5xl">
    <p className="label">Música</p>
    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-vibranium-100">Acordes</h1>
    <p className="mt-2 text-vibranium-400">
      Pasa el cursor (o toca) una tarjeta para ver las notas del acorde.
    </p>
    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
      {Chords.map((chord) => (
        <button
          type="button"
          key={chord.chord}
          className="panel-hover group flex aspect-square flex-col items-center justify-center focus:outline-none focus-visible:border-kimoyo-500"
        >
          <span className="text-3xl font-semibold text-vibranium-100">{chord.chord}</span>
          <span className="mt-2 flex gap-2 text-sm text-kimoyo-400 opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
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

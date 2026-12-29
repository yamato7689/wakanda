import { Chords } from './chord.dic'

const MemorizationNotes = () => (
  <>
    <h1 className="title">Acordes</h1>
    <p className="mt-6 max-w-lg text-xl text-vibranium-200">
      Di las notas de cada acorde y luego tócalo, o pasa el cursor, para comprobar.
    </p>
    <div className="mt-14 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
      {Chords.map((chord) => (
        <button
          type="button"
          key={chord.chord}
          className="group flex aspect-[3/4] flex-col justify-between rounded-lg bg-onyx-800 p-4 text-left text-vibranium-100 transition-colors hover:bg-action hover:text-action-text focus:bg-action focus:text-action-text focus:outline-none focus-visible:ring-2 focus-visible:ring-kimoyo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-onyx-950"
        >
          <span className="text-6xl font-semibold leading-none tracking-[-0.04em]">{chord.chord}</span>
          <span className="flex gap-3 text-lg font-medium opacity-0 group-hover:opacity-100 group-focus:opacity-100">
            {[chord.note1, chord.note2, chord.note3, chord.note4]
              .filter(Boolean)
              .map((n, i) => (
                <span key={i}>{n}</span>
              ))}
          </span>
        </button>
      ))}
    </div>
  </>
)

export default MemorizationNotes

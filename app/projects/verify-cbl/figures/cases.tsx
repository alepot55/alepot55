import { cells } from "@/components/figures/cells"

const row = "wipe mt-2 grid grid-cols-[repeat(21,minmax(0,1fr))] gap-[3px] lg:grid-cols-[repeat(42,minmax(0,1fr))]"

/** The 42 cases in the two recorded runs (benchmarks/runner.py): Z3 alone, and Z3 for less time with random inputs after it. */
export function Cases() {
  return (
    <div className="narrow space-y-8 text-note">
      <div>
        <p className="font-semibold">Z3 alone, 5 seconds for each case</p>
        <div className={row} aria-hidden="true">
          {cells(20, "bg-out")}
          {cells(22, "border border-rest")}
        </div>
        <p className="mt-2">
          20 settled <span className="text-mute">(14 differ, 6 proved equal), and 22 out of time</span>
        </p>
      </div>
      <div>
        <p className="font-semibold">Z3 for 2 seconds, then random inputs</p>
        <div className={row} aria-hidden="true">
          {cells(19, "bg-out")}
          {cells(23, "bg-out-2")}
        </div>
        <p className="mt-2">
          42 settled, all right <span className="text-mute">(19 by Z3, 23 by random inputs)</span>
        </p>
      </div>
    </div>
  )
}

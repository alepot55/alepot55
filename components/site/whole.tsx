/** Words in large type, where the ends of the lines are seen first: a word with a hyphen in it is not cut there. */
export function Whole({ children }: { children: string }) {
  return children.split(/(\S+-\S+)/).map((part, i) => (i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part))
}

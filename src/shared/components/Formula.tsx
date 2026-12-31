/** Sets the numbers in a chemical formula as subscripts. */
export function Formula({ children }: { children: string }) {
  return (
    <span className="formula">
      {children.split(/(\d+)/).map((part, i) => (/^\d+$/.test(part) ? <sub key={i}>{part}</sub> : part))}
    </span>
  );
}

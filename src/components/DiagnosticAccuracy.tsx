import { accuracySource, accuracyValues, type AccuracyClaim } from "@/lib/diagnosticAccuracy";
export function DiagnosticAccuracy({ claim }: { claim: AccuracyClaim }) {
  const values = accuracyValues(claim), source = accuracySource(claim);
  if (!values.length) return <span className="text-muted-foreground">No sourced numerical estimate available.{claim.context && <span className="block">{claim.context}</span>}{source && <a href={source} target="_blank" rel="noopener noreferrer" className="ml-1 text-primary underline">Study reference</a>}</span>;
  return <span className="diagnostic-accuracy"><span>{values.join(" · ")}</span>{claim.context && <span className="block text-muted-foreground">{claim.context}</span>}<a href={source!} target="_blank" rel="noopener noreferrer" className="ml-1 text-primary underline">Study reference</a></span>;
}

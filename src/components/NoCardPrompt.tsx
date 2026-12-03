import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NoCardPrompt() {
  const [copied, setCopied] = useState(false);
  const [fallbackLink, setFallbackLink] = useState("");

  async function copyLink() {
    const link = new URL("/pulse", window.location.origin).href;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setFallbackLink("");
    } catch {
      setCopied(false);
      setFallbackLink(link);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Your company not here? No card yet – ask a senior who interned there to add one.</p>
      <Button variant="outline" className="h-auto min-h-9 whitespace-normal text-left" onClick={copyLink}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}Copy link to the senior form
      </Button>
      {copied && <p role="status" className="text-sm text-muted-foreground">Link copied.</p>}
      {fallbackLink && <div className="space-y-2">
        <p role="status" className="text-sm text-muted-foreground">Couldn't copy. Select and copy the link below.</p>
        <Input aria-label="Link to the senior form" value={fallbackLink} readOnly onFocus={(event) => event.target.select()} />
      </div>}
    </div>
  );
}
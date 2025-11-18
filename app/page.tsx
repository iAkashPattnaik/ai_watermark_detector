"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./theme-toggle";

interface WatermarkMatch {
  char: string;
  unicode: string;
  index: number;
  type: string;
}

export default function AIWatermarkDetector() {
  const [inputText, setInputText] = useState("");
  const [detectedWatermarks, setDetectedWatermarks] = useState<
    WatermarkMatch[]
  >([]);
  const [mode, setMode] = useState<"input" | "output">("input");

  // AI watermark patterns to detect
  const watermarkPatterns = [
    { char: "—", name: "Em Dash", regex: /—/g },
    { char: "–", name: "En Dash", regex: /–/g },
    { char: "\u200B", name: "Zero-Width Space", regex: /\u200B/g },
    { char: "\u200C", name: "Zero-Width Non-Joiner", regex: /\u200C/g },
    { char: "\u200D", name: "Zero-Width Joiner", regex: /\u200D/g },
    { char: "\u200A", name: "Hair Space", regex: /\u200A/g },
    { char: "\u2009", name: "Thin Space", regex: /\u2009/g },
    { char: "\u00A0", name: "Non-Breaking Space", regex: /\u00A0/g },
    { char: "\u2006", name: "Six-Per-Em Space", regex: /\u2006/g },
    { char: "\u2007", name: "Figure Space", regex: /\u2007/g },
    { char: "\u2008", name: "Punctuation Space", regex: /\u2008/g },
    { char: "\u205F", name: "Medium Mathematical Space", regex: /\u205F/g },
    { char: "\u00AD", name: "Soft Hyphen", regex: /\u00AD/g },
    { char: "\u2060", name: "Word Joiner", regex: /\u2060/g },
    { char: "\uFEFF", name: "BOM", regex: /\uFEFF/g },
    { char: "\u202F", name: "Narrow No-Break Space", regex: /\u202F/g },
    { char: "\u3000", name: "Ideographic Space", regex: /\u3000/g },
  ];

  const [enabledDetections, setEnabledDetections] = useState<
    Record<string, boolean>
  >(Object.fromEntries(watermarkPatterns.map((p) => [p.name, true])));
  const [normalizationOptions, setNormalizationOptions] = useState({
    nfkc: false,
    asciiQuotes: false,
    asciiDashes: false,
    stripZeroWidths: false,
  });
  const [replaceRules, setReplaceRules] = useState<
    Record<string, "none" | "space" | "dash" | "ascii">
  >(Object.fromEntries(watermarkPatterns.map((p) => [p.name, "none"])));
  const [density, setDensity] = useState(0);

  const detectWatermarks = (text: string) => {
    const matches: WatermarkMatch[] = [];

    watermarkPatterns
      .filter((p) => enabledDetections[p.name])
      .forEach((pattern) => {
        let match;
        while ((match = pattern.regex.exec(text)) !== null) {
          matches.push({
            char: match[0],
            unicode: `U+${match[0]
              .charCodeAt(0)
              .toString(16)
              .toUpperCase()
              .padStart(4, "0")}`,
            index: match.index,
            type: pattern.name,
          });
        }
      });

    setDetectedWatermarks(matches);
    const totalChars = text.length || 1;
    setDensity(matches.length / totalChars);
  };

  const handleTextChange = (value: string) => {
    setInputText(value);
  };

  const executeDetection = () => {
    detectWatermarks(inputText);
    setMode("output");
  };

  const resetView = () => {
    setMode("input");
  };

  const escapeHtml = (text: string) => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };

  const getUnicodeLabel = (c: string) =>
    `U+${(c.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0")}`;

  const toAsciiQuotesAndDashes = (text: string) =>
    text
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u2014\u2015]/g, "-")
      .replace(/[\u2013]/g, "-");

  const stripZeroWidthsFn = (text: string) =>
    text.replace(/[\u200B\u200C\u200D\u2060\uFEFF]/g, "");

  const applyNormalization = (text: string) => {
    let t = text;
    if (normalizationOptions.nfkc) t = t.normalize("NFKC");
    if (normalizationOptions.asciiQuotes || normalizationOptions.asciiDashes)
      t = toAsciiQuotesAndDashes(t);
    if (normalizationOptions.stripZeroWidths) t = stripZeroWidthsFn(t);
    return t;
  };

  const applyReplaceRules = (text: string) => {
    let t = text;
    watermarkPatterns.forEach((p) => {
      const rule = replaceRules[p.name];
      if (rule === "none") return;
      if (rule === "space") t = t.replace(p.regex, " ");
      if (rule === "dash") t = t.replace(p.regex, "-");
      if (rule === "ascii") {
        const asciiChar = /space|joiner|non-joiner|separator|break/i.test(
          p.name
        )
          ? " "
          : "-";
        t = t.replace(p.regex, asciiChar);
      }
    });
    return t;
  };

  const getCleanedText = () => applyReplaceRules(applyNormalization(inputText));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        mode === "input" &&
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "enter"
      ) {
        e.preventDefault();
        executeDetection();
      }
      if (mode === "output" && e.key === "Escape") {
        e.preventDefault();
        resetView();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mode, inputText]);

  const renderHighlightedText = () => {
    if (!inputText || detectedWatermarks.length === 0) {
      return escapeHtml(inputText).replace(/\n/g, "<br>");
    }

    // Sort matches by index in reverse order to avoid index shifting
    const sortedMatches = [...detectedWatermarks].sort(
      (a, b) => b.index - a.index
    );
    let result = escapeHtml(inputText);

    // Replace each match with highlighted version
    sortedMatches.forEach((match) => {
      const before = result.slice(0, match.index);
      const after = result.slice(match.index + match.char.length);
      const highlightedChar = escapeHtml(match.char);
      const highlighted = `<span class="bg-yellow-400 border border-yellow-600 rounded px-1 py-0.5 text-xs font-mono text-black font-semibold" title="${match.type} (${match.unicode})">${highlightedChar}<span class="text-black ml-1">${match.unicode}</span></span>`;
      result = before + highlighted + after;
    });

    // Preserve line breaks
    return result.replace(/\n/g, "<br>");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header with theme toggle */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="flex h-14 items-center justify-between w-full px-4 md:px-6">
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-semibold">AI Watermark Detector</h1>
          </div>
          <div className="flex items-center space-x-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="w-full py-8 px-4 md:px-6">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            AI Watermark Detector
          </h1>
          <p className="text-lg text-muted-foreground">
            Paste text from AI sources to detect hidden watermarks and special
            characters
          </p>
          <div className="mt-4 flex items-center justify-center gap-3">
            <span className="text-sm text-muted-foreground">Intensity</span>
            <Progress
              value={Math.min(100, Math.round(density * 100))}
              className="w-40"
            />
            <span className="text-sm font-medium">
              {Math.round(density * 100)}%
            </span>
          </div>
        </div>

        <div className="space-y-6">
          {mode === "input" ? (
            <Card className="p-6 shadow-lg w-full md:max-w-2xl lg:max-w-3xl mx-auto">
              <div className="space-y-4">
                <label
                  htmlFor="text-input"
                  className="block text-sm font-medium text-foreground"
                >
                  Paste your text here:
                </label>
                <Textarea
                  id="text-input"
                  placeholder="Paste text from ChatGPT or other AI sources here..."
                  className="min-h-[250px] max-h-[250px] text-base font-mono resize-none overflow-y-auto"
                  value={inputText}
                  onChange={(e) => handleTextChange(e.target.value)}
                />
                <div className="flex flex-col md:flex-row md:justify-between items-stretch md:items-center gap-3">
                  <div className="flex items-starts flex-col md:flex-row gap-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={normalizationOptions.nfkc}
                        onCheckedChange={(v) =>
                          setNormalizationOptions((o) => ({ ...o, nfkc: v }))
                        }
                      />
                      <span className="text-sm">NFKC</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={normalizationOptions.asciiQuotes}
                        onCheckedChange={(v) =>
                          setNormalizationOptions((o) => ({
                            ...o,
                            asciiQuotes: v,
                          }))
                        }
                      />
                      <span className="text-sm">ASCII quotes/dashes</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={normalizationOptions.stripZeroWidths}
                        onCheckedChange={(v) =>
                          setNormalizationOptions((o) => ({
                            ...o,
                            stripZeroWidths: v,
                          }))
                        }
                      />
                      <span className="text-sm">Strip zero-widths</span>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end md:justify-end">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline">Detection</Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-64">
                        <DropdownMenuLabel>
                          Detect these characters
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setEnabledDetections(
                              Object.fromEntries(
                                watermarkPatterns.map((p) => [p.name, true])
                              )
                            );
                          }}
                        >
                          Detect All
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            setEnabledDetections(
                              Object.fromEntries(
                                watermarkPatterns.map((p) => [p.name, false])
                              )
                            );
                          }}
                        >
                          Allow All
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={(e) => {
                            e.preventDefault();
                            const recommended = new Set([
                              "Zero-Width Space",
                              "Zero-Width Non-Joiner",
                              "Zero-Width Joiner",
                              "Non-Breaking Space",
                              "Word Joiner",
                              "BOM",
                            ]);
                            setEnabledDetections(
                              Object.fromEntries(
                                watermarkPatterns.map((p) => [
                                  p.name,
                                  recommended.has(p.name),
                                ])
                              )
                            );
                          }}
                        >
                          Recommended
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {watermarkPatterns.map((p) => (
                          <DropdownMenuItem
                            key={p.name}
                            onSelect={(e) => e.preventDefault()}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div className="flex items-center gap-2">
                                <span
                                  className="bg-yellow-400 border border-yellow-600 rounded px-1 py-0.5 text-xs font-mono text-black font-semibold"
                                  title={`${p.name} (${getUnicodeLabel(
                                    p.char
                                  )})`}
                                >
                                  {p.char}
                                  <span className="text-black ml-1">
                                    {getUnicodeLabel(p.char)}
                                  </span>
                                </span>
                                <span>{p.name}</span>
                              </div>
                              <Switch
                                checked={enabledDetections[p.name]}
                                onCheckedChange={(checked) =>
                                  setEnabledDetections((prev) => ({
                                    ...prev,
                                    [p.name]: checked,
                                  }))
                                }
                              />
                            </div>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Button
                      onClick={executeDetection}
                      disabled={!inputText.trim()}
                    >
                      Execute
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-6 shadow-lg w-full md:max-w-2xl lg:max-w-3xl mx-auto">
              <Tabs defaultValue="highlighted">
                <div className="mb-4 flex flex-col md:flex-row items-center gap-4 justify-between">
                  <TabsList>
                    <TabsTrigger value="original">Original</TabsTrigger>
                    <TabsTrigger value="highlighted">Highlighted</TabsTrigger>
                    <TabsTrigger value="cleaned">Cleaned</TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="original">
                  <div className="min-h-[200px] max-h-[350px] p-4 bg-muted rounded-lg border text-base leading-relaxed overflow-y-auto font-mono whitespace-pre-wrap">
                    {inputText}
                  </div>
                </TabsContent>
                <TabsContent value="highlighted">
                  <div
                    className="min-h-[200px] max-h-[350px] p-4 bg-muted rounded-lg border text-base leading-relaxed overflow-y-auto font-mono whitespace-pre-wrap"
                    dangerouslySetInnerHTML={{
                      __html: renderHighlightedText(),
                    }}
                  />
                </TabsContent>
                <TabsContent value="cleaned">
                  <div className="min-h-[200px] max-h-[350px] p-4 bg-muted rounded-lg border text-base leading-relaxed overflow-y-auto font-mono whitespace-pre-wrap">
                    {getCleanedText()}
                  </div>
                </TabsContent>
              </Tabs>
              <div className="flex gap-2 self-end">
                <Button
                  variant="outline"
                  onClick={() =>
                    navigator.clipboard.writeText(getCleanedText())
                  }
                >
                  Copy Cleaned
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    const blob = new Blob([getCleanedText()], {
                      type: "text/plain",
                    });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "cleaned.txt";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Download .txt
                </Button>
              </div>
              <div className="flex justify-end">
                <Button variant="outline" onClick={resetView}>
                  Reset
                </Button>
              </div>
            </Card>
          )}

          {mode === "output" && inputText && (
            <Card className="p-6 shadow-lg w-full md:max-w-2xl lg:max-w-3xl mx-auto">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Details
              </h2>
              <div className="grid gap-3">
                <div className="flex items-center justify-between p-3 bg-background rounded-lg border">
                  <div className="text-sm text-muted-foreground">
                    Total characters: {inputText.length} • Total matches:{" "}
                    {detectedWatermarks.length}
                  </div>
                  <div className="text-sm font-medium">
                    Density: {Math.round(density * 100)}%
                  </div>
                </div>
                {detectedWatermarks.length > 0 ? (
                  detectedWatermarks.map((match, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-background rounded-lg border"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl font-mono">{match.char}</span>
                        <div>
                          <div className="font-medium text-foreground">
                            {match.type}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Unicode: {match.unicode}
                          </div>
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Position: {match.index}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-3 rounded-lg border bg-background text-sm text-muted-foreground">
                    No AI watermarks or special characters were found.
                  </div>
                )}
              </div>
            </Card>
          )}

          {mode === "output" &&
            inputText &&
            detectedWatermarks.length === 0 && (
              <Card className="p-6 shadow-lg border-green-500 bg-green-500/10 w-full md:max-w-2xl lg:max-w-3xl mx-auto">
                <h2 className="text-xl font-semibold text-green-700 dark:text-green-400 mb-2">
                  ✅ No Watermarks Detected
                </h2>
                <p className="text-green-600 dark:text-green-400">
                  No AI watermarks or special characters were found in the text.
                </p>
              </Card>
            )}
        </div>
      </div>
      <footer className="w-full border-t fixed bottom-0 bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
        <div className="flex items-center justify-between w-full px-4 md:px-6 py-6">
          <a
            href="https://www.akashpattnaik.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4"
          >
            akashpattnaik.dev
          </a>
          <div className="text-sm font-semibold italic tracking-wide">
            Built with ☕ by Akash Pattnaik
          </div>
        </div>
      </footer>
    </div>
  );
}

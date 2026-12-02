import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { FeatureHeader } from "../components/FeatureHeader";
import { FeedbackList } from "../components/IssueList";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Textarea } from "../components/ui/Textarea";
import { evaluateCreative } from "../lib/api";

export function CreativeEvaluate() {
  const [text, setText] = useState("Try Marketing-OS for decision support.");
  const evaluate = useMutation({
    mutationFn: () => evaluateCreative({ text }),
  });

  return (
    <div>
      <FeatureHeader
        eyebrow="Creative"
        title="クリエイティブを評価"
        description="広告文の明確さ・関連性・CTA・コンプライアンスについて、確かめる点を並べます。点数は付けません。新しいコピーの生成は行いません。"
      />
      <Card className="mb-8">
        <form
          className="grid gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            evaluate.mutate();
          }}
        >
          <Textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={6}
            placeholder="評価したい広告文"
            required
          />
          <div>
            <Button type="submit" disabled={evaluate.isPending}>
              {evaluate.isPending ? "評価中..." : "クリエイティブを評価する"}
            </Button>
          </div>
        </form>
      </Card>
      {evaluate.error instanceof Error && (
        <Card className="mb-6 border-danger text-danger">
          {evaluate.error.message}
        </Card>
      )}
      {evaluate.data && (
        <div className="space-y-6">
          <Card>
            <h2 className="text-xl font-light text-slate">確かめる点</h2>
            <p className="mt-2 text-sm text-slate-muted">AI</p>
            <ul className="mt-5 space-y-3">
              {evaluate.data.points.map((point) => (
                <li
                  key={point.aspect}
                  className="rounded-2xl border border-border px-4 py-3"
                >
                  <p className="text-sm text-slate-muted">{point.aspect}</p>
                  <p className="mt-1 text-slate">{point.note}</p>
                </li>
              ))}
            </ul>
          </Card>
          {evaluate.data.missing.length > 0 && (
            <Card>
              <h2 className="text-xl font-light text-slate">
                AI が返しませんでした
              </h2>
              <p className="mt-3 text-slate">
                {evaluate.data.missing.join(", ")}
              </p>
            </Card>
          )}
          <FeedbackList items={evaluate.data.feedback} />
        </div>
      )}
    </div>
  );
}

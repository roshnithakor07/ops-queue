"use client";

import { useState, type SubmitEvent } from "react";
import { PRIORITY_LABELS } from "@/lib/labels";
import { SKILLS } from "@/lib/types";
import { createRequestSchema, type CreateRequestInput } from "@/lib/validation";

type Props = { onCreate: (input: CreateRequestInput) => Promise<boolean> };

const field =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 focus:border-blue-600 focus:outline-2 focus:outline-blue-200";

export function RequestForm({ onCreate }: Props) {
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const parsed = createRequestSchema.safeParse({
      title: data.get("title"),
      priority: Number(data.get("priority")),
      skill: data.get("skill"),
      effortPoints: Number(data.get("effortPoints")),
    });

    if (!parsed.success) {
      setErrors(parsed.error.issues.map((issue) => issue.message));
      return;
    }

    setErrors([]);
    setSaving(true);
    const created = await onCreate(parsed.data);
    setSaving(false);
    if (created) form.reset();
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Add request</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="col-span-2 text-sm">
          Title
          <input name="title" className={field} placeholder="3-120 characters" />
        </label>
        <label className="text-sm">
          Priority
          <select name="priority" defaultValue="2" className={field}>
            {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          Skill
          <select name="skill" className={field}>
            {SKILLS.map((skill) => (
              <option key={skill} value={skill}>{skill}</option>
            ))}
          </select>
        </label>
        <label className="col-span-2 text-sm">
          Effort (1-5)
          <input name="effortPoints" type="number" min={1} max={5} defaultValue={1} className={field} />
        </label>
        <button
          disabled={saving}
          className="col-span-2 rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700 disabled:opacity-50"
        >
          {saving ? "Adding..." : "Add request"}
        </button>
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="mt-3 text-sm text-red-700">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </form>
  );
}
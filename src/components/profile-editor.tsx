"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getErrorMessage,
  getMyProfile,
  getSkills,
  saveMyProfile,
  type Skill,
} from "./api-client";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheckCircle,
  IconSearch,
  IconSpinner,
} from "./icons";

export function ProfileEditor() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [skills, setSkills] = useState<Skill[]>([]);

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [bio, setBio] = useState("");
  const [teachIds, setTeachIds] = useState<number[]>([]);
  const [learnIds, setLearnIds] = useState<number[]>([]);
  const [skillSearch, setSkillSearch] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saved, setSaved] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [profile, skillList] = await Promise.all([getMyProfile(), getSkills()]);
      setFullName(profile.full_name ?? "");
      setDepartment(profile.department ?? "");
      setBio(profile.bio ?? "");
      setTeachIds((profile.teach ?? []).map((s) => s.id));
      setLearnIds((profile.learn ?? []).map((s) => s.id));
      setSkills(skillList);
    } catch (err) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [profile, skillList] = await Promise.all([getMyProfile(), getSkills()]);
        if (!active) return;
        setFullName(profile.full_name ?? "");
        setDepartment(profile.department ?? "");
        setBio(profile.bio ?? "");
        setTeachIds((profile.teach ?? []).map((s) => s.id));
        setLearnIds((profile.learn ?? []).map((s) => s.id));
        setSkills(skillList);
      } catch (err) {
        if (!active) return;
        setLoadError(getErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  const groupedSkills = useMemo(() => {
    const query = skillSearch.trim().toLowerCase();
    const groups = new Map<string, Skill[]>();
    for (const skill of skills) {
      if (
        query &&
        !skill.name.toLowerCase().includes(query) &&
        !skill.category.toLowerCase().includes(query)
      ) {
        continue;
      }
      const list = groups.get(skill.category) ?? [];
      list.push(skill);
      groups.set(skill.category, list);
    }
    return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [skills, skillSearch]);

  const teachSet = useMemo(() => new Set(teachIds), [teachIds]);
  const learnSet = useMemo(() => new Set(learnIds), [learnIds]);

  function toggleTeach(id: number) {
    setSaved(false);
    setSaveError("");
    if (teachSet.has(id)) {
      setTeachIds((prev) => prev.filter((x) => x !== id));
    } else if (!learnSet.has(id)) {
      if (teachIds.length >= 30) {
        setSaveError("You can choose up to 30 skills to teach.");
        return;
      }
      setTeachIds((prev) => [...prev, id]);
    }
  }

  function toggleLearn(id: number) {
    setSaved(false);
    setSaveError("");
    if (learnSet.has(id)) {
      setLearnIds((prev) => prev.filter((x) => x !== id));
    } else if (!teachSet.has(id)) {
      if (learnIds.length >= 30) {
        setSaveError("You can choose up to 30 skills to learn.");
        return;
      }
      setLearnIds((prev) => [...prev, id]);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setSaveError("Full name is required.");
      return;
    }

    setSaving(true);
    setSaveError("");
    setSaved(false);
    try {
      const updated = await saveMyProfile({
        full_name: trimmedName,
        department: department.trim(),
        bio: bio.trim(),
        teach: teachIds,
        learn: learnIds,
      });
      setFullName(updated.full_name);
      setDepartment(updated.department);
      setBio(updated.bio);
      setTeachIds(updated.teach.map((s) => s.id));
      setLearnIds(updated.learn.map((s) => s.id));
      setSaved(true);
    } catch (err) {
      setSaveError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5" role="status" aria-label="Loading profile">
        <div className="h-9 w-48 animate-pulse rounded-xl bg-slate-200" />
        <div className="card h-56 animate-pulse bg-slate-100" />
        <div className="card h-64 animate-pulse bg-slate-100" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div role="alert" className="card mx-auto my-6 max-w-lg border-red-300 bg-red-50 p-6 text-center">
        <IconAlertCircle className="mx-auto h-8 w-8 text-red-700" />
        <h1 className="mt-3 text-xl font-medium text-slate-900">Couldn&apos;t load your profile</h1>
        <p className="mt-1 text-sm text-red-900">{loadError}</p>
        <button type="button" onClick={loadData} className="btn mt-5">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-5xl font-medium tracking-tight text-slate-900">My Profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Choose the skills you teach and want to learn so classmates can match with you.
          </p>
        </div>
        <Link href="/dashboard/matches" className="btn-outline self-start sm:self-auto">
          View matches
          <IconArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="stagger grid items-start gap-6 xl:grid-cols-[22rem_1fr]">
        {/* Basic details */}
        <section className="card space-y-4 rounded-3xl p-7 xl:sticky xl:top-10">
          <h2 className="text-xl font-medium text-slate-900">Student details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="profile-name" className="block text-sm font-semibold text-slate-800">
                Full name <span className="text-red-700">*</span>
              </label>
              <input
                id="profile-name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setSaved(false);
                }}
                required
                maxLength={80}
                placeholder="Your name"
                className="input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="profile-department"
                className="block text-sm font-semibold text-slate-800"
              >
                Department
              </label>
              <input
                id="profile-department"
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setSaved(false);
                }}
                maxLength={80}
                placeholder="e.g., Computer Science"
                className="input"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="profile-bio" className="block text-sm font-semibold text-slate-800">
                Short bio
              </label>
              <span className="text-xs font-medium tabular-nums text-slate-500">
                {bio.length}/300
              </span>
            </div>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(e) => {
                setBio(e.target.value);
                setSaved(false);
              }}
              rows={3}
              maxLength={300}
              placeholder="Share what you're excited to teach or learn, and your preferred study times."
              className="input resize-y"
            />
          </div>
        </section>

        {/* Skill pickers */}
        <section className="card space-y-5 rounded-3xl p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-medium text-slate-900">Your skills</h2>
              <p className="text-sm text-slate-600">
                A skill can only be in one list—either <strong>Teach</strong> or{" "}
                <strong>Learn</strong>.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={skillSearch}
                onChange={(e) => setSkillSearch(e.target.value)}
                placeholder="Filter skills..."
                aria-label="Filter skills"
                className="input pl-9 py-2"
              />
            </div>
          </div>

          {/* Selection summary */}
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            <span className="rounded-md border border-teach-muted bg-teach-soft px-3 py-1 text-teach">
              Teaching: {teachIds.length}
            </span>
            <span className="rounded-md border border-learn-muted bg-learn-soft px-3 py-1 text-learn">
              Learning: {learnIds.length}
            </span>
          </div>

          {skills.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
              No skills are available yet. Ask the database teammate to seed the skills table.
            </p>
          ) : groupedSkills.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-600">
              No skills match &ldquo;{skillSearch}&rdquo;.
            </p>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Teach column */}
              <div className="space-y-4 rounded-xl border border-teach-muted bg-teach-soft/40 p-4">
                <h3 className="text-base font-bold text-teach">Skills I teach</h3>
                {groupedSkills.map(([category, list]) => (
                  <div key={`teach-${category}`} className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {category}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {list.map((skill) => {
                        const active = teachSet.has(skill.id);
                        const blocked = learnSet.has(skill.id);
                        return (
                          <button
                            key={skill.id}
                            type="button"
                            disabled={blocked || saving}
                            aria-pressed={active}
                            onClick={() => toggleTeach(skill.id)}
                            title={blocked ? "Already in your Learn list" : undefined}
                            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                              active
                                ? "border-accent bg-accent text-slate-900"
                                : "border-slate-300 bg-white text-slate-800 hover:border-teach"
                            }`}
                          >
                            {skill.name}
                            {blocked ? " (Learn)" : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Learn column */}
              <div className="space-y-4 rounded-xl border border-learn-muted bg-learn-soft/40 p-4">
                <h3 className="text-base font-bold text-learn">Skills I want to learn</h3>
                {groupedSkills.map(([category, list]) => (
                  <div key={`learn-${category}`} className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      {category}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {list.map((skill) => {
                        const active = learnSet.has(skill.id);
                        const blocked = teachSet.has(skill.id);
                        return (
                          <button
                            key={skill.id}
                            type="button"
                            disabled={blocked || saving}
                            aria-pressed={active}
                            onClick={() => toggleLearn(skill.id)}
                            title={blocked ? "Already in your Teach list" : undefined}
                            className={`cursor-pointer rounded-xl border px-3 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                              active
                                ? "border-learn bg-learn text-white"
                                : "border-slate-300 bg-white text-slate-800 hover:border-learn"
                            }`}
                          >
                            {skill.name}
                            {blocked ? " (Teach)" : ""}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {saveError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
          >
            <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{saveError}</span>
          </div>
        )}

        {saved && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teach-muted bg-teach-soft px-4 py-3 text-sm font-semibold text-teach"
          >
            <span className="inline-flex items-center gap-2">
              <IconCheckCircle className="h-4 w-4 shrink-0" />
              Profile saved!
            </span>
            <Link href="/dashboard/matches" className="underline underline-offset-4 hover:text-teach">
              See your matches now
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className="btn px-6 py-3 text-base">
            {saving && <IconSpinner className="h-4 w-4" />}
            {saving ? "Saving..." : "Save profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

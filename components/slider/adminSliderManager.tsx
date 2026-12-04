"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DotsSixVertical,
  PencilSimple,
  Plus,
  Trash,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { resolveMediaUrl } from "@/lib/media";
import { useHomeSliders } from "@/hooks/useHomeSliders";
import type {
  HomeSlider,
  HomeSliderInput,
  HomeSliderType,
} from "@/types/homeSlider";
import { defaultSliderImage } from "@/types/homeSlider";

type Props = { type: HomeSliderType };
type FormState = Omit<HomeSliderInput, "image"> & { image: File | null };
const empty = (slider_type: HomeSliderType): FormState => ({
  slider_type,
  title: "",
  highlight: "",
  description: "",
  image: null,
  image_alt: "",
  image_label: "",
  action_label: "",
  action_url: "",
  metadata: {},
  is_active: true,
});
const metadataFields = [
  ["location", "City / location"],
  ["address", "Address"],
  ["phone", "Phone"],
  ["price_range", "Price range"],
  ["map_url", "Directions link"],
  ["social", "Social link"],
  ["contact", "Contact details"],
] as const;

export function AdminSliderManager({ type }: Props) {
  const { sliders, isLoading, isSaving, create, update, remove, reorder } =
    useHomeSliders(type);
  const [form, setForm] = useState<FormState>(() => empty(type));
  const [editing, setEditing] = useState<HomeSlider | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [tab, setTab] = useState<"list" | "create">("list");
  const ordered = useMemo(
    () => [...sliders].sort((a, b) => a.sort_order - b.sort_order),
    [sliders],
  );
  const title = type === "hero" ? "Home page slider" : "Shop slider";
  useEffect(
    () => () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  function reset() {
    setEditing(null);
    setPreview(null);
    setForm(empty(type));
    setTab("list");
  }
  function edit(slider: HomeSlider) {
    setEditing(slider);
    setPreview(resolveMediaUrl(slider.image || defaultSliderImage(type)));
    setForm({
      ...empty(type),
      ...slider,
      image: null,
      metadata: slider.metadata || {},
    });
    setTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      if (editing) await update({ id: editing.id, input: form });
      else await create(form);
      notifySuccess(editing ? "Slider updated." : "Slider created.");
      reset();
    } catch (error) {
      notifyError(error);
    }
  }
  async function removeSlider(id: number) {
    try {
      await remove(id);
      notifySuccess("Slider removed.");
      if (editing?.id === id) reset();
    } catch (error) {
      notifyError(error);
    }
  }
  async function drop(targetId: number) {
    if (!draggedId || draggedId === targetId) return;
    const from = ordered.findIndex((item) => item.id === draggedId);
    const to = ordered.findIndex((item) => item.id === targetId);
    const next = [...ordered];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setDraggedId(null);
    try {
      await reorder(
        next.map((item, index) => ({ id: item.id, sort_order: index + 1 })),
      );
      notifySuccess("Slider order saved.");
    } catch (error) {
      notifyError(error);
    }
  }
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mb-8">
        <p className="text-xs font-bold tracking-[0.18em] text-brand-gray-5 uppercase">
          Homepage content
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] text-brand sm:text-5xl">
          {title}.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-light">
          Manage the cards shown on the public home page. Drag cards below to
          set their display order.
        </p>
      </div>
      <div className="mb-7 inline-flex rounded-full border border-[#dce4da] bg-white p-1">
        <button
          className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === "list" ? "bg-brand-2 text-white" : "text-brand"}`}
          onClick={() => setTab("list")}
          type="button"
        >
          Slider list
        </button>
        <button
          className={`rounded-full px-5 py-2 text-sm font-semibold ${tab === "create" ? "bg-brand-2 text-white" : "text-brand"}`}
          onClick={() => {
            setEditing(null);
            setPreview(null);
            setForm(empty(type));
            setTab("create");
          }}
          type="button"
        >
          Create slider
        </button>
      </div>
      {tab === "create" && (
        <form
          className="rounded-[28px] border border-[#e1e8df] bg-white p-5 shadow-[0_18px_50px_-42px_rgba(31,60,51,.55)] sm:p-7"
          onSubmit={submit}
        >
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-brand">
              {editing ? "Edit slider" : "Add slider"}
            </h2>
            {editing && (
              <Button type="button" variant="outline" onPress={reset}>
                <X />
                Cancel
              </Button>
            )}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={type === "hero" ? "Heading" : "Shop name"}>
              <Input
                required
                value={form.title}
                onChange={(event) => set("title", event.target.value)}
              />
            </Field>
            <Field
              label={
                type === "hero" ? "Italic highlight" : "Image label (optional)"
              }
            >
              <Input
                value={
                  type === "hero"
                    ? form.highlight || ""
                    : form.image_label || ""
                }
                onChange={(event) =>
                  set(
                    type === "hero" ? "highlight" : "image_label",
                    event.target.value,
                  )
                }
              />
            </Field>
            <Field label="Description" wide>
              <textarea
                className="min-h-24 w-full rounded-3xl bg-input/50 px-4 py-3 text-sm outline-none ring-brand/20 focus:ring-3"
                value={form.description || ""}
                onChange={(event) => set("description", event.target.value)}
              />
            </Field>
            <Field label="Button label">
              <Input
                value={form.action_label || ""}
                onChange={(event) => set("action_label", event.target.value)}
                placeholder="e.g. Explore the market"
              />
            </Field>
            <Field label={type === "shop" ? "Shop page link" : "Button link"}>
              <Input
                value={form.action_url || ""}
                onChange={(event) => set("action_url", event.target.value)}
                placeholder={
                  type === "shop" ? "/shop/your-shop-slug" : "/products"
                }
              />
            </Field>
            {type === "hero" && (
              <>
                <Field label="Image alt text">
                  <Input
                    value={form.image_alt || ""}
                    onChange={(event) => set("image_alt", event.target.value)}
                  />
                </Field>
                <Field label="Image badge">
                  <Input
                    value={form.image_label || ""}
                    onChange={(event) => set("image_label", event.target.value)}
                  />
                </Field>
              </>
            )}
            {type === "shop" &&
              metadataFields.map(([key, label]) => (
                <Field key={key} label={label}>
                  <Input
                    value={form.metadata?.[key] || ""}
                    onChange={(event) =>
                      set("metadata", {
                        ...form.metadata,
                        [key]: event.target.value,
                      })
                    }
                  />
                </Field>
              ))}
            <Field label="Image" wide>
              <div className="flex flex-wrap items-center gap-4">
                <input
                  accept="image/jpeg,image/png,image/webp"
                  className="block text-sm text-brand-light file:mr-4 file:rounded-full file:border-0 file:bg-brand-2 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                  type="file"
                  onChange={(event) => {
                    const file = event.target.files?.[0] || null;
                    set("image", file);
                    if (file) setPreview(URL.createObjectURL(file));
                  }}
                />
                {preview && (
                  <img
                    alt="Slider preview"
                    className="h-20 w-32 rounded-2xl object-cover"
                    src={preview}
                  />
                )}
              </div>
            </Field>
          </div>
          <label className="mt-6 inline-flex cursor-pointer items-center gap-3 text-sm font-medium text-brand">
            <input
              checked={form.is_active !== false}
              className="size-4 accent-[#174e46]"
              type="checkbox"
              onChange={(event) => set("is_active", event.target.checked)}
            />
            Show this slide publicly
          </label>
          <div className="mt-6">
            <Button
              className="bg-brand-2 text-white hover:bg-brand disabled:opacity-45"
              isDisabled={isSaving}
              type="submit"
            >
              <Plus />
              {isSaving
                ? "Saving…"
                : editing
                  ? "Save changes"
                  : "Create slider"}
            </Button>
          </div>
        </form>
      )}
    {tab === "list" && <section className="mt-10">
        <p className="text-xs font-bold tracking-[0.18em] text-brand-gray-5 uppercase">
          Drag to arrange
        </p>
        <h2 className="mt-2 font-serif text-3xl text-brand">Published order</h2>
        {isLoading ? (
          <p className="mt-5 text-brand-light">Loading sliders…</p>
        ) : ordered.length === 0 ? (
          <div className="mt-5 rounded-3xl border border-dashed border-[#d9e3d7] bg-white p-8 text-brand-light">
            No sliders yet. Create the first one above.
          </div>
        ) : (
          <div className="mt-5 grid gap-3">
            {ordered.map((slider, index) => (
              <article
                key={slider.id}
                draggable
                onDragEnd={() => setDraggedId(null)}
                onDragOver={(event) => event.preventDefault()}
                onDragStart={() => setDraggedId(slider.id)}
                onDrop={() => drop(slider.id)}
                className="group flex cursor-grab items-center gap-4 rounded-3xl border border-[#e1e8df] bg-white p-3 transition hover:border-[#afc6b4] active:cursor-grabbing"
              >
                <DotsSixVertical
                  className="shrink-0 text-brand-gray-4"
                  size={25}
                />
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#eef4ea] text-sm font-bold text-brand-2">
                  {index + 1}
                </span>
                <img
                  alt=""
                  className="h-14 w-20 rounded-2xl object-cover"
                  src={resolveMediaUrl(
                    slider.image || defaultSliderImage(type),
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-brand">
                    {slider.title}
                  </p>
                  <p className="mt-1 text-xs text-brand-light">
                    {slider.is_active
                      ? "Visible on homepage"
                      : "Hidden from homepage"}
                  </p>
                </div>
                <Button
                  aria-label={`Edit ${slider.title}`}
                  size="icon"
                  variant="outline"
                  onPress={() => edit(slider)}
                >
                  <PencilSimple />
                </Button>
                <Button
                  aria-label={`Delete ${slider.title}`}
                  size="icon"
                  variant="destructive"
                  onPress={() => removeSlider(slider.id)}
                >
                  <Trash />
                </Button>
              </article>
            ))}
          </div>
        )}
    </section>}
    </div>
  );
}
function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "md:col-span-2" : ""}>
      <span className="mb-2 block text-sm font-semibold text-brand">
        {label}
      </span>
      {children}
    </label>
  );
}

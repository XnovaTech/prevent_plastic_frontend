"use client";

import { useMemo, useState } from "react";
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
import { useShopSliders } from "@/hooks/useShopSliders";
import {
  defaultShopSliderImage,
  type ShopSlider,
  type ShopSliderInput,
} from "@/types/shopSlider";

type FormState = Omit<ShopSliderInput, "image"> & { image: File | null };
const empty = (): FormState => ({
  title: "",
  description: "",
  image: null,
  image_alt: "",
  image_label: "",
  location: "",
  address: "",
  phone: "",
  price_range: "",
  social_url: "",
  map_url: "",
  contact_details: "",
  is_active: true,
});
const fields: [keyof FormState, string][] = [
  ["location", "City / location"],
  ["address", "Address"],
  ["phone", "Phone"],
  ["price_range", "Price range"],
  ["social_url", "Social media URL"],
  ["map_url", "Google Maps URL"],
  ["contact_details", "Contact details"],
];

export function AdminShopSliderManager() {
  const { sliders, isLoading, isSaving, create, update, remove, reorder } =
    useShopSliders();
  const [tab, setTab] = useState<"list" | "create">("list");
  const [form, setForm] = useState<FormState>(empty);
  const [editing, setEditing] = useState<ShopSlider | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const ordered = useMemo(
    () => [...sliders].sort((a, b) => a.sort_order - b.sort_order),
    [sliders],
  );
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));
  function reset() {
    setEditing(null);
    setPreview(null);
    setForm(empty());
    setTab("list");
  }
  function edit(slider: ShopSlider) {
    setEditing(slider);
    setPreview(resolveMediaUrl(slider.image || defaultShopSliderImage));
    setForm({ ...empty(), ...slider, image: null });
    setTab("create");
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      if (editing) await update({ id: editing.id, input: form });
      else await create(form);
      notifySuccess(editing ? "Shop slider updated." : "Shop slider created.");
      reset();
    } catch (error) {
      notifyError(error);
    }
  }
  async function removeSlider(id: number) {
    try {
      await remove(id);
      notifySuccess("Shop slider removed.");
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
      notifySuccess("Shop slider order saved.");
    } catch (error) {
      notifyError(error);
    }
  }
  return (
    <div className="mx-auto max-w-[1320px] px-5 py-10 sm:px-8 lg:px-12">
      <div className="mb-8">
        <p className="text-xs font-bold tracking-[.18em] text-brand-gray-5 uppercase">
          Homepage content
        </p>
        <h1 className="mt-2 font-serif text-4xl tracking-[-.04em] text-brand sm:text-5xl">
          Shop slider.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-light">
          Trusted-shop cards are independent from marketplace vendors. A card
          opens its saved social media or Google Maps link.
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
            setForm(empty());
            setPreview(null);
            setTab("create");
          }}
          type="button"
        >
          Create slider
        </button>
      </div>
      {tab === "create" ? (
        <form
          className="rounded-[28px] border border-[#e1e8df] bg-white p-5 shadow-[0_18px_50px_-42px_rgba(31,60,51,.55)] sm:p-7"
          onSubmit={submit}
        >
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-2xl text-brand">
              {editing ? "Edit shop slider" : "Create shop slider"}
            </h2>
            {editing && (
              <Button onPress={reset} type="button" variant="outline">
                <X />
                Cancel
              </Button>
            )}
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Shop name">
              <Input
                required
                value={form.title}
                onChange={(event) => set("title", event.target.value)}
              />
            </Field>
            <Field label="Image label">
              <Input
                value={form.image_label || ""}
                onChange={(event) => set("image_label", event.target.value)}
                placeholder="e.g. TRUSTED SHOP"
              />
            </Field>
            <Field label="Description" wide>
              <textarea
                className="min-h-24 w-full rounded-3xl bg-input/50 px-4 py-3 text-sm outline-none ring-brand/20 focus:ring-3"
                value={form.description || ""}
                onChange={(event) => set("description", event.target.value)}
              />
            </Field>
            {fields.map(([key, label]) => (
              <Field key={key} label={label}>
                <Input
                  value={String(form[key] || "")}
                  onChange={(event) => set(key, event.target.value as never)}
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
                    alt="Shop slider preview"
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
      ) : (
        <section>
          <p className="text-xs font-bold tracking-[.18em] text-brand-gray-5 uppercase">
            Drag to arrange
          </p>
          <h2 className="mt-2 font-serif text-3xl text-brand">Slider list</h2>
          {isLoading ? (
            <p className="mt-5 text-brand-light">Loading sliders…</p>
          ) : ordered.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-dashed border-[#d9e3d7] bg-white p-8 text-brand-light">
              No trusted shops yet.
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              {ordered.map((slider, index) => (
                <article
                  className="group flex cursor-grab items-center gap-4 rounded-3xl border border-[#e1e8df] bg-white p-3 active:cursor-grabbing"
                  draggable
                  key={slider.id}
                  onDragEnd={() => setDraggedId(null)}
                  onDragOver={(event) => event.preventDefault()}
                  onDragStart={() => setDraggedId(slider.id)}
                  onDrop={() => drop(slider.id)}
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
                      slider.image || defaultShopSliderImage,
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-brand">
                      {slider.title}
                    </p>
                    <p className="mt-1 text-xs text-brand-light">
                      {slider.is_active
                        ? "Visible on public shop slider"
                        : "Hidden from public shop slider"}
                    </p>
                  </div>
                  <Button
                    aria-label={`Edit ${slider.title}`}
                    onPress={() => edit(slider)}
                    size="icon"
                    variant="outline"
                  >
                    <PencilSimple />
                  </Button>
                  <Button
                    aria-label={`Delete ${slider.title}`}
                    onPress={() => removeSlider(slider.id)}
                    size="icon"
                    variant="destructive"
                  >
                    <Trash />
                  </Button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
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

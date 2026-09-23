"use client";

import { Autocomplete } from "@base-ui/react/autocomplete";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { cn } from "@/lib/utils";

export type Option = { value: string; label: string };

type Common = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/** Pengganti <select>: pilih satu opsi, bisa diketik untuk mencari. */
export function SearchSelect({ options, value, onChange, className, ...input }: Common & { options: Option[] }) {
  return (
    <Combobox
      items={options}
      value={options.find((o) => o.value === value) ?? null}
      onValueChange={(o: Option | null) => onChange(o?.value ?? "")}
      itemToStringLabel={(o: Option) => o.label}
      isItemEqualToValue={(a: Option, b: Option) => a.value === b.value}
    >
      <ComboboxInput {...input} className={cn("h-10 w-full bg-background", className)} />
      <ComboboxContent>
        <ComboboxEmpty className="px-3 py-2.5 text-sm text-muted-foreground">Tidak ditemukan.</ComboboxEmpty>
        <ComboboxList>
          {(o: Option) => (
            <ComboboxItem key={o.value} value={o} className="py-2 text-[15px] md:text-sm">
              {o.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

/** Isian bebas dengan saran yang bisa dicari (mis. kategori baru atau yang sudah ada). */
export function SuggestInput({ suggestions, value, onChange, className, ...input }: Common & { suggestions: string[] }) {
  return (
    <Autocomplete.Root items={suggestions} value={value} onValueChange={(v) => onChange(v)} openOnInputClick>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Autocomplete.Input render={<Input autoComplete="off" />} {...input} className={cn("pl-8", className)} />
      </div>
      <Autocomplete.Portal>
        <Autocomplete.Positioner sideOffset={6} align="start" className="isolate z-50">
          <Autocomplete.Popup className="max-h-(--available-height) w-(--anchor-width) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 data-[empty]:hidden">
            <Autocomplete.List className="max-h-64 overflow-y-auto overscroll-contain p-1">
              {(s: string) => (
                <Autocomplete.Item
                  key={s}
                  value={s}
                  className="flex cursor-default items-center rounded-md px-2 py-2 text-[15px] outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground md:text-sm"
                >
                  {s}
                </Autocomplete.Item>
              )}
            </Autocomplete.List>
          </Autocomplete.Popup>
        </Autocomplete.Positioner>
      </Autocomplete.Portal>
    </Autocomplete.Root>
  );
}

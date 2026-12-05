"use client";

import { useState } from "react";
import { isValid, type Errors } from "@/lib/validation";

/**
 * State form + validasi kustom (tanpa validasi bawaan HTML).
 * Error muncul setelah submit pertama, lalu diperbarui langsung saat mengetik.
 */
export function useForm<T extends Record<string, string>>(
  initial: T,
  validate: (v: T) => Errors<keyof T & string>,
  idPrefix = "" // bila ada dua form sejenis di satu halaman
) {
  type K = keyof T & string;
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors<K>>({});
  const [submitted, setSubmitted] = useState(false);

  // Fungsional agar aman dipanggil dari callback yang tertangkap lama (mis. onUpdate Tiptap)
  function set(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  // Setelah submit pertama, validasi ulang tiap kali nilai berubah. Disesuaikan saat render (bukan di effect)
  // agar tidak ada render ganda; error dari server (setErrors) bertahan sampai pengguna mengubah isian.
  const [checkedValues, setCheckedValues] = useState(values);
  if (submitted && values !== checkedValues) {
    setCheckedValues(values);
    setErrors(validate(values));
  }

  /** Validasi semua; fokus ke field pertama yang salah. */
  function check() {
    setSubmitted(true);
    setCheckedValues(values);
    const e = validate(values);
    setErrors(e);
    const firstKey = Object.keys(e)[0];
    if (firstKey) document.getElementById(idPrefix + firstKey)?.focus();
    return isValid(e);
  }

  function reset(next: T = initial) {
    setValues(next);
    setErrors({});
    setSubmitted(false);
  }

  /** Props untuk <Input>/<Textarea>/<select> dengan id = nama field. */
  function field(key: K) {
    return {
      id: idPrefix + key,
      name: key,
      value: values[key],
      onChange: (e: { target: { value: string } }) => set(key, e.target.value),
      "aria-invalid": errors[key] ? true : undefined,
      "aria-describedby": errors[key] ? `${idPrefix}${key}-error` : undefined,
    };
  }

  return { values, setValues, errors, setErrors, set, check, reset, field };
}

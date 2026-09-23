import { CircleAlert } from "lucide-react";

/** Pesan error di bawah field; id cocok dengan aria-describedby dari useForm().field(). */
export function FieldError({ name, message }: { name: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${name}-error`} className="mt-1.5 flex items-start gap-1.5 text-[13px] font-medium text-destructive">
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

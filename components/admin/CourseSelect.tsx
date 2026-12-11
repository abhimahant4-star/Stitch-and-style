"use client";

import { useEffect, useState } from "react";
import { Input, Select } from "@/components/ui/Form";

const OTHER = "__other__";

/**
 * Course picker: a dropdown of every course (website courses + courses students are enrolled in)
 * with an "Other" choice that reveals a text box for a name that is not on the list.
 */
export function CourseSelect({
  id,
  value,
  onChange,
  onBlur,
  options,
  invalid,
  placeholder = "Select a course",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  options: string[];
  invalid?: boolean;
  placeholder?: string;
}) {
  const known = options.some((o) => o.toLowerCase() === value.trim().toLowerCase());
  const [custom, setCustom] = useState(!!value && !known);

  // A value set from outside (e.g. picking a student) that is on the list switches back to the dropdown
  useEffect(() => {
    if (known) setCustom(false);
    else if (value) setCustom(true);
  }, [known, value]);

  const selected = custom ? OTHER : (options.find((o) => o.toLowerCase() === value.trim().toLowerCase()) ?? "");

  return (
    <div className="space-y-2">
      <Select
        id={id}
        value={selected}
        aria-invalid={invalid}
        onBlur={onBlur}
        onChange={(e) => {
          if (e.target.value === OTHER) {
            setCustom(true);
            onChange("");
          } else {
            setCustom(false);
            onChange(e.target.value);
          }
        }}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
        <option value={OTHER}>Other (type a name)…</option>
      </Select>
      {custom && (
        <Input
          aria-label="Course name"
          placeholder="Type the course name"
          value={value}
          aria-invalid={invalid}
          autoFocus
          onBlur={onBlur}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

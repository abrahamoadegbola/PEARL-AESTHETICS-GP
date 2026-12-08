import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_COUNTRY,
  OTHER_COUNTRIES,
  PRIORITY_COUNTRIES,
  combinePhone,
  dialCode,
  splitPhone,
  validatePhone,
} from "../../lib/phone";

// Phone number with a country code picker (UAE +971 by default).
//
// `value` / `onChange(value)` use the international form ("+971501234567"),
// so parents store one string. The visitor can type the number however they
// like: "050 123 4567", "50 123 4567" or "+44 7700 900123" (which also
// switches the country). It's tidied into the country's usual format when
// they leave the field.
//
// Invalid numbers show a message under the field once it has been touched
// (or straight away when `showError` is set, e.g. after a submit attempt),
// and are reported to the browser so a normal <form> won't submit.
//
// variant="boxed" matches <Field> (booking, checkout); variant="underline"
// matches the contact form.
export default function PhoneField({
  id = "phone",
  label = "Phone / WhatsApp",
  value,
  onChange,
  required = true,
  showError = false,
  variant = "boxed",
  labelClassName = "",
  className = "",
}) {
  const initial = splitPhone(value);
  const [country, setCountry] = useState(initial.country);
  const [national, setNational] = useState(initial.national);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef(null);

  // Follow the parent when it changes the value itself (e.g. clearing the
  // form), but not when the change came from this field.
  const [synced, setSynced] = useState(value);
  if (value !== synced) {
    const next = splitPhone(value, country);
    setSynced(value);
    setCountry(next.country);
    setNational(next.national);
  }

  const emit = (nextCountry, nextNational) => {
    const result = combinePhone(nextCountry, nextNational);
    setSynced(result.value);
    onChange(result.value);
    return result;
  };

  const handleNumber = (e) => {
    const typed = e.target.value;
    setNational(typed);
    const result = emit(country, typed);
    if (result.country !== country) setCountry(result.country);
  };

  const handleCountry = (e) => {
    const next = e.target.value;
    setCountry(next);
    emit(next, national);
    inputRef.current?.focus();
  };

  const handleBlur = () => {
    setTouched(true);
    // Tidy into the country's usual format ("50 123 4567") if it's valid.
    if (value && !validatePhone(value)) setNational(splitPhone(value, country).national);
  };

  const error = validatePhone(value, { required });
  const visibleError = (touched || showError) && error ? error : "";

  useEffect(() => {
    inputRef.current?.setCustomValidity(error);
  }, [error]);

  const errorId = `${id}-error`;
  const select = (
    <select
      aria-label="Country code"
      value={country}
      onChange={handleCountry}
      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
    >
      <optgroup label="Common">
        {PRIORITY_COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name} (+{c.dial})
          </option>
        ))}
      </optgroup>
      <optgroup label="All countries">
        {OTHER_COUNTRIES.map((c) => (
          <option key={c.code} value={c.code}>
            {c.name} (+{c.dial})
          </option>
        ))}
      </optgroup>
    </select>
  );

  const codeLabel = (
    <span className="flex items-center gap-1 font-body-md text-body-md text-on-surface pointer-events-none">
      <span className="font-label-caps text-[11px] tracking-wider text-outline">{country}</span>
      +{dialCode(country)}
      <span className="material-symbols-outlined text-[18px] text-outline -ml-0.5">expand_more</span>
    </span>
  );

  const inputProps = {
    ref: inputRef,
    id,
    name: id,
    type: "tel",
    inputMode: "tel",
    autoComplete: "tel-national",
    required,
    value: national,
    onChange: handleNumber,
    onBlur: handleBlur,
    // The browser blocked a submit because of this field: show why.
    onInvalid: () => setTouched(true),
    "aria-invalid": Boolean(visibleError),
    "aria-describedby": visibleError ? errorId : undefined,
  };

  const errorText = visibleError && (
    <p id={errorId} className="text-error text-sm mt-1.5" role="alert">
      {visibleError}
    </p>
  );

  if (variant === "underline") {
    return (
      <div className={`space-y-2 ${className}`}>
        <label className={labelClassName} htmlFor={id}>
          {label}
        </label>
        <div
          className={`flex items-center gap-3 border-b transition-colors focus-within:border-primary ${
            visibleError ? "border-error" : "border-outline-variant"
          }`}
        >
          <div className="relative flex-shrink-0 py-2.5 pr-1">
            {codeLabel}
            {select}
          </div>
          <input
            {...inputProps}
            placeholder={country === DEFAULT_COUNTRY ? "50 123 4567" : "Phone number"}
            className="flex-1 min-w-0 bg-transparent border-0 focus:ring-0 px-0 py-2.5 font-body-md text-body-md text-on-surface placeholder-outline"
          />
        </div>
        {errorText}
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        className={`flex h-14 rounded-xl border bg-surface-container-lowest shadow-sm transition-all focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 ${
          visibleError ? "border-error" : "border-outline-variant/70"
        }`}
      >
        <div className="relative flex items-center pl-4 pr-3 border-r border-outline-variant/50 rounded-l-xl hover:bg-surface-container-low transition-colors flex-shrink-0">
          {codeLabel}
          {select}
        </div>
        <div className="relative flex-1 min-w-0">
          <input
            {...inputProps}
            placeholder=" "
            className="peer w-full h-full bg-transparent border-0 rounded-r-xl pl-4 pr-4 pt-6 pb-2 font-body-md text-body-md text-on-surface focus:ring-0 focus:outline-none"
          />
          <label
            htmlFor={id}
            className="absolute left-4 top-2 font-label-caps text-[11px] uppercase tracking-widest text-outline transition-all pointer-events-none
              peer-placeholder-shown:text-[15px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-placeholder-shown:font-body-md peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2
              peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:uppercase peer-focus:tracking-widest peer-focus:font-label-caps peer-focus:text-primary"
          >
            {label}
          </label>
        </div>
      </div>
      {errorText}
    </div>
  );
}

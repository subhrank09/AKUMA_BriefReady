export default function TextArea({
  id,
  label,
  required = false,
  value,
  onChange,
  maxLength,
  placeholder,
  error,
  helper,
  rows = 8,
  disabled,
}) {
  const currentLength = (value || "").toString().length;
  const atLimit = maxLength != null && currentLength >= maxLength;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        {required && <span className="field__label-required" aria-hidden="true">*</span>}
      </label>
      <textarea
        id={id}
        className={cls("field__input", atLimit && "field__counter--limit")}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength || undefined}
        disabled={disabled}
        spellCheck={false}
      />
      <div className="field__note">
        {helper && <span className="field__helper">{helper}</span>}
        {maxLength != null && (
          <span className="field__counter">
            {currentLength} / {maxLength}
          </span>
        )}
      </div>
      {error && <div className="field__error">{error}</div>}
    </div>
  );
}

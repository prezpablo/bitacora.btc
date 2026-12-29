import type { CurrencyId, FxCurrency } from "@/domain/aprender-fx";

export function CurrencySelector({
  label,
  currencies,
  value,
  onChange,
  describedBy,
}: {
  label: string;
  currencies: readonly FxCurrency[];
  value: CurrencyId;
  onChange: (id: CurrencyId) => void;
  describedBy?: string;
}) {
  return (
    <fieldset className="space-y-2" aria-describedby={describedBy}>
      <legend className="font-medium">{label}</legend>
      <div className="ap-currency flex flex-wrap gap-2">
        {currencies.map((row) => {
          const checked = value === row.id;
          return (
            <label
              key={row.id}
              className="ap-touch ap-currency-opt inline-flex cursor-pointer items-center justify-center gap-1 px-3 font-bold"
              data-checked={checked ? "true" : "false"}
            >
              <input
                type="radio"
                className="sr-only"
                name="wallet-currency"
                value={row.id}
                checked={checked}
                onChange={() => onChange(row.id)}
              />
              {checked ? <span aria-hidden="true">✓</span> : null}
              {row.code}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

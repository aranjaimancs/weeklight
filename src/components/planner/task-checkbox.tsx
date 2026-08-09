import { Check } from "lucide-react";

type TaskCheckboxProps = {
  title: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
};

export function TaskCheckbox({ title, checked, disabled, onChange }: TaskCheckboxProps) {
  return (
    <label className="task-checkbox" onClick={(event) => event.stopPropagation()}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        aria-label={checked ? `Mark ${title} incomplete` : `Mark ${title} complete`}
      />
      <span aria-hidden="true">{checked ? <Check size={13} strokeWidth={3} /> : null}</span>
    </label>
  );
}

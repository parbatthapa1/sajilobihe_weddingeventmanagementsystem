import { useState } from "react";
import Input from "./Input";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <Input {...props} type={visible ? "text" : "password"} />
      <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600 select-none">
        <input
          type="checkbox"
          checked={visible}
          onChange={() => setVisible(!visible)}
          className="h-3.5 w-3.5 rounded accent-brand-600"
        />
        Show password
      </label>
    </div>
  );
}

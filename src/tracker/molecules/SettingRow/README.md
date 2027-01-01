# SettingRow

One setting: key, description, a control for its type (`settingControl`), where the value comes from, ceiling and plan-limit notes, and Reset. Controlled; the host writes the value. Carries `data-testid="setting-<key>"`. Level: molecules, tracker. Story title: `Molecules/SettingRow`.

Props: `entry`, `view`, `onSet`, `onUnset`, `pending`, `label`, `disabled`, `globalSettingsHref`. Type: `SettingRowProps` in `src/tracker/types`.

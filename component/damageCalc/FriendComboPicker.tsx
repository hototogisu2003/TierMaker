"use client";

import { useEffect, useRef, useState } from "react";
import { FRIEND_COMBO_PRESETS } from "@/lib/damageCalc/friendComboPresets";
import styles from "./DamageCalcTool.module.css";

const LEVELS = [
  { field: "power_120", label: "Lv120" },
  { field: "power_99", label: "Lv99" },
] as const;

const BATTLE_TYPES = [
  { id: "balance", label: "バランス/スピード型", numerator: 1, denominator: 1 },
  { id: "blast", label: "砲撃型", numerator: 7, denominator: 5 },
  { id: "power", label: "パワー型", numerator: 5, denominator: 7 },
] as const;

export type FriendComboSelection = {
  combo: (typeof FRIEND_COMBO_PRESETS)[number];
  level: (typeof LEVELS)[number];
  battleType: (typeof BATTLE_TYPES)[number];
};

function getPower({ combo, level, battleType }: FriendComboSelection) {
  const power = combo[level.field] * battleType.numerator / battleType.denominator;
  return battleType.id === "power" ? Math.floor(power) : power;
}

type Props = {
  r2BaseUrl: string;
  selection: FriendComboSelection | null;
  onSelect: (selection: FriendComboSelection, power: number) => void;
  onClose: () => void;
};

export default function FriendComboPicker({ r2BaseUrl, selection, onSelect, onClose }: Props) {
  const [level, setLevel] = useState(selection?.level ?? LEVELS[0]);
  const [battleType, setBattleType] = useState(selection?.battleType ?? BATTLE_TYPES[0]);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function applyOptions(nextLevel: FriendComboSelection["level"], nextBattleType: FriendComboSelection["battleType"]) {
    setLevel(nextLevel);
    setBattleType(nextBattleType);
    if (selection) {
      const nextSelection = { combo: selection.combo, level: nextLevel, battleType: nextBattleType };
      onSelect(nextSelection, getPower(nextSelection));
    }
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      id="friend-combo-picker"
      className={styles.resultModal}
      aria-labelledby="friend-combo-picker-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className={styles.resultModalHeader}>
        <h2 id="friend-combo-picker-title" className={styles.characterModalTitle}>友情コンボを選択</h2>
        <button type="button" className={styles.characterModalClose} onClick={onClose} aria-label="友情コンボ選択を閉じる">×</button>
      </div>
      <div className={styles.resultModalContent}>
        <div className={styles.friendComboPickerContent}>
          <fieldset className={styles.friendComboOptions}>
            <legend>レベル</legend>
            {LEVELS.map((option) => (
              <label key={option.field} className={styles.checkLabel}>
                <input type="radio" name="friend-combo-level" checked={level === option} onChange={() => applyOptions(option, battleType)} />
                {option.label}
              </label>
            ))}
          </fieldset>
          <fieldset className={styles.friendComboOptions}>
            <legend>戦型</legend>
            {BATTLE_TYPES.map((option) => (
              <label key={option.id} className={styles.checkLabel}>
                <input type="radio" name="friend-combo-battle-type" checked={battleType === option} onChange={() => applyOptions(level, option)} />
                {option.label}
              </label>
            ))}
          </fieldset>
          <div className={styles.friendComboResults}>
            {FRIEND_COMBO_PRESETS.map((combo) => {
              const option = { combo, level, battleType };
              const power = getPower(option);
              return (
                <button
                  key={combo.file_path}
                  type="button"
                  className={styles.friendComboResult}
                  aria-pressed={selection?.combo.file_path === combo.file_path}
                  onClick={() => onSelect(option, power)}
                >
                  <span className={styles.friendComboIcon}>
                    {r2BaseUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`${r2BaseUrl}/${combo.file_path}`} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
                    )}
                  </span>
                  <span className={styles.friendComboInfo}>
                    <strong>{combo.name}</strong>
                    <span>友情威力 {power.toLocaleString("ja-JP")}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </dialog>
  );
}

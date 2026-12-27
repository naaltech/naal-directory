"use client";

import { Button, InlineNotification, Modal, RadioButton, RadioButtonGroup } from "@carbon/react";
import { useState, useTransition } from "react";
import { TEACHER_DUTY } from "@/lib/labels.ts";
import type { TeacherDuty } from "@/lib/teachers.ts";
import { setTeacherDutyAction } from "../actions.ts";

/** Görevi değiştirir; yalnızca süper yöneticiye gösterilir */
export function DutyControl({ id, name, duty }: { id: number; name: string; duty: TeacherDuty }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<TeacherDuty>(duty);
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const close = () => {
    setOpen(false);
    setError(undefined);
  };
  const save = () =>
    start(async () => {
      const res = await setTeacherDutyAction(id, value);
      if (res.error) return setError(res.error);
      close();
    });

  return (
    <div className="mt-1">
      <Button
        kind="ghost"
        size="sm"
        onClick={() => {
          setValue(duty);
          setOpen(true);
        }}
      >
        Görevi değiştir
      </Button>
      <Modal
        open={open}
        modalHeading={`${name}: görev`}
        primaryButtonText={pending ? "Kaydediliyor…" : "Kaydet"}
        secondaryButtonText="Vazgeç"
        primaryButtonDisabled={pending || value === duty}
        onRequestClose={close}
        onRequestSubmit={save}
        size="sm"
      >
        <RadioButtonGroup
          legendText="Okuldaki görevi"
          name={`duty-${id}`}
          orientation="vertical"
          valueSelected={value}
          onChange={(v) => setValue(v as TeacherDuty)}
        >
          {Object.entries(TEACHER_DUTY).map(([key, label]) => (
            <RadioButton key={key} id={`duty-${id}-${key}`} value={key} labelText={label} />
          ))}
        </RadioButtonGroup>
        <p className="mt-4 text-xs text-helper">
          Müdür ve müdür yardımcısı portalda idare yetkisi alır: bütün sınıf listelerini görür, nöbet programını düzenler. Portalda sınav
          oluşturamaz ve API anahtarı kullanamaz. Değişiklik kayda geçer.
        </p>
        {error && <InlineNotification className="mt-4" kind="error" lowContrast hideCloseButton title="Kaydedilemedi" subtitle={error} />}
      </Modal>
    </div>
  );
}

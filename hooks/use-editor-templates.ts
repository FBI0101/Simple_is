import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import type { EditorSettings } from "@/lib/editor-options";

const STORAGE_KEY = "simple-is:editor-templates:v1";

export interface EditorTemplate extends EditorSettings {
  id: string;
  name: string;
  savedAt: number;
}

function isTemplate(value: unknown): value is EditorTemplate {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<EditorTemplate>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.aspectPreset === "string" &&
    typeof candidate.cropMode === "string" &&
    typeof candidate.backgroundColor === "string" &&
    typeof candidate.savedAt === "number"
  );
}

export function useEditorTemplates() {
  const [templates, setTemplates] = useState<EditorTemplate[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) setTemplates(parsed.filter(isTemplate));
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const persist = useCallback(async (next: EditorTemplate[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setTemplates(next);
  }, []);

  const saveTemplate = useCallback(
    async (name: string, settings: EditorSettings) => {
      const cleanName = name.trim();
      if (!cleanName) throw new Error("Digite um nome para o modelo.");
      const template: EditorTemplate = {
        ...settings,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: cleanName,
        savedAt: Date.now(),
      };
      await persist([template, ...templates]);
      return template;
    },
    [persist, templates],
  );

  const deleteTemplate = useCallback(
    async (id: string) => {
      await persist(templates.filter((template) => template.id !== id));
    },
    [persist, templates],
  );

  return { templates, ready, saveTemplate, deleteTemplate };
}

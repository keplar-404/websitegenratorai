"use client";

/**
 * hooks/use-attached-files.ts
 * ────────────────────────────
 * SRP: owns every concern related to file attachment —
 *   selecting, previewing, removing, and cleaning up object URLs.
 *
 * DIP: callers inject nothing — the hook is self-contained and testable
 *   without mocking file system or router.
 */

import { useState, useCallback, useEffect } from "react";
import type { AttachedFile } from "../types";
import { generateId } from "../utils";

export interface UseAttachedFilesReturn {
  attachedFiles: AttachedFile[];
  handleFileSelect: (files: FileList | File[]) => void;
  handleRemoveFile: (id: string) => void;
  clearFiles: () => void;
}

export function useAttachedFiles(): UseAttachedFilesReturn {
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);

  // Clean up all object URLs when the hook unmounts
  useEffect(() => {
    return () => {
      attachedFiles.forEach((f) => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileSelect = useCallback((files: FileList | File[]) => {
    const incoming: AttachedFile[] = Array.from(files).map((file) => ({
      file,
      id: generateId(),
      preview: file.type.startsWith("image/")
        ? URL.createObjectURL(file)
        : undefined,
    }));
    setAttachedFiles((prev) => [...prev, ...incoming]);
  }, []);

  const handleRemoveFile = useCallback((id: string) => {
    setAttachedFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((f) => f.id !== id);
    });
  }, []);

  const clearFiles = useCallback(() => {
    setAttachedFiles((prev) => {
      prev.forEach((f) => {
        if (f.preview) URL.revokeObjectURL(f.preview);
      });
      return [];
    });
  }, []);

  return { attachedFiles, handleFileSelect, handleRemoveFile, clearFiles };
}

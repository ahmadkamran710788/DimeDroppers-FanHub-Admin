"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/auth";
import { setFanhubSchoolId, SCHOOL_ID_KEY } from "@/utils/auth/session";
import { loadSavedSchool } from "@/utils/fanhub/get-saved-school";
import type { SavedSchool } from "@/utils/types/school";

interface SetupContextValue {
  savedSchool: SavedSchool | null;
  isLoading: boolean;
  // Why the school couldn't be read (null when it loaded, or there is none yet).
  error: string | null;
  // Call after Step 1 saves/updates the school so subsequent steps see fresh data.
  refreshSchool: () => Promise<void>;
}

const SetupContext = createContext<SetupContextValue | null>(null);

export function SetupProvider({ children }: { children: ReactNode }) {
  const [savedSchool, setSavedSchool] = useState<SavedSchool | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSchool = useCallback(async () => {
    setIsLoading(true);
    const { school, error } = await loadSavedSchool();
    // A failed refresh keeps the school already on screen.
    setSavedSchool((prev) => school ?? (error ? prev : null));
    setError(error);
    setIsLoading(false);
  }, []);

  // The school id lives in sessionStorage. A tab that already has it reads the school straight away,
  // alongside /me, instead of after it; a new tab starts without it, so it waits for /me (which knows it)
  // and seeds it first.
  const { org, isLoading: authLoading } = useAuth();
  const orgId = org?.id;

  // Which school id was read already, so /me arriving doesn't read it again (nor does React's dev double run).
  const loadedFor = useRef<string | null | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Fetch once when the shell mounts — all pages share this result.
  // isLoading already starts true, so only set state once the request resolves.
  useEffect(() => {
    if (authLoading && !sessionStorage.getItem(SCHOOL_ID_KEY)) return;
    if (orgId && !sessionStorage.getItem(SCHOOL_ID_KEY)) setFanhubSchoolId(orgId);
    const schoolId = sessionStorage.getItem(SCHOOL_ID_KEY);
    if (loadedFor.current === schoolId) return;
    loadedFor.current = schoolId;
    // Not cancelled when /me arrives (that only re-runs this effect); only an unmounted shell drops it.
    loadSavedSchool().then(({ school, error }) => {
      if (!mounted.current) return;
      setSavedSchool(school);
      setError(error);
      setIsLoading(false);
    });
  }, [authLoading, orgId]);

  return (
    <SetupContext.Provider
      value={{ savedSchool, isLoading, error, refreshSchool: fetchSchool }}
    >
      {children}
    </SetupContext.Provider>
  );
}

const SETUP_FALLBACK: SetupContextValue = {
  savedSchool: null,
  isLoading: false,
  error: null,
  refreshSchool: async () => {},
};

export function useSetup(): SetupContextValue {
  return useContext(SetupContext) ?? SETUP_FALLBACK;
}
